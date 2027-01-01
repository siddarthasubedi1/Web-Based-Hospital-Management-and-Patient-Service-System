from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.exceptions import ValidationError
from rest_framework.filters import BaseFilterBackend
from rest_framework.pagination import PageNumberPagination


class OptionalPagination(PageNumberPagination):
    """Paginates only when ?page= is sent, so plain list requests still get a list."""

    page_size = 10

    def paginate_queryset(self, queryset, request, view=None):
        if "page" not in request.query_params:
            return None
        return super().paginate_queryset(queryset, request, view)


class FieldFilter(BaseFilterBackend):
    """Exact-match filters for the fields a view names in filter_fields."""

    def filter_queryset(self, request, queryset, view):
        for name in getattr(view, "filter_fields", ()):
            value = request.query_params.get(name)
            if value:
                # Django does not read lowercase "true" or "false" as booleans.
                value = {"true": True, "false": False}.get(value, value)
                try:
                    queryset = queryset.filter(**{name: value})
                except (ValueError, DjangoValidationError):
                    raise ValidationError({name: "Invalid filter value."})
        return queryset
