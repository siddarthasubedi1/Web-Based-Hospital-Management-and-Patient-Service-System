import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import AdminDashboard from "./dash/Admin";
import { List, Shell, act, when } from "./dash/shared";
import { download } from "./dash/download";

const auth = { auth: true };

export default function Dashboard() {
  const { user, ready, logout } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.must_change_password) return <Navigate to="/change-password" replace />;

  const page = user.role === "admin" ? <AdminDashboard /> : (
    <Shell title={`Welcome, ${user.fullName}`}>
      <div className="flex flex-wrap gap-3">
        <Link className="btn-primary" to="/appointment">New appointment</Link>
        <Link className="btn-outline-dark" to="/profile">My profile</Link>
      </div>
      <List title="My appointments" path="/doctors/appointments/">
        {(a, reload) => (
          <>
            <span><b>{a.doctor_name}</b><br />{when(a.scheduled_at)} · {a.status}</span>
            {["pending", "confirmed"].includes(a.status) && (
              <button className="underline" onClick={() => window.confirm("Cancel this appointment?") && act(api.post(`/doctors/appointments/${a.id}/cancel/`, {}, auth), reload)}>Cancel</button>
            )}
          </>
        )}
      </List>
      <List title="Medical records" path="/records/mine/">
        {(r) => <span><b>{r.diagnosis}</b> — {r.doctor}, {when(r.visit)}<br />{r.prescription} {r.advice}</span>}
      </List>
      <List title="Lab reports" path="/records/lab-reports/">
        {(r) => <><span>{r.title}</span><button className="underline" onClick={() => act(download(r))}>Download</button></>}
      </List>
      <List title="Notifications" path="/notifications/">
        {(n) => <span className={n.is_read ? "text-muted" : ""}><b>{n.title}</b><br />{n.message}</span>}
      </List>
    </Shell>
  );

  return (
    <>
      <div className="container-page flex justify-end gap-4 pt-6">
        <Link className="underline" to="/change-password">Change password</Link>
        <button className="underline" onClick={logout}>Logout</button>
      </div>
      {page}
    </>
  );
}
