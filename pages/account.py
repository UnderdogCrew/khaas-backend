"""Optional phone login. Guests can still make and pay for a page."""
import hashlib, hmac, logging, re, secrets
from datetime import timedelta
from django.conf import settings
from django.contrib.auth import login, logout
from django.contrib.auth.models import User
from django.core.cache import cache
from django.utils import timezone
from .clean import Bad
from .models import Page

log = logging.getLogger(__name__)
OTP_TTL = 600
OTP_TRIES = 5


def phone_ok(raw):
    digits = re.sub(r"\D", "", raw if isinstance(raw, str) else "")
    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    if len(digits) == 10 and digits[0] in "6789":
        return digits
    raise Bad("Please enter a valid Indian mobile number.")


def name_ok(raw):
    if raw in (None, ""):
        return ""
    if not isinstance(raw, str):
        raise Bad("Please type your name again.")
    name = re.sub(r"[\x00-\x1f\x7f]", "", raw).strip()
    if len(name) > 30:
        raise Bad("That name is too long.")
    return name


def customer(request):
    u = request.user
    return u if u.is_authenticated and not u.is_staff else None


def me(request):
    u = customer(request)
    return {"logged_in": True, "phone": u.username, "name": u.first_name} if u else {"logged_in": False}


def otp_hash(phone, code):
    return hmac.new(settings.SECRET_KEY.encode(), f"{phone}:{code}".encode(), hashlib.sha256).hexdigest()


def send_sms(phone, code):
    if settings.MOCK_OTP:
        return
    sid, token, from_ = settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN, settings.TWILIO_PHONE_NUMBER
    if not (sid and token and from_):
        raise Bad("Login is not available right now. You can still make a page without logging in.")
    try:
        from twilio.rest import Client
        expiry = timezone.localtime() + timedelta(seconds=OTP_TTL)
        Client(sid, token).messages.create(
            body=(
                f"{code} is the OTP to verify your account with {settings.SITE_NAME}. "
                f"OTP is valid till {expiry.strftime('%H:%M:%S')} IST. Do not share this OTP with anyone."
            ),
            from_=from_,
            to="+91" + phone,
        )
    except Exception:
        log.exception("Twilio send failed")
        raise Bad("The login code could not be sent. Please try again in a minute.")


def send_otp(phone):
    code = f"{secrets.randbelow(1_000_000):06d}"
    cache.set(f"otp:{phone}", {"hash": otp_hash(phone, code), "n": 0}, OTP_TTL)
    send_sms(phone, code)
    out = {"ok": True, "phone": phone}
    if settings.MOCK_OTP:
        out["dev_code"] = code
    return out


def check_otp(phone, code):
    if not isinstance(code, str) or not re.fullmatch(r"\d{6}", code.strip()):
        raise Bad("Please enter the 6-digit code.")
    key, row = f"otp:{phone}", cache.get(f"otp:{phone}")
    if not row:
        raise Bad("That code has expired. Ask for a new one.")
    if row["n"] >= OTP_TRIES:
        cache.delete(key)
        raise Bad("Too many tries. Ask for a new code.")
    row["n"] += 1
    cache.set(key, row, OTP_TTL)
    if not hmac.compare_digest(row["hash"], otp_hash(phone, code.strip())):
        raise Bad("That code is not right.")
    cache.delete(key)


def sign_in(request, phone, name=""):
    user, created = User.objects.get_or_create(username=phone, defaults={"first_name": name})
    if user.is_staff:
        raise Bad("Please use a different number.")
    if name and (created or not user.first_name):
        user.first_name = name
        user.save(update_fields=["first_name"])
    if not user.has_usable_password():
        user.set_unusable_password()
        user.save(update_fields=["password"])
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    return user


def claim(user, tokens):
    if not isinstance(tokens, list):
        return
    clean = [t for t in tokens[:30] if isinstance(t, str) and 8 <= len(t) <= 40]
    if clean:
        Page.objects.filter(token__in=clean, owner__isnull=True).update(owner=user)


def attach(page, request):
    user = customer(request)
    if user and page.owner_id is None:
        page.owner = user


def orders(user):
    rows = []
    for p in Page.objects.filter(owner=user, paid_at__isnull=False, blocked=False).order_by("-paid_at"):
        d = p.data or {}
        rows.append({
            "token": p.token, "url": p.url, "manage": p.manage_url, "paid": True,
            "design": d.get("design"), "to": d.get("to"), "from": d.get("from"),
            "paid_at": p.paid_at.isoformat(), "data": p.gift(),
        })
    return rows


def sign_out(request):
    logout(request)
