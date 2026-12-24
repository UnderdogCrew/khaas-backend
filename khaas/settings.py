import os
from pathlib import Path
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
env = os.environ.get

DEBUG = env("DEBUG", "0") == "1"
SECRET_KEY = env("SECRET_KEY") or ("dev-only-key" if DEBUG else "")
if not SECRET_KEY:
    raise ImproperlyConfigured("Set SECRET_KEY in .env")

# ---- the shop ----
SITE_NAME = env("SITE_NAME", "Khaas")
BASE_URL = env("BASE_URL", "http://localhost:8000").rstrip("/")
PRICE_PAISE = int(env("PRICE_PAISE", "24900"))         # 24900 = Rs 249, the amount charged
SUPPORT_EMAIL = env("SUPPORT_EMAIL", "")
BUSINESS_NAME = env("BUSINESS_NAME") or SITE_NAME
BUSINESS_ADDRESS = env("BUSINESS_ADDRESS", "")

RAZORPAY_KEY_ID = env("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = env("RAZORPAY_KEY_SECRET", "")
RAZORPAY_WEBHOOK_SECRET = env("RAZORPAY_WEBHOOK_SECRET", "")
# Pretend payments, for local work only. It can never be on when DEBUG is off.
MOCK_PAYMENTS = DEBUG and not RAZORPAY_KEY_ID
TWILIO_ACCOUNT_SID = env("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = env("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = env("TWILIO_PHONE_NUMBER", "")
SEND_LIVE_OTP = env("SEND_LIVE_OTP", "false").lower() in ("1", "true", "yes")
# Show the login code on screen when live SMS is off. Never on when DEBUG is off.
MOCK_OTP = DEBUG and not SEND_LIVE_OTP
if not DEBUG and not (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET):
    raise ImproperlyConfigured("Set the three RAZORPAY_ values in .env")

_host = BASE_URL.split("://", 1)[-1].split("/")[0].split(":")[0]
ALLOWED_HOSTS = [_host, *filter(None, (h.strip() for h in env("EXTRA_HOSTS", "").split(",")))] + (["localhost", "127.0.0.1", "testserver"] if DEBUG else [])
# ALLOWED_HOSTS = ["127.0.0.1"]
# HTTPS pages send Origin: https://..., even when nginx talks to Django over http.
_csrf = {BASE_URL, *(f"{scheme}://{host}" for host in ALLOWED_HOSTS for scheme in ("http", "https"))}
if BASE_URL.startswith("http://"):
    _csrf.add("https://" + BASE_URL[len("http://"):])
CSRF_TRUSTED_ORIGINS = sorted(_csrf)

INSTALLED_APPS = [
    "khaas.apps.MongoAdminConfig", "khaas.apps.MongoAuthConfig", "khaas.apps.MongoContentTypesConfig",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "django_mongodb_backend", "pages",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "khaas.urls"
WSGI_APPLICATION = "khaas.wsgi.application"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [BASE_DIR / "templates"], "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request", "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages", "pages.views.site"]},
}]
MONGODB_URI = env("MONGODB_URI", "")
if not DEBUG and not MONGODB_URI:
    raise ImproperlyConfigured("Set MONGODB_URI in .env")
DATABASES = {"default": {
    "ENGINE": "django_mongodb_backend",
    "HOST": MONGODB_URI or "mongodb://localhost:27017",
    "NAME": env("MONGODB_NAME", "khaas"),
}}
DATABASE_ROUTERS = ["django_mongodb_backend.routers.MongoRouter"]
DEFAULT_AUTO_FIELD = "django_mongodb_backend.fields.ObjectIdAutoField"
MIGRATION_MODULES = {
    "admin": "mongo_migrations.admin",
    "auth": "mongo_migrations.auth",
    "contenttypes": "mongo_migrations.contenttypes",
}
# Shared between workers on the same machine, so the rate limit counts every request.
CACHES = {"default": {"BACKEND": "django.core.cache.backends.filebased.FileBasedCache",
                      "LOCATION": env("CACHE_DIR") or str(BASE_DIR / ".cache")}}
# Cookie sessions need a database table. The file cache already exists for rate limits.
SESSION_ENGINE = "django.contrib.sessions.backends.cache"

LANGUAGE_CODE, TIME_ZONE, USE_TZ = "en-in", "Asia/Kolkata", True
STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {"default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
            "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage" if not DEBUG else "django.contrib.staticfiles.storage.StaticFilesStorage"}}
WHITENOISE_MAX_AGE = 3600
DATA_UPLOAD_MAX_MEMORY_SIZE = 3 * 1024 * 1024

# The link itself is the key to a page, so never pass it to other sites.
SECURE_REFERRER_POLICY = "same-origin"
if BASE_URL.startswith("https://") or not DEBUG:
    # Cloudflare/nginx ends TLS and already redirects HTTP to HTTPS. Django must not
    # redirect again, or a missing X-Forwarded-Proto header loops on 301.
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    USE_X_FORWARDED_HOST = True
if BASE_URL.startswith("https://"):
    SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 60 * 60 * 24 * 30
LOGGING = {"version": 1, "disable_existing_loggers": False, "handlers": {"console": {"class": "logging.StreamHandler"}}, "root": {"handlers": ["console"], "level": "INFO"}}
