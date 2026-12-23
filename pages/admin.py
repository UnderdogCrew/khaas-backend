from django.contrib import admin
from django.utils.html import format_html
from .models import Page, Payment


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ["__str__", "email", "paid_at", "blocked", "created", "open"]
    list_filter = ["blocked", ("paid_at", admin.EmptyFieldListFilter), "created"]
    search_fields = ["slug", "email", "payments__order_id", "payments__payment_id"]
    readonly_fields = ["slug", "token", "paid_at", "created", "updated"]
    exclude = ["photo"]

    def open(self, p):
        return format_html('<a href="{}">open</a>', p.url) if p.paid_at else "not paid"


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["order_id", "payment_id", "amount", "paid", "created", "page"]
    list_filter = ["paid", "created"]
    search_fields = ["order_id", "payment_id"]
    readonly_fields = [f.name for f in Payment._meta.fields]

    def has_add_permission(self, request):
        return False
