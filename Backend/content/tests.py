from django.core.cache import cache
from rest_framework.test import APITestCase

from .models import Testimonial


class ContentTests(APITestCase):
    def test_testimonial_is_hidden_until_approved(self):
        cache.clear()
        url = "/content/testimonials/"
        r = self.client.post(url, {"name": "A", "message": "Good", "rating": 5, "is_approved": True})
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(self.client.get(url).data, [])
        Testimonial.objects.update(is_approved=True)
        self.assertEqual(len(self.client.get(url).data), 1)
