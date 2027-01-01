from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.permissions import AllowAny

from .models import JobApplication, JobOpening, Post, Service, ServiceRequest, Testimonial


def make(model_class, names, **options):
    meta = type("Meta", (), {"model": model_class, "fields": names, **options})
    return type(f"{model_class.__name__}Serializer", (serializers.ModelSerializer,), {"Meta": meta})


class Public:
    permission_classes = [AllowAny]


class Submit(Public, generics.CreateAPIView):
    throttle_scope = "enquiry"


class Posts(Public, generics.ListAPIView):
    search_fields = ("title", "summary", "body")
    serializer_class = make(Post, ("id", "kind", "title", "summary", "body", "published_at"))

    def get_queryset(self):
        posts = Post.objects.filter(is_published=True, published_at__lte=timezone.now())
        kind = self.request.query_params.get("kind")
        return posts.filter(kind=kind) if kind else posts


class Services(Public, generics.ListAPIView):
    serializer_class = make(Service, ("id", "name", "summary"))
    queryset = Service.objects.filter(is_active=True)


class RequestService(Submit):
    serializer_class = make(
        ServiceRequest, ("id", "service", "name", "phone", "email", "country", "message")
    )


def open_jobs():
    return JobOpening.objects.filter(is_open=True, deadline__gte=timezone.localdate()).order_by("deadline")


class Jobs(Public, generics.ListAPIView):
    serializer_class = make(JobOpening, ("id", "title", "department", "description", "deadline"))

    def get_queryset(self):
        return open_jobs()


class ApplicationSerializer(serializers.ModelSerializer):
    job = serializers.PrimaryKeyRelatedField(queryset=JobOpening.objects.all())

    class Meta:
        model = JobApplication
        fields = ("id", "job", "name", "email", "phone", "resume")
        extra_kwargs = {"resume": {"write_only": True}}

    def validate_job(self, job):
        if not open_jobs().filter(pk=job.pk).exists():
            raise serializers.ValidationError("This position is closed.")
        return job


class Apply(Submit):
    serializer_class = ApplicationSerializer


class Testimonials(Public, generics.ListCreateAPIView):
    serializer_class = make(Testimonial, ("id", "name", "message", "rating"))
    queryset = Testimonial.objects.filter(is_approved=True)

    def get_throttles(self):
        self.throttle_scope = "enquiry" if self.request.method == "POST" else None
        return super().get_throttles()
