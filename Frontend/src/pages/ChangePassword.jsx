import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function ChangePassword() {
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/accounts/change-password/", Object.fromEntries(new FormData(e.target)), { auth: true });
      window.alert("Password changed. Please log in again.");
      logout();
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form onSubmit={submit} className="card-ui mx-auto my-12 grid max-w-md gap-4 p-6">
      <h1 className="font-display text-3xl">Change password</h1>
      {[["old_password", "Current or temporary password"], ["password", "New password"], ["password2", "Repeat new password"]].map(([name, text]) => (
        <input key={name} name={name} type="password" required className="input-ui" placeholder={text} />
      ))}
      {error && <p className="text-red-600">{error}</p>}
      <button className="btn-primary">Save</button>
    </form>
  );
}
