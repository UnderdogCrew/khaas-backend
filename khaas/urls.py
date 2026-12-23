from django.contrib import admin
from django.urls import path
from pages import views as v

urlpatterns = [
    path("", v.home),
    path("manage/<str:token>/", v.manage, name="manage"),
    path("p/<str:slug>/", v.live, name="live"),
    path("p/<str:slug>/photo", v.photo, name="photo"),
    path("api/pages/", v.create),
    path("api/pages/<str:token>/", v.page),
    path("api/pages/<str:token>/order/", v.order),
    path("api/pay/verify/", v.verify),
    path("api/pay/mock/", v.mock_pay),
    path("api/razorpay/webhook/", v.webhook),
    path("pay/callback/", v.callback),
    path("terms/", v.legal, {"name": "terms"}),
    path("privacy/", v.legal, {"name": "privacy"}),
    path("refunds/", v.legal, {"name": "refunds"}),
    path("contact/", v.legal, {"name": "contact"}),
    path("admin/", admin.site.urls),
]
