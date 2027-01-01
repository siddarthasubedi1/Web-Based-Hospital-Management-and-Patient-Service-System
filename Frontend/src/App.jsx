import {
  Navigate,
  Routes,
  Route,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import DoctorApp from "./pages/doctor/DoctorApp";

import Header from "./components/Header";
import Footer from "./components/Footer";
import FloatingActions from "./components/FloatingActions";

import Home from "./pages/Home";
import About from "./pages/About";
import Appointment from "./pages/Appointment";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import PayBill from "./pages/PayBill";
import ChangePassword from "./pages/ChangePassword";
import { Careers, Departments, News, Packages, Services } from "./pages/Public";
import Contact from "./pages/Contact";
import Doctors from "./pages/Doctors";
import Testimonials from "./pages/Testimonials";
import Profile from "./pages/account/Profile";
import { ForgotPassword, ResetPassword, VerifyEmail } from "./pages/account/Recovery";
import NotFound from "./pages/NotFound";

export default function App() {
  const { user, ready } = useAuth();
  // Wait for the profile so a doctor never sees the public site flash by.
  if (!ready) return null;
  if (user?.role === "doctor") return <DoctorApp />;

  return (
    <>
      <Header />

      <main>
        <Routes>
          <Route
            path="/"
            element={<Home />}
          />

          <Route
            path="/about"
            element={<About />}
          />

          <Route
            path="/departments"
            element={<Departments />}
          />

          <Route
            path="/doctors"
            element={<Doctors />}
          />

          <Route
            path="/appointment"
            element={<Appointment />}
          />

          <Route
            path="/packages"
            element={<Packages />}
          />

          <Route
            path="/pay-bill"
            element={<PayBill />}
          />

          <Route
            path="/contact"
            element={<Contact />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route path="/change-password" element={<ChangePassword />} />

          <Route path="/services" element={<Services />} />

          <Route path="/news" element={<News />} />

          <Route path="/careers" element={<Careers />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/testimonials" element={<Testimonials />} />

          <Route path="/doctor/*" element={<Navigate to="/login" replace />} />

          <Route
            path="*"
            element={<NotFound />}
          />
        </Routes>
      </main>

      <FloatingActions />

      <Footer />
    </>
  );
}