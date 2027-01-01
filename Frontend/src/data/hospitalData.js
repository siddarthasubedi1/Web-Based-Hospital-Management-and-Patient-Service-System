export const HOSPITAL = {
  name:
    "Green Pasture Hospital",

  location:
    "Pokhara, Nepal",

  address:
    "Ward No. 15, Nayagau near Foresty Campus, Pokhara, Kaski, Nepal",

  phone:
    "+977-61-462222",

  emergency:
    "+977-61-100100",

  email:
    "care@greenpasturehospital.org",

  // Add each page's full address to show its icon in the footer.
  social: [
    { name: "Facebook", short: "f", url: "" },
    { name: "Instagram", short: "IG", url: "" },
    { name: "YouTube", short: "YT", url: "" },
  ],
};

export const DEPARTMENTS = [
  {
    id: "cardiology",
    name: "Cardiology",

    summary:
      "24/7 cath lab, angioplasty, heart failure and preventive cardiac care.",

    doctor:
      "Dr. Anjana Shrestha",

    role:
      "Interventional Cardiologist",
  },

  {
    id: "neurology",
    name: "Neurology",

    summary:
      "Stroke unit, epilepsy monitoring and advanced neuro-imaging.",

    doctor:
      "Dr. Bibek Gurung",

    role:
      "Neurologist",
  },

  {
    id: "oncology",
    name: "Oncology",

    summary:
      "Medical, surgical and radiation oncology with a tumour board.",

    doctor:
      "Dr. Sushmita Rai",

    role:
      "Medical Oncologist",
  },

  {
    id: "orthopedics",
    name: "Orthopedics",

    summary:
      "Joint replacement, trauma, spine and sports injury care.",

    doctor:
      "Dr. Rajan Thapa",

    role:
      "Orthopedic Surgeon",
  },

  {
    id: "gynecology",
    name:
      "Obstetrics & Gynaecology",

    summary:
      "Pregnancy, maternity, fertility and women’s health services.",

    doctor:
      "Dr. Pramila Karki",

    role:
      "Obstetrician & Gynaecologist",
  },

  {
    id: "gastroenterology",
    name: "Gastroenterology",

    summary:
      "Digestive health, liver disease and advanced endoscopy services.",

    doctor:
      "Dr. Nabin Adhikari",

    role:
      "Gastroenterologist",
  },
];

export const DOCTORS = [
  {
    id: 1,

    name:
      "Dr. Anjana Shrestha",

    specialty:
      "Interventional Cardiologist",

    department:
      "Cardiology",

    qualifications:
      "MBBS, MD, DM (Cardiology)",

    experience:
      18,

    opd:
      "Sun–Thu, 9:00–14:00",

    languages:
      [
        "Nepali",
        "English",
        "Hindi",
      ],

    consultation:
      1500,
  },

  {
    id: 2,

    name:
      "Dr. Bibek Gurung",

    specialty:
      "Neurologist",

    department:
      "Neurology",

    qualifications:
      "MBBS, MD (Neurology)",

    experience:
      14,

    opd:
      "Mon–Fri, 10:00–16:00",

    languages:
      [
        "Nepali",
        "English",
      ],

    consultation:
      1400,
  },

  {
    id: 3,

    name:
      "Dr. Sushmita Rai",

    specialty:
      "Medical Oncologist",

    department:
      "Oncology",

    qualifications:
      "MBBS, MD, DM (Oncology)",

    experience:
      12,

    opd:
      "Sun–Wed, 11:00–15:00",

    languages:
      [
        "Nepali",
        "English",
        "Hindi",
      ],

    consultation:
      1800,
  },

  {
    id: 4,

    name:
      "Dr. Rajan Thapa",

    specialty:
      "Orthopedic Surgeon",

    department:
      "Orthopedics",

    qualifications:
      "MBBS, MS (Ortho)",

    experience:
      20,

    opd:
      "Sun–Fri, 8:00–13:00",

    languages:
      [
        "Nepali",
        "English",
      ],

    consultation:
      1600,
  },

  {
    id: 5,

    name:
      "Dr. Pramila Karki",

    specialty:
      "Obstetrician & Gynaecologist",

    department:
      "Obstetrics & Gynaecology",

    qualifications:
      "MBBS, MD (OBGYN)",

    experience:
      16,

    opd:
      "Sun–Thu, 9:30–15:30",

    languages:
      [
        "Nepali",
        "English",
      ],

    consultation:
      1500,
  },

  {
    id: 6,

    name:
      "Dr. Nabin Adhikari",

    specialty:
      "Gastroenterologist",

    department:
      "Gastroenterology",

    qualifications:
      "MBBS, MD, DM (Gastro)",

    experience:
      11,

    opd:
      "Tue–Sat, 10:00–15:00",

    languages:
      [
        "Nepali",
        "English",
        "Hindi",
      ],

    consultation:
      1400,
  },
];

export const PACKAGES = [
  {
    id: 1,

    name:
      "Men's Health Check",

    price:
      6500,

    description:
      "A complete annual screen for men over 30.",

    tests: [
      "Complete blood count",
      "Lipid profile",
      "Liver & kidney function",
      "PSA",
      "ECG & chest X-ray",
      "Physician consultation",
    ],
  },

  {
    id: 2,

    name:
      "Women's Health Check",

    price:
      7200,

    description:
      "Preventive screening designed around women's health.",

    tests: [
      "Complete blood count",
      "Thyroid profile",
      "Pap smear",
      "Breast examination",
      "Vitamin D & B12",
      "Gynaecologist consultation",
    ],
  },

  {
    id: 3,

    name:
      "Heart Health Check",

    price:
      9500,

    description:
      "Cardiac risk assessment with a cardiologist review.",

    tests: [
      "ECG",
      "Echocardiogram",
      "Treadmill test",
      "Lipid profile",
      "HbA1c",
      "Cardiologist consultation",
    ],
  },
];