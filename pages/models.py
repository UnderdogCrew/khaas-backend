import secrets
from django.conf import settings
from django.db import models
from django.urls import reverse


def new_slug():
    return secrets.token_urlsafe(9)      # 12 characters, 72 random bits


def new_token():
    return secrets.token_urlsafe(24)


class Page(models.Model):
    slug = models.CharField(max_length=20, unique=True, default=new_slug, help_text="In the link that gets shared")
    token = models.CharField(max_length=40, unique=True, default=new_token, help_text="In the buyer's private edit link")
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="pages")
    data = models.JSONField()
    photo = models.BinaryField(null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True, db_index=True)
    blocked = models.BooleanField(default=False, help_text="Tick to take the page down")
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    @property
    def url(self):
        return settings.BASE_URL + reverse("live", args=[self.slug])

    @property
    def manage_url(self):
        return settings.BASE_URL + reverse("manage", args=[self.token])

    def gift(self):
        """What the browser needs to draw the page."""
        v = int(self.updated.timestamp())
        return {**self.data, "photo": reverse("photo", args=[self.slug]) + f"?v={v}" if self.photo else ""}

    def __str__(self):
        return f"{self.data.get('design')} for {self.data.get('to')}"


class Payment(models.Model):
    page = models.ForeignKey(Page, on_delete=models.PROTECT, related_name="payments")
    order_id = models.CharField(max_length=60, unique=True)
    payment_id = models.CharField(max_length=60, blank=True)
    amount = models.PositiveIntegerField(help_text="In paise")
    paid = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.order_id


class Event(models.Model):
    name = models.CharField(max_length=40, db_index=True)
    path = models.CharField(max_length=200)
    label = models.CharField(max_length=160, blank=True)
    props = models.JSONField(default=dict, blank=True)
    session = models.CharField(max_length=40, db_index=True)
    created = models.DateTimeField(auto_now_add=True, db_index=True)

    def __str__(self):
        return f"{self.name} {self.path}"
