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
PRICE_PAISE = int(env("PRICE_PAISE", "9900"))          # 9900 = Rs 99
SUPPORT_EMAIL = env("SUPPORT_EMAIL", "")
BUSINESS_NAME = env("BUSINESS_NAME") or SITE_NAME
BUSINESS_ADDRESS = env("BUSINESS_ADDRESS", "")

RAZORPAY_KEY_ID = env("RAZORPAY_KEY_ID", "")
RAZORPAY_KEY_SECRET = env("RAZORPAY_KEY_SECRET", "")
RAZORPAY_WEBHOOK_SECRET = env("RAZORPAY_WEBHOOK_SECRET", "")
# Pretend payments, for local work only. It can never be on when DEBUG is off.
MOCK_PAYMENTS = DEBUG and not RAZORPAY_KEY_ID
if not DEBUG and not (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET and RAZORPAY_WEBHOOK_SECRET):
    raise ImproperlyConfigured("Set the three RAZORPAY_ values in .env")

_host = BASE_URL.split("://", 1)[1].split(":")[0]
ALLOWED_HOSTS = [_host, *filter(None, env("EXTRA_HOSTS", "").split(","))] + (["localhost", "127.0.0.1", "testserver"] if DEBUG else [])
CSRF_TRUSTED_ORIGINS = [BASE_URL]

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

LANGUAGE_CODE, TIME_ZONE, USE_TZ = "en-in", "Asia/Kolkata", True
STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {"default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
            "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage" if not DEBUG else "django.contrib.staticfiles.storage.StaticFilesStorage"}}
WHITENOISE_MAX_AGE = 3600
DATA_UPLOAD_MAX_MEMORY_SIZE = 3 * 1024 * 1024

SENDGRID_API_KEY = env("SENDGRID_API_KEY", "")
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL") or SUPPORT_EMAIL or "hello@localhost"
if SENDGRID_API_KEY:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_HOST, EMAIL_PORT, EMAIL_USE_TLS, EMAIL_TIMEOUT = "smtp.sendgrid.net", 587, True, 10
    EMAIL_HOST_USER, EMAIL_HOST_PASSWORD = "apikey", SENDGRID_API_KEY
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
if not DEBUG and not SENDGRID_API_KEY:
    raise ImproperlyConfigured("Set SENDGRID_API_KEY in .env")
if not DEBUG and DEFAULT_FROM_EMAIL == "hello@localhost":
    raise ImproperlyConfigured("Set DEFAULT_FROM_EMAIL to a SendGrid verified sender")

# The link itself is the key to a page, so never pass it to other sites.
SECURE_REFERRER_POLICY = "same-origin"
if BASE_URL.startswith("https://"):
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 60 * 60 * 24 * 30
LOGGING = {"version": 1, "disable_existing_loggers": False, "handlers": {"console": {"class": "logging.StreamHandler"}}, "root": {"handlers": ["console"], "level": "INFO"}}
