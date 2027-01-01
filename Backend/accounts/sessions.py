from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken


def end_all_sessions(user):
    """Blacklist every refresh token. Access tokens expire within 15 minutes."""
    for token in OutstandingToken.objects.filter(user=user):
        BlacklistedToken.objects.get_or_create(token=token)
