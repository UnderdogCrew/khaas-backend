from django.contrib import admin
from django.urls import path
from pages import views as v

urlpatterns = [
    path("", v.home),
    path("order-history/", v.order_history),
    path("manage/<str:token>/", v.manage, name="manage"),
    path("p/<str:slug>/", v.live, name="live"),
    path("p/<str:slug>/photo", v.photo, name="photo"),
    path("api/events/", v.track),
    path("api/pages/", v.create),
    path("api/pages/<str:token>/", v.page),
    path("api/pages/<str:token>/order/", v.order),
    path("api/auth/me/", v.auth_me),
    path("api/auth/otp/", v.auth_otp),
    path("api/auth/verify/", v.auth_verify),
    path("api/auth/logout/", v.auth_logout),
    path("api/auth/profile/", v.auth_profile),
    path("api/orders/", v.auth_orders),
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
handler404 = "pages.views.not_found"
