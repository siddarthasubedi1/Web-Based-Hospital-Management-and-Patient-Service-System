import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";
import { Api_Url } from "../../services/apiConfig";
import { Shell } from "../dash/shared";

export default function Profile() {
  const { user, reloadUser } = useAuth();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "patient") return <Navigate to="/dashboard" replace />;

  const run = async (action, done) => {
    setBusy(true);
    setMessage("");
    try {
      await action();
      setMessage(done);
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  };

  const save = (e) => {
    e.preventDefault();
    const form = e.target;
    const body = new FormData(form);
    if (!body.get("profile_image").size) body.delete("profile_image");
    run(async () => {
      await api.patch("/accounts/profile/", body, { auth: true });
      await reloadUser();
      form.profile_image.value = "";
    }, "Profile saved.");
  };

  return (
    <Shell title="My profile">
      <form onSubmit={save} className="card-ui grid max-w-2xl gap-4 p-6 sm:grid-cols-2">
        {user.profile_image && <img src={new URL(user.profile_image, Api_Url).href} alt="Your photo" className="size-28 rounded-full object-cover sm:col-span-2" />}
        <label className="text-sm font-medium">First name<input name="first_name" required defaultValue={user.first_name} className="input-ui mt-2" /></label>
        <label className="text-sm font-medium">Last name<input name="last_name" required defaultValue={user.last_name} className="input-ui mt-2" /></label>
        <label className="text-sm font-medium">Phone<input name="phone" defaultValue={user.phone ?? ""} className="input-ui mt-2" /></label>
        <label className="text-sm font-medium">Gender
          <select name="gender" defaultValue={user.gender} className="input-ui mt-2"><option value="F">Female</option><option value="M">Male</option><option value="O">Other</option><option value="N">Prefer not to say</option></select>
        </label>
        <label className="text-sm font-medium sm:col-span-2">Photo (2 MB or smaller)<input name="profile_image" type="file" accept="image/*" className="input-ui mt-2" /></label>
        <button disabled={busy} className="btn-primary sm:col-span-2 disabled:opacity-60">{busy ? "Please wait…" : "Save changes"}</button>
        {message && <p role="status" className="sm:col-span-2">{message}</p>}
      </form>
      <section className="card-ui grid max-w-2xl gap-3 p-6">
        <h2 className="font-display text-2xl">Account</h2>
        <p className="break-words">{user.email} ({user.email_verified ? "verified" : "not verified"})</p>
        {!user.email_verified && (
          <>
            <p className="text-sm text-muted">Verify your email to see bookings you made with it before registering.</p>
            <button disabled={busy} className="btn-outline-dark w-fit" onClick={() => run(() => api.post("/accounts/resend-verification/", {}, { auth: true }), "Verification email sent. Check your inbox.")}>Send verification email</button>
          </>
        )}
        <Link className="font-semibold text-primary" to="/change-password">Change password</Link>
      </section>
    </Shell>
  );
}
