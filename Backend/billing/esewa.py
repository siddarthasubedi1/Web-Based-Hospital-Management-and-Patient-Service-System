import base64
import hashlib
import hmac
import json
from urllib.parse import urlencode
from urllib.request import urlopen

from django.conf import settings


def sign(data, field_names):
    message = ",".join(f"{name}={data[name]}" for name in field_names.split(","))
    digest = hmac.new(settings.ESEWA_SECRET_KEY.encode(), message.encode(), hashlib.sha256)
    return base64.b64encode(digest.digest()).decode()


def form_fields(payment):
    data = {
        "amount": str(payment.amount),
        "tax_amount": "0",
        "product_service_charge": "0",
        "product_delivery_charge": "0",
        "total_amount": str(payment.amount),
        "transaction_uuid": str(payment.transaction_uuid),
        "product_code": settings.ESEWA_PRODUCT_CODE,
        "success_url": f"{settings.FRONTEND_BASE_URL}/payment/success",
        "failure_url": f"{settings.FRONTEND_BASE_URL}/payment/failure",
        "signed_field_names": "total_amount,transaction_uuid,product_code",
    }
    data["signature"] = sign(data, data["signed_field_names"])
    return data


def decode_callback(encoded):
    """Return the callback data if its signature is genuine, else None."""
    try:
        data = json.loads(base64.b64decode(encoded))
        expected = sign(data, data["signed_field_names"])
        if hmac.compare_digest(expected, data["signature"]):
            return data
    except (ValueError, KeyError, TypeError, AttributeError):
        pass
    return None


def check_status(payment):
    """Ask eSewa directly. Raises OSError or ValueError if it cannot answer."""
    query = urlencode({
        "product_code": settings.ESEWA_PRODUCT_CODE,
        "total_amount": str(payment.amount),
        "transaction_uuid": str(payment.transaction_uuid),
    })
    with urlopen(f"{settings.ESEWA_STATUS_URL}?{query}", timeout=10) as response:
        return json.load(response)
