from django.contrib import admin
from django.utils.html import format_html
from .models import Event, Page, Payment


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ["__str__", "owner", "paid_at", "blocked", "created", "open"]
    list_filter = ["blocked", ("paid_at", admin.EmptyFieldListFilter), "created"]
    search_fields = ["slug", "owner__username", "payments__order_id", "payments__payment_id"]
    readonly_fields = ["slug", "token", "owner", "paid_at", "created", "updated"]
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


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["created", "name", "path", "label", "session"]
    list_filter = ["name", "created"]
    search_fields = ["path", "label", "session"]
    readonly_fields = [f.name for f in Event._meta.fields]
    date_hierarchy = "created"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
