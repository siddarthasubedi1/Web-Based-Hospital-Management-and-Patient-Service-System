import {
  Routes,
  Route,
} from "react-router-dom";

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
import { Careers, Contact, Departments, Doctors, News, Packages, Services } from "./pages/Public";
import NotFound from "./pages/NotFound";

export default function App() {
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