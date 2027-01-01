import { Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ChangePassword from "../ChangePassword";
import DoctorDashboard from "../dash/Doctor";
import DoctorProfile from "./Profile";

const LINKS = [["/doctor", "Dashboard"], ["/doctor/profile", "My Profile"], ["/doctor/change-password", "Change Password"]];
const item = "rounded-full px-3 py-2 text-sm font-medium hover:bg-white/10";

// Doctors get their own shell: no public header, footer or booking buttons.
export default function DoctorApp() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate("/login");
  };
  const temporary = user.must_change_password;

  return (
    <>
      <header className="bg-ink text-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-4">
          <span className="font-display text-xl font-semibold">Green Pasture Hospital</span>
          <nav className="flex flex-wrap items-center gap-1">
            {!temporary && LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `${item} ${isActive ? "text-primary" : ""}`}>{label}</NavLink>
            ))}
            <button className={item} onClick={signOut}>Logout</button>
          </nav>
        </div>
      </header>
      <main>
        {temporary ? (
          <Routes>
            <Route path="/doctor/change-password" element={<ChangePassword />} />
            <Route path="*" element={<Navigate to="/doctor/change-password" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/doctor/profile" element={<DoctorProfile />} />
            <Route path="/doctor/change-password" element={<ChangePassword />} />
            <Route path="*" element={<Navigate to="/doctor" replace />} />
          </Routes>
        )}
      </main>
    </>
  );
}
