from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import generics, serializers
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsPatient

from . import esewa
from .models import Bill, Payment


class BillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bill
        fields = ("id", "number", "description", "amount", "is_paid", "created_at")


class InitiateSerializer(serializers.Serializer):
    payer_name = serializers.CharField(max_length=100)
    contact = serializers.CharField(max_length=255, help_text="Phone or email")
    purpose = serializers.ChoiceField(choices=Payment.Purpose.choices)
    bill_number = serializers.CharField(required=False, allow_blank=True)
    amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=1, required=False
    )

    def validate(self, attrs):
        number = attrs.pop("bill_number", "").strip()
        if not number:
            if "amount" not in attrs:
                raise ValidationError({"amount": "Enter an amount or a bill number."})
            return attrs
        bill = Bill.objects.filter(number__iexact=number, is_paid=False).first()
        contact = attrs["contact"].strip().lower()
        owners = []
        if bill:
            owners = [bill.phone] + ([bill.patient.email] if bill.patient else [])
        if contact not in owners:
            raise ValidationError({"bill_number": "No unpaid bill matches these details."})
        attrs.update(bill=bill, amount=bill.amount)  # the server decides the amount
        return attrs


class MyBills(generics.ListAPIView):
    search_fields = ("number", "description")
    filter_fields = ("is_paid",)
    permission_classes = [IsAuthenticated, IsPatient]
    serializer_class = BillSerializer

    def get_queryset(self):
        return self.request.user.bills.all()


class InitiatePayment(APIView):
    permission_classes = [AllowAny]
    throttle_scope = "payment"

    def post(self, request):
        serializer = InitiateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment = Payment.objects.create(**serializer.validated_data)
        payment.refresh_from_db()  # normalises the amount to two decimals
        return Response(
            {"form_url": settings.ESEWA_FORM_URL, "fields": esewa.form_fields(payment)},
            status=201,
        )


STATUSES = {
    "COMPLETE": Payment.Status.COMPLETE,
    "CANCELED": Payment.Status.FAILED,
    "FULL_REFUND": Payment.Status.REFUNDED,
}


@transaction.atomic
def apply_result(pk, result):
    payment = Payment.objects.select_for_update().get(pk=pk)
    # PENDING, AMBIGUOUS, NOT_FOUND and unknown answers change nothing.
    new = STATUSES.get(result.get("status"))
    if new:
        payment.status = new
        payment.esewa_ref = result.get("ref_id") or payment.esewa_ref
        payment.save(update_fields=["status", "esewa_ref"])
        if payment.bill_id and new == Payment.Status.COMPLETE:
            Bill.objects.filter(pk=payment.bill_id).update(is_paid=True)
    return payment


def confirm(payment):
    try:
        result = esewa.check_status(payment)
    except (OSError, ValueError):
        return Response({"detail": "eSewa did not answer. Check again shortly."}, status=503)
    payment = apply_result(payment.pk, result)
    return Response({
        "transaction_uuid": payment.transaction_uuid,
        "status": payment.status,
        "amount": payment.amount,
    })


class VerifyPayment(APIView):
    """The success page posts eSewa's ?data= value here."""

    permission_classes = [AllowAny]
    throttle_scope = "payment"

    def post(self, request):
        data = esewa.decode_callback(request.data.get("data", ""))
        if not data:
            raise ValidationError({"data": "Invalid payment response."})
        try:
            payment = generics.get_object_or_404(
                Payment, transaction_uuid=data.get("transaction_uuid")
            )
        except (ValueError, TypeError, DjangoValidationError):
            raise ValidationError({"data": "Invalid transaction."})
        return confirm(payment)


class CheckPayment(APIView):
    """Fallback when the customer never returned from eSewa."""

    permission_classes = [AllowAny]
    throttle_scope = "payment"

    def post(self, request, transaction_uuid):
        return confirm(generics.get_object_or_404(Payment, transaction_uuid=transaction_uuid))
