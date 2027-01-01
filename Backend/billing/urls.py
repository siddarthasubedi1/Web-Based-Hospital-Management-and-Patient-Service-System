from django.urls import path

from . import views

urlpatterns = [
    path("bills/", views.MyBills.as_view(), name="my-bills"),
    path("payments/initiate/", views.InitiatePayment.as_view(), name="payment-initiate"),
    path("payments/verify/", views.VerifyPayment.as_view(), name="payment-verify"),
    path("payments/<uuid:transaction_uuid>/check/", views.CheckPayment.as_view(), name="payment-check"),
]
