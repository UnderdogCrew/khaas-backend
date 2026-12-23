"""The four Razorpay calls this site needs."""
import hashlib, hmac
import requests
from django.conf import settings

API = "https://api.razorpay.com/v1/"


def _call(method, path, **kw):
    r = requests.request(method, API + path, auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET), timeout=15, **kw)
    r.raise_for_status()
    return r.json()


def create_order(amount, receipt):
    return _call("POST", "orders", json={"amount": amount, "currency": "INR", "receipt": receipt})


def settled(payment_id, order_id, amount):
    """True when the money for this order is captured. Captures it first if it is only authorised."""
    p = _call("GET", f"payments/{payment_id}")
    if p.get("order_id") != order_id or p.get("amount") != amount or p.get("currency") != "INR":
        return False
    if p["status"] == "authorized":
        p = _call("POST", f"payments/{payment_id}/capture", json={"amount": amount, "currency": "INR"})
    return p["status"] == "captured"


def _same(secret, message, signature):
    want = hmac.new(secret.encode(), message, hashlib.sha256).hexdigest()
    return bool(secret) and hmac.compare_digest(want.encode(), (signature or "").encode())


def checkout_ok(order_id, payment_id, signature):
    return _same(settings.RAZORPAY_KEY_SECRET, f"{order_id}|{payment_id}".encode(), signature)


def webhook_ok(raw_body, signature):
    return _same(settings.RAZORPAY_WEBHOOK_SECRET, raw_body, signature)
