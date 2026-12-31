# Green Pasture Hospital Website

Green Pasture Hospital is a modern and responsive hospital website developed using **React, Vite, and Tailwind CSS**.

The website is designed for a multi-specialty hospital located in **Pokhara, Nepal**. It provides patients with easy access to hospital information, departments, doctors, health packages, appointment booking, online bill payment, contact information, and a simple patient portal.

---

## Project Overview

The main purpose of this project is to create a user-friendly hospital website where patients can quickly find important healthcare information and access hospital services online.

The website allows users to:

- Learn about Green Pasture Hospital
- View hospital departments
- Search for doctors
- Filter doctors by department and language
- View doctor information
- Book an appointment
- View health checkup packages
- Pay hospital bills
- Contact the hospital
- Create a patient account
- Login to the patient portal
- View appointment requests from the dashboard
- Quickly access emergency contact information

The website is responsive and can be used on desktop, tablet, and mobile devices.

---

## Technologies Used

The project was developed using the following technologies:

### Frontend

- React
- JavaScript
- HTML5
- CSS3
- Tailwind CSS

### Development Tools

- Vite
- npm
- Visual Studio Code

### Libraries

- React Router DOM
- Lucide React

### Data Storage

The current version uses the browser's **localStorage** for demonstration purposes.

LocalStorage is used for:

- User registration
- User login session
- Appointment requests

This allows the main frontend functionality to be demonstrated without requiring a backend server.

---

## Main Features

### 1. Home Page

The Home page introduces Green Pasture Hospital and provides quick access to the most important hospital services.

It includes:

- Hospital hero section
- Doctor search
- Book Appointment button
- Find a Doctor button
- Emergency access
- Lab report shortcut
- International patient shortcut
- Health checkup shortcut
- Hospital introduction
- Hospital statistics

---

### 2. About Page

The About page provides information about Green Pasture Hospital.

It includes:

- Hospital mission
- Hospital vision
- Hospital history
- Accreditations
- Hospital statistics
- Leadership information
- Community health initiatives

---

### 3. Departments Page

The Departments page displays the major medical departments available at the hospital.

Current departments include:

- Cardiology
- Neurology
- Oncology
- Orthopedics
- Obstetrics & Gynaecology
- Gastroenterology

Each department contains a short description, information about the services provided, technology used, and a specialist doctor.

---

### 4. Find a Doctor

The Doctors page allows patients to search and filter hospital doctors.

Users can filter doctors using:

- Doctor name
- Specialty
- Department
- Language

Each doctor card displays:

- Doctor name
- Specialty
- Qualifications
- Experience
- OPD schedule
- Languages spoken
- Consultation fee

Patients can also directly select **Book Appointment** from a doctor's profile.

---

### 5. Appointment Booking

The Appointment page provides a simple online appointment request form.

Patients can enter:

- Patient name
- Phone number
- Email
- Department
- Preferred doctor
- Preferred date
- Preferred time
- Consultation type
- Reason for visit

Consultation options include:

- In-person consultation
- Online consultation

After submitting the form, the appointment request is stored locally for demonstration purposes.

> Important: The appointment is treated as a request. In a real hospital system, the hospital would need to confirm the final appointment time.

---

### 6. Health Packages

The Health Packages page displays preventive health screening packages.

Examples include:

- Men's Health Check
- Women's Health Check
- Heart Health Check

Each package displays:

- Package name
- Description
- Included tests
- Package price
- Booking option

---

### 7. Pay Bill

The Pay Bill page provides an interface for hospital bill payments.

Users can enter:

- Patient name
- Patient or bill number
- Phone or email
- Purpose of payment
- Payment amount

The interface is designed around **eSewa** payment integration.

> The current project does not process real payments. A production version would require a secure backend and official eSewa payment API integration.

---

### 8. Contact Page

The Contact page provides important hospital contact information.

It includes:

- Hospital address
- General phone number
- Emergency number
- Email address
- Opening hours
- Contact form

The emergency contact information is clearly highlighted for quick access.

---

### 9. Patient Registration

New users can create a patient account.

Registration requires:

- Full name
- Email
- Phone number
- Password
- Password confirmation

The demo account information is stored using browser localStorage.

---

### 10. Patient Login

Registered patients can log in using:

- Email or phone number
- Password

After successful login, the user is redirected to the patient dashboard.

---

### 11. Patient Dashboard

The dashboard provides basic information for logged-in patients.

Patients can:

- View their profile information
- View appointment requests
- Book another appointment
- Access the bill payment page
- Logout

---

### 12. Emergency Access

Emergency information is available throughout the website.

A floating **Emergency** button remains available so users can quickly access the hospital emergency number.

A floating **Book Appointment** button also provides quick access to appointment booking.

---

## Project Structure

```text
src/
│
├── assets/
│   ├── hero.png
│   └── about-care.jpg
│
├── components/
│   ├── Header.jsx
│   ├── Footer.jsx
│   ├── FloatingActions.jsx
│   └── PageHero.jsx
│
├── context/
│   └── AuthContext.jsx
│
├── data/
│   └── hospitalData.js
│
├── pages/
│   ├── Home.jsx
│   ├── About.jsx
│   ├── Departments.jsx
│   ├── Doctors.jsx
│   ├── Appointment.jsx
│   ├── Packages.jsx
│   ├── PayBill.jsx
│   ├── Contact.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   └── NotFound.jsx
│
├── App.jsx
├── main.jsx
└── index.css
```

---

## Components

The project uses reusable React components to reduce repeated code and make the website easier to maintain.

### Header.jsx

Contains the main navigation bar.

Navigation includes:

- About
- Departments
- Find a Doctor
- Health Packages
- Pay Bill
- Contact
- Login
- Book Appointment

The header is also responsive for smaller screens.

---

### Footer.jsx

Contains:

- Hospital information
- Quick links
- Department links
- Address
- Phone numbers
- Emergency number
- Email address
- Copyright information

---

### FloatingActions.jsx

Provides fixed buttons for:

- Emergency
- Book Appointment

These buttons remain easily accessible while users browse the website.

---

### PageHero.jsx

A reusable component used to create consistent hero/header sections across different pages.

---

## Routing

React Router is used for navigation between pages.

The main routes are:

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About |
| `/departments` | Departments |
| `/doctors` | Find a Doctor |
| `/appointment` | Appointment |
| `/packages` | Health Packages |
| `/pay-bill` | Pay Bill |
| `/contact` | Contact |
| `/login` | Login |
| `/register` | Register |
| `/dashboard` | Patient Dashboard |

Invalid URLs are handled using the `NotFound` page.

---

## Design

The website uses a modern healthcare design.

### Main Design Style

- Black navigation and hero sections
- Orange primary accent
- White content areas
- Rounded cards
- Rounded buttons
- Responsive layouts
- Large readable headings
- Simple navigation
- Clear emergency information

### Typography

The website uses:

- **Fraunces** for headings
- **DM Sans** for normal text

---

## Responsive Design

The website is designed to work across different screen sizes.

Responsive layouts are used for:

- Navigation
- Hero section
- Doctor cards
- Department cards
- Health packages
- Forms
- Footer
- Patient dashboard

On smaller screens, multi-column sections automatically change to simpler layouts.

---

## Installation

### Step 1: Download or clone the project

Open the project folder in Visual Studio Code.

### Step 2: Open the terminal

Make sure the terminal is inside the project directory.

### Step 3: Install dependencies

Run:

```bash
npm install
```

### Step 4: Start the development server

Run:

```bash
npm run dev
```

### Step 5: Open the website

Vite will display a local development address similar to:

```text
http://localhost:5173
```

Open the address in your browser.

---

## Build the Project

To create a production build, run:

```bash
npm run build
```

The production files will be generated inside the:

```text
dist/
```

folder.

To preview the production build locally, run:

```bash
npm run preview
```

---

## LocalStorage

This project currently uses browser localStorage to demonstrate authentication and appointment functionality.

The main localStorage keys are:

```text
gph.users
gph.session
gph.appointments
```

### `gph.users`

Stores demo registered users.

### `gph.session`

Stores the currently logged-in user.

### `gph.appointments`

Stores appointment requests.

---

## Current Limitations

This project is mainly a frontend demonstration.

The following features would require a backend before the website could be used as a real hospital system:

- Secure user authentication
- Password hashing
- Real patient database
- Doctor schedule management
- Real-time appointment availability
- Appointment confirmation
- Medical record management
- Prescription management
- Laboratory report system
- Secure online payments
- eSewa payment verification
- Email notifications
- SMS notifications
- Admin dashboard
- Staff authentication

LocalStorage should **not** be used to store real patient information or passwords in a production healthcare application.

---

## Future Improvements

Future versions of the project could include:

- Node.js and Express backend
- MongoDB database
- Secure authentication using JWT or server sessions
- Role-based access for patients, doctors, and administrators
- Doctor dashboard
- Admin dashboard
- Real-time appointment scheduling
- Appointment cancellation and rescheduling
- Online consultation
- Patient medical records
- Prescription management
- Laboratory report download
- Email and SMS appointment reminders
- Real eSewa payment integration
- Payment history
- Advanced doctor search
- Hospital news and announcements
- Patient feedback and reviews

---

## Security Considerations

Because healthcare systems can contain sensitive patient information, a real deployment would require stronger security than this frontend demonstration.

A production system should include:

- HTTPS
- Secure backend authentication
- Password hashing
- Server-side validation
- Database access controls
- Role-based permissions
- Secure session management
- Protection against common web attacks
- Secure payment verification
- Logging and monitoring
- Regular backups

Sensitive patient or payment information should never be stored directly in browser localStorage.

---

## Conclusion

The Green Pasture Hospital website provides a modern and simple interface for patients to access hospital services online.

The project demonstrates important frontend development concepts including reusable React components, routing, responsive design, forms, authentication state, localStorage, filtering, and structured healthcare information.

The current version provides the frontend foundation of the hospital system. It can later be extended with a secure backend, database, real appointment scheduling, payment integration, and hospital administration features.

---

## Project Name

**Green Pasture Hospital Website**

## Location

**Pokhara, Nepal**

## Developed With

**React + Vite + Tailwind CSS**
