import json, logging, time
from functools import wraps
import requests
from django.conf import settings
from django.core.cache import cache
from django.http import Http404, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.templatetags.static import static
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST
from . import account, razorpay
from .clean import Bad, clean, clean_photo
from .models import Event, Page, Payment

log = logging.getLogger(__name__)


def site(request):
    return {k: getattr(settings, k) for k in ("SITE_NAME", "BASE_URL", "SUPPORT_EMAIL", "BUSINESS_NAME", "BUSINESS_ADDRESS")}


def info(p):
    """What the buyer's own browser may see. The links are only included once the page is paid for."""
    d = {"token": p.token, "paid": bool(p.paid_at)}
    return {**d, "url": p.url, "manage": p.manage_url, "data": p.gift()} if p.paid_at else d


def api(view):
    @wraps(view)
    def inner(request, *a, **kw):
        try:
            return JsonResponse(view(request, *a, **kw))
        except Bad as e:
            return JsonResponse({"error": str(e)}, status=400)
        except Http404:
            return JsonResponse({"error": "Not found."}, status=404)
        except requests.RequestException:
            log.exception("Razorpay call failed")
            return JsonResponse({"error": "The payment service did not answer. Please try again in a minute."}, status=502)
    return inner


def body(request):
    try:
        d = json.loads(request.body)
    except ValueError:
        raise Bad("Could not read that request.")
    if not isinstance(d, dict):
        raise Bad("Could not read that request.")
    return d


def limit(request, name, most):
    """At most `most` calls an hour from one address. Your proxy must set X-Real-IP."""
    ip = request.headers.get("X-Real-IP") or request.META["REMOTE_ADDR"]
    key = f"rl:{name}:{ip}:{int(time.time() // 3600)}"
    n = cache.get(key, 0) + 1
    cache.set(key, n, 3600)
    if n > most:
        raise Bad("Too many tries. Please wait a while and try again.")


# ---- screens ----
def shop(request, **extra):
    cfg = {"api": "/api/", "static": static(""), "site": settings.SITE_NAME, "price": settings.PRICE_PAISE, "user": account.me(request), **extra}
    return render(request, "home.html", {"config": cfg})


@ensure_csrf_cookie
def home(request):
    return shop(request)


@ensure_csrf_cookie
@require_GET
def order_history(request):
    cfg = {"api": "/api/", "static": static(""), "site": settings.SITE_NAME, "price": settings.PRICE_PAISE, "user": account.me(request)}
    return render(request, "orders.html", {"config": cfg})


@ensure_csrf_cookie
def manage(request, token):
    p = get_object_or_404(Page, token=token)
    r = shop(request, **({"manage": info(p)} if p.paid_at else {}))
    r["X-Robots-Tag"], r["Cache-Control"] = "noindex", "no-store"
    return r


@ensure_csrf_cookie
@require_GET
def live(request, slug):
    p = get_object_or_404(Page, slug=slug, paid_at__isnull=False, blocked=False)
    r = render(request, "live.html", {"p": p, "gift": {**p.gift(), "id": p.slug, "home": "/"}})
    r["X-Robots-Tag"], r["Cache-Control"] = "noindex, nofollow", "no-cache"
    r["Content-Security-Policy"] = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
    return r


@require_GET
def photo(request, slug):
    p = get_object_or_404(Page, slug=slug, paid_at__isnull=False, blocked=False, photo__isnull=False)
    r = HttpResponse(bytes(p.photo), content_type="image/jpeg")
    r["Cache-Control"], r["X-Robots-Tag"] = "private, max-age=3600", "noindex"
    return r


@ensure_csrf_cookie
def legal(request, name):
    return render(request, "legal.html", {"name": name, "config": {"user": account.me(request)}})


@ensure_csrf_cookie
def not_found(request, exception):
    return render(request, "404.html", {"config": {"user": account.me(request)}}, status=404)


EVENTS = {"page_view", "click", "screen", "pay", "paid", "share"}
PROP_KEYS = {"design", "rel", "step", "screen", "tag", "hash"}


def event_path(raw):
    if not isinstance(raw, str) or not raw.startswith("/") or len(raw) > 200:
        raise Bad("Could not save that event.")
    path = raw.split("?", 1)[0].split("#", 1)[0]
    return "/manage/" if path.startswith("/manage/") else path


def event_props(raw):
    if raw in (None, ""):
        return {}
    if not isinstance(raw, dict) or len(raw) > 8:
        raise Bad("Could not save that event.")
    out = {}
    for k, v in raw.items():
        if k not in PROP_KEYS:
            continue
        if isinstance(v, bool) or not isinstance(v, (str, int)):
            raise Bad("Could not save that event.")
        text = str(v).strip()
        if len(text) > 40:
            raise Bad("Could not save that event.")
        out[k] = text
    return out


@require_POST
@api
def track(request):
    limit(request, "track", 800)
    d = body(request)
    name, session, label = d.get("name"), d.get("session"), d.get("label") or ""
    if name not in EVENTS or not isinstance(session, str) or not session.replace("-", "").replace("_", "").isalnum() or not 8 <= len(session) <= 40:
        raise Bad("Could not save that event.")
    if not isinstance(label, str) or len(label) > 160:
        raise Bad("Could not save that event.")
    Event.objects.create(name=name, path=event_path(d.get("path")), label=label.strip(), props=event_props(d.get("props")), session=session)
    return {"ok": True}


# ---- building a page ----
def fill(p, d, request=None):
    data = d.get("data")
    p.data = clean(data)
    v = data.get("photo") or ""
    if not v:
        p.photo = None
    elif not (isinstance(v, str) and v.startswith("/p/")):      # "/p/..." means the stored photo is unchanged
        p.photo = clean_photo(v if isinstance(v, str) else "")
    if request:
        account.attach(p, request)
    p.save()


@require_POST
@api
def create(request):
    limit(request, "create", 30)
    p = Page()
    fill(p, body(request), request)
    return info(p)


@require_http_methods(["GET", "PUT"])
@api
def page(request, token):
    p = get_object_or_404(Page, token=token, blocked=False)
    if request.method == "PUT":
        limit(request, "edit", 120)
        fill(p, body(request), request)
    elif account.customer(request) and p.owner_id is None:
        account.attach(p, request)
        p.save(update_fields=["owner"])
    return info(p)


def owned(request, token):
    p = get_object_or_404(Page, token=token, blocked=False)
    user = account.customer(request)
    if p.owner_id and user and p.owner_id != user.pk:
        raise Http404
    return p


# ---- optional login ----
@require_GET
@api
def auth_me(request):
    return account.me(request)


@require_POST
@api
def auth_otp(request):
    limit(request, "otp", 8)
    d = body(request)
    phone = account.phone_ok(d.get("phone"))
    limit_key = f"otp-phone:{phone}"
    n = cache.get(limit_key, 0) + 1
    cache.set(limit_key, n, 3600)
    if n > 5:
        raise Bad("Too many codes for this number. Please wait a while and try again.")
    return account.send_otp(phone)


@require_POST
@api
def auth_verify(request):
    limit(request, "otp-verify", 20)
    d = body(request)
    phone = account.phone_ok(d.get("phone"))
    account.check_otp(phone, d.get("code") if isinstance(d.get("code"), str) else "")
    user = account.sign_in(request, phone, account.name_ok(d.get("name")))
    account.claim(user, d.get("tokens"))
    return account.me(request)


@require_POST
@api
def auth_logout(request):
    account.sign_out(request)
    return {"logged_in": False}


@require_POST
@api
def auth_profile(request):
    user = account.customer(request)
    if not user:
        raise Bad("Please log in first.")
    user.first_name = account.name_ok(body(request).get("name"))
    user.save(update_fields=["first_name"])
    return account.me(request)


@require_GET
@api
def auth_orders(request):
    user = account.customer(request)
    if not user:
        raise Bad("Please log in to see your pages.")
    return {"pages": account.orders(user)}


# ---- payment ----
@require_POST
@api
def order(request, token):
    limit(request, "order", 40)
    p = owned(request, token)
    if p.paid_at:
        return info(p)
    if account.customer(request) and p.owner_id is None:
        account.attach(p, request)
        p.save(update_fields=["owner"])
    amount = settings.PRICE_PAISE                # the price always comes from the server
    if settings.MOCK_PAYMENTS:
        oid = f"mock_{p.pk}_{int(timezone.now().timestamp() * 1000)}"
    else:
        oid = razorpay.create_order(amount, f"page-{p.pk}")["id"]
    Payment.objects.create(page=p, order_id=oid, amount=amount)
    return {"order_id": oid, "amount": amount, "currency": "INR", "key": settings.RAZORPAY_KEY_ID, "mock": settings.MOCK_PAYMENTS}


def mark_paid(order_id, payment_id):
    """Publishes the page. Safe to call twice, because the browser and the webhook both do."""
    pay = Payment.objects.get(order_id=order_id)
    Payment.objects.filter(pk=pay.pk).update(paid=True, payment_id=payment_id)
    # Only the first writer publishes, so a second webhook or verify call is harmless.
    Page.objects.filter(pk=pay.page_id, paid_at__isnull=True).update(paid_at=timezone.now())
    return Page.objects.get(pk=pay.page_id)


def confirm(d):
    """Checks a finished checkout. Returns the page, or None if the money is not confirmed yet."""
    oid, pid, sig = (d.get(f"razorpay_{k}") for k in ("order_id", "payment_id", "signature"))
    if not all(isinstance(x, str) for x in (oid, pid, sig)) or not razorpay.checkout_ok(oid, pid, sig):
        raise Bad("This payment could not be verified.")
    pay = Payment.objects.filter(order_id=oid).first()
    if not pay:
        raise Bad("This payment could not be verified.")
    return mark_paid(oid, pid) if razorpay.settled(pid, oid, pay.amount) else None


def keep(request, p):
    user = account.customer(request)
    if p and user and p.owner_id is None:
        Page.objects.filter(pk=p.pk, owner__isnull=True).update(owner=user)
        p.owner = user
    return p


@require_POST
@api
def verify(request):
    p = keep(request, confirm(body(request)))
    return info(p) if p else {"paid": False}


@csrf_exempt
@require_POST
def callback(request):
    """Razorpay sends the buyer here from browsers that block the payment pop-up, such as Instagram's."""
    try:
        p = confirm(request.POST)
    except Bad:
        return redirect("/#home")
    except requests.RequestException:
        log.exception("Razorpay call failed in callback")
        p = None
    if p is None:                                # signature was good, money still settling
        p = Payment.objects.get(order_id=request.POST["razorpay_order_id"]).page
    if p.paid_at:
        keep(request, p)
        return redirect("manage", token=p.token)
    return redirect("/#home")


@require_POST
@api
def mock_pay(request):
    if not settings.MOCK_PAYMENTS:
        raise Http404
    oid = body(request).get("order_id")
    if not Payment.objects.filter(order_id=oid).exists():
        raise Http404
    return info(keep(request, mark_paid(oid, "mock")))


@csrf_exempt
@require_POST
def webhook(request):
    if not razorpay.webhook_ok(request.body, request.headers.get("X-Razorpay-Signature")):
        return HttpResponse(status=400)
    ev = json.loads(request.body)
    if ev.get("event") in ("payment.captured", "order.paid"):
        e = ev["payload"]["payment"]["entity"]
        pay = Payment.objects.filter(order_id=e.get("order_id")).first()
        # Orders that are not ours (another product on the same account) are ignored.
        if pay and e.get("status") == "captured" and e.get("amount") == pay.amount and e.get("currency") == "INR":
            mark_paid(pay.order_id, e["id"])
    return HttpResponse("ok")
