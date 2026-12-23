from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from pages.models import Page, Payment


class Command(BaseCommand):
    help = "Deletes unpaid pages (and their photos) older than 7 days. Run it once a day."

    def handle(self, **kw):
        old = Page.objects.filter(paid_at__isnull=True, created__lt=timezone.now() - timedelta(days=7))
        ids = list(old.values_list("pk", flat=True))
        Payment.objects.filter(page__in=ids, paid=False).delete()
        n = Page.objects.filter(pk__in=ids).delete()[0]
        self.stdout.write(f"Deleted {n} drafts")
