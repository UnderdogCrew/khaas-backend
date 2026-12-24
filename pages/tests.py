import base64, hashlib, hmac, io, json
from unittest.mock import patch
from django.core.cache import cache
from django.test import Client, TestCase, override_settings
from PIL import Image
from .models import Event, Page, Payment

GIFT = {"design": "garden", "rel": "wife", "occ": "just", "to": "Meera", "from": "Arjun", "title": "A garden", "intro": "Hi", "end": "Bye", "dateKind": "", "items": [{"t": f"note {i}"} for i in range(3)]}
sign = lambda secret, msg: hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


@override_settings(MOCK_PAYMENTS=False, MOCK_OTP=True, RAZORPAY_KEY_ID="k", RAZORPAY_KEY_SECRET="s", RAZORPAY_WEBHOOK_SECRET="w", PRICE_PAISE=9900, SECURE_SSL_REDIRECT=False)
class Flow(TestCase):
    def setUp(self):
        cache.clear()

    def send(self, url, d, method="post", **h):
        return getattr(self.client, method)(url, json.dumps(d), content_type="application/json", headers=h)

    def draft(self, **over):
        r = self.send("/api/pages/", {"data": {**GIFT, **over}})
        self.assertEqual(r.status_code, 200, r.content)
        return Page.objects.get(token=r.json()["token"]), r.json()

    def order(self, p, oid="order_1"):
        with patch("pages.razorpay._call", return_value={"id": oid}) as c:
            r = self.send(f"/api/pages/{p.token}/order/", {})
        return r.json(), c

    def rzp(self, **over):
        return {"id": "pay_1", "order_id": "order_1", "amount": 9900, "currency": "INR", "status": "captured", **over}

    def done(self, oid="order_1"):
        return {"razorpay_order_id": oid, "razorpay_payment_id": "pay_1", "razorpay_signature": sign("s", f"{oid}|pay_1".encode())}

    def test_draft_is_hidden_and_does_not_reveal_its_link(self):
        p, j = self.draft()
        self.assertNotIn(p.slug, json.dumps(j))
        self.assertEqual(self.client.get(f"/p/{p.slug}/").status_code, 404)

    def test_pay_then_live(self):
        p, _ = self.draft()
        o, c = self.order(p)
        self.assertEqual(c.call_args.kwargs["json"]["amount"], 9900)
        with patch("pages.razorpay._call", return_value=self.rzp()):
            r = self.send("/api/pay/verify/", self.done())
        self.assertIn(p.slug, r.json()["url"])
        self.assertContains(self.client.get(f"/p/{p.slug}/"), "Meera")
        body = json.dumps({"event": "payment.captured", "payload": {"payment": {"entity": self.rzp()}}})
        self.client.post("/api/razorpay/webhook/", body, content_type="application/json", headers={"X-Razorpay-Signature": sign("w", body.encode())})
        p.refresh_from_db(); self.assertIsNotNone(p.paid_at)

    def test_authorised_payment_is_captured(self):
        p, _ = self.draft(); self.order(p)
        with patch("pages.razorpay._call", side_effect=[self.rzp(status="authorized"), self.rzp()]) as c:
            self.assertTrue(self.send("/api/pay/verify/", self.done()).json()["paid"])
        self.assertTrue(c.call_args.args[1].endswith("/capture"))

    def test_bad_signature_wrong_amount_and_other_order_do_not_publish(self):
        p, _ = self.draft(); self.order(p)
        self.assertEqual(self.send("/api/pay/verify/", {**self.done(), "razorpay_signature": "x"}).status_code, 400)
        for bad in ({"amount": 100}, {"order_id": "order_2"}, {"status": "failed"}, {"currency": "USD"}):
            with patch("pages.razorpay._call", return_value=self.rzp(**bad)):
                self.assertFalse(self.send("/api/pay/verify/", self.done()).json()["paid"])
        p.refresh_from_db(); self.assertIsNone(p.paid_at)

    def test_webhook_alone_publishes_but_needs_its_signature(self):
        p, _ = self.draft(); self.order(p)
        post = lambda e, s: self.client.post("/api/razorpay/webhook/", e, content_type="application/json", headers={"X-Razorpay-Signature": s}).status_code
        body = json.dumps({"event": "order.paid", "payload": {"payment": {"entity": self.rzp()}}})
        self.assertEqual(post(body, "bad"), 400); p.refresh_from_db(); self.assertIsNone(p.paid_at)
        self.assertEqual(post(body, sign("w", body.encode())), 200); p.refresh_from_db(); self.assertIsNotNone(p.paid_at)

    def test_redirect_callback(self):
        p, _ = self.draft(); self.order(p)
        with patch("pages.razorpay._call", return_value=self.rzp()):
            self.assertRedirects(self.client.post("/pay/callback/", self.done()), f"/manage/{p.token}/")

    def test_mock_is_off_with_real_keys(self):
        p, _ = self.draft(); self.order(p)
        self.assertEqual(self.send("/api/pay/mock/", {"order_id": "order_1"}).status_code, 404)

    def test_paid_page_is_not_charged_again_and_can_be_edited(self):
        p, _ = self.draft(); self.order(p)
        with patch("pages.razorpay._call", return_value=self.rzp()): self.send("/api/pay/verify/", self.done())
        o, c = self.order(p, "order_9"); self.assertTrue(o["paid"]); c.assert_not_called()
        self.send(f"/api/pages/{p.token}/", {"data": {**GIFT, "to": "Asha"}}, "put")
        self.assertContains(self.client.get(f"/p/{p.slug}/"), "Asha")
        Page.objects.update(blocked=True); self.assertEqual(self.client.get(f"/p/{p.slug}/").status_code, 404)

    def test_bad_input(self):
        for over in ({"design": "x"}, {"design": []}, {"to": ""}, {"to": "x" * 99}, {"items": []}, {"song": "javascript:alert(1)"}, {"song": "https://evil.com/youtube.com"}, {"dateKind": "married", "date": "nope"}, {"photo": "data:image/svg+xml;base64,AAAA"}, {"photo": "data:image/png;base64,AAAA"}):
            self.assertEqual(self.send("/api/pages/", {"data": {**GIFT, **over}}).status_code, 400, over)
        self.assertEqual(self.send("/api/pages/", [1]).status_code, 400)

    def test_script_in_a_message_stays_text(self):
        p, _ = self.draft(to="</script><b>"); Page.objects.filter(pk=p.pk).update(paid_at="2026-01-01T00:00Z")
        self.assertNotIn(b"</script><b>", self.client.get(f"/p/{p.slug}/").content)

    def test_photo_is_reencoded_kept_and_removed(self):
        b = io.BytesIO(); Image.new("RGB", (1600, 900), "red").save(b, "PNG")
        p, _ = self.draft(photo="data:image/png;base64," + base64.b64encode(b.getvalue()).decode())
        self.assertEqual(Image.open(io.BytesIO(p.photo)).size, (1000, 563))
        self.assertEqual(self.client.get(f"/p/{p.slug}/photo").status_code, 404)
        self.send(f"/api/pages/{p.token}/", {"data": {**GIFT, "photo": p.gift()["photo"]}}, "put"); p.refresh_from_db(); self.assertTrue(p.photo)
        self.send(f"/api/pages/{p.token}/", {"data": GIFT}, "put"); p.refresh_from_db(); self.assertIsNone(p.photo)

    def test_rate_limit(self):
        codes = [self.send("/api/pages/", {"data": GIFT}).status_code for _ in range(31)]
        self.assertEqual((codes[29], codes[30]), (200, 400))

    def test_https_origin_is_allowed_when_the_proxy_speaks_http(self):
        c = Client(enforce_csrf_checks=True)
        with override_settings(ALLOWED_HOSTS=["khaas.wapnexus.com"], CSRF_TRUSTED_ORIGINS=["https://khaas.wapnexus.com"], SECURE_SSL_REDIRECT=False):
            c.get("/", HTTP_HOST="khaas.wapnexus.com")
            token = c.cookies["csrftoken"].value
            r = c.post("/api/pages/", json.dumps({"data": GIFT}), content_type="application/json", HTTP_HOST="khaas.wapnexus.com", HTTP_ORIGIN="https://khaas.wapnexus.com", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(r.status_code, 200, r.content)

    def test_home_page_shows_the_price(self):
        html = self.client.get("/").content.decode()
        self.assertIn('"price": 9900', html)
        self.assertIn("data-price", html)
        self.assertIn("track.js", html)

    def test_usage_events_are_saved_without_private_edit_tokens(self):
        r = self.send("/api/events/", {"name": "page_view", "path": "/manage/secret-token/", "label": "Khaas", "session": "sess_test_01", "props": {"hash": "#home", "to": "Meera"}})
        self.assertEqual(r.status_code, 200, r.content)
        ev = Event.objects.get()
        self.assertEqual((ev.name, ev.path, ev.session), ("page_view", "/manage/", "sess_test_01"))
        self.assertEqual(ev.props, {"hash": "#home"})
        self.assertEqual(self.send("/api/events/", {"name": "hack", "path": "/", "session": "sess_test_01"}).status_code, 400)
        self.assertContains(self.client.get("/privacy/"), "Usage events")
        self.assertContains(self.client.get("/privacy/"), "track.js")
        p, _ = self.draft(); Page.objects.filter(pk=p.pk).update(paid_at="2026-01-01T00:00Z")
        self.assertContains(self.client.get(f"/p/{p.slug}/"), "track.js")

    def test_shop_pages_share_the_header_and_footer(self):
        for url in ("/", "/terms/", "/privacy/", "/refunds/", "/contact/"):
            r = self.client.get(url)
            self.assertContains(r, 'href="/#designs"')
            self.assertContains(r, 'Make a page')
            self.assertContains(r, 'Log in')
            self.assertContains(r, 'Order History')
            self.assertContains(r, 'href="/order-history/"')
            self.assertContains(r, 'href="/terms/"')
            self.assertContains(r, 'href="/privacy/"')
        self.assertContains(self.client.get("/order-history/"), "Order History")

    def test_server_and_browser_agree_on_designs(self):
        import re
        from pathlib import Path
        from .clean import DESIGNS, HEADED, OCCS
        js = Path("static/copy.js").read_text()
        rows = re.findall(r"^  (\w+): *\{name:.*?min:(\d+), max:(\d+),(.*)$", js, re.M)
        self.assertEqual({k: (int(a), int(b)) for k, a, b, _ in rows}, {k: v[:2] for k, v in DESIGNS.items()})
        self.assertEqual({k for k, _, _, rest in rows if " head:" in rest}, HEADED)
        self.assertEqual(set(re.findall(r"^  \['(\w+)'", js.split("const OCC")[1].split("];")[0], re.M)), OCCS)
        for k in DESIGNS:
            self.assertTrue(Path(f"static/img/{k}.jpg").exists() and Path(f"static/img/og-{k}.jpg").exists(), k)

    def login(self, phone="9876543210", name="Arjun", tokens=None):
        r = self.send("/api/auth/otp/", {"phone": phone})
        self.assertEqual(r.status_code, 200, r.content)
        code = r.json()["dev_code"]
        v = self.send("/api/auth/verify/", {"phone": phone, "code": code, "name": name, "tokens": tokens or []})
        self.assertEqual(v.status_code, 200, v.content)
        return v.json()

    def test_login_is_optional_and_guest_pages_stay_unowned(self):
        p, _ = self.draft()
        self.assertIsNone(p.owner_id)
        self.assertEqual(self.client.get("/api/orders/").status_code, 400)
        self.assertContains(self.client.get("/"), "Pick a design they will want to open")
        self.assertContains(self.client.get("/"), "Login is optional")

    def test_login_saves_pages_to_the_number_and_lists_them(self):
        me = self.login()
        self.assertEqual((me["logged_in"], me["phone"], me["name"]), (True, "9876543210", "Arjun"))
        p, _ = self.draft()
        p.refresh_from_db(); self.assertIsNotNone(p.owner_id)
        self.order(p)
        with patch("pages.razorpay._call", return_value=self.rzp()):
            self.send("/api/pay/verify/", self.done())
        pages = self.client.get("/api/orders/").json()["pages"]
        self.assertEqual(len(pages), 1)
        self.assertEqual(pages[0]["to"], "Meera")
        self.assertIn(p.slug, pages[0]["url"])
        self.send("/api/auth/logout/", {})
        self.assertEqual(self.client.get("/api/orders/").status_code, 400)
        self.login("9876543211", "Riya")
        self.assertEqual(self.client.get("/api/orders/").json()["pages"], [])

    def test_login_claims_pages_made_on_this_phone_before_login(self):
        p, j = self.draft()
        self.order(p)
        with patch("pages.razorpay._call", return_value=self.rzp()):
            self.send("/api/pay/verify/", self.done())
        p.refresh_from_db(); self.assertIsNone(p.owner_id)
        self.login(tokens=[j["token"]])
        pages = self.client.get("/api/orders/").json()["pages"]
        self.assertEqual(pages[0]["token"], j["token"])
        self.assertEqual(self.send("/api/auth/otp/", {"phone": "123"}).status_code, 400)
        self.assertEqual(self.send("/api/auth/verify/", {"phone": "9876543210", "code": "000000"}).status_code, 400)

    @override_settings(MOCK_OTP=False, SEND_LIVE_OTP=True, TWILIO_ACCOUNT_SID="ACxx", TWILIO_AUTH_TOKEN="tok", TWILIO_PHONE_NUMBER="+15551212")
    def test_otp_is_sent_with_twilio(self):
        with patch("twilio.rest.Client") as Client:
            Client.return_value.messages.create.return_value.sid = "SMxx"
            r = self.send("/api/auth/otp/", {"phone": "9876543210"})
        self.assertEqual(r.status_code, 200, r.content)
        self.assertNotIn("dev_code", r.json())
        sent = Client.return_value.messages.create.call_args.kwargs
        self.assertEqual(sent["to"], "+919876543210")
        self.assertEqual(sent["from_"], "+15551212")
        self.assertRegex(sent["body"], r"^\d{6} is the OTP to verify your account with Khaas\.")
        Client.assert_called_once_with("ACxx", "tok")

    @override_settings(MOCK_OTP=False, SEND_LIVE_OTP=True, TWILIO_ACCOUNT_SID="", TWILIO_AUTH_TOKEN="", TWILIO_PHONE_NUMBER="")
    def test_otp_needs_twilio_when_live_sms_is_on(self):
        r = self.send("/api/auth/otp/", {"phone": "9876543210"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("Login is not available", r.json()["error"])
