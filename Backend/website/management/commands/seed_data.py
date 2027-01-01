from django.core.management.base import BaseCommand

from doctors.models import Specialization
from website.models import HealthPackage

DEPARTMENTS = {
    "Cardiology": "24/7 cath lab, angioplasty, heart failure and preventive cardiac care.",
    "Neurology": "Stroke unit, epilepsy monitoring and advanced neuro-imaging.",
    "Oncology": "Medical, surgical and radiation oncology with a tumour board.",
    "Orthopedics": "Joint replacement, trauma, spine and sports injury care.",
    "Obstetrics & Gynaecology": "Pregnancy, maternity, fertility and women's health services.",
    "Gastroenterology": "Digestive health, liver disease and advanced endoscopy services.",
}
PACKAGES = [
    ("Men's Health Check", 6500, "A complete annual screen for men over 30.",
     "Complete blood count\nLipid profile\nLiver & kidney function\nPSA\nECG & chest X-ray\nPhysician consultation"),
    ("Women's Health Check", 7200, "Preventive screening designed around women's health.",
     "Complete blood count\nThyroid profile\nPap smear\nBreast examination\nVitamin D & B12\nGynaecologist consultation"),
    ("Heart Health Check", 9500, "Cardiac risk assessment with a cardiologist review.",
     "ECG\nEchocardiogram\nTreadmill test\nLipid profile\nHbA1c\nCardiologist consultation"),
]


class Command(BaseCommand):
    help = "Add the departments and health packages shown on the website."

    def handle(self, *args, **options):
        for name, description in DEPARTMENTS.items():
            Specialization.objects.get_or_create(name=name, defaults={"description": description})
        for name, price, description, tests in PACKAGES:
            HealthPackage.objects.get_or_create(
                name=name,
                defaults={"price": price, "description": description, "tests": tests},
            )
        from content.models import Service

        services = (
            ("24/7 Emergency & Ambulance", "Round-the-clock emergency care and ambulance pickup."),
            ("International Patient Care", "Help with appointments, travel documents and insurance."),
            ("Air Evacuation", "Coordination of helicopter rescue and transfer."),
            ("Immigration Health Check", "Medical examinations for visa applications."),
            ("Preventive Health", "Screening packages for individuals and companies."),
        )
        for order, (name, summary) in enumerate(services):
            Service.objects.get_or_create(name=name, defaults={"summary": summary, "order": order})
        self.stdout.write("Done.")
