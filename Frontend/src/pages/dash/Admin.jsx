import { useState } from "react";
import { api } from "../../services/api";
import { List, Shell, act, useApi, when } from "./shared";
import { STATUS_FILTER } from "./filters";
import Manage from "./Manage";
import { SECTIONS } from "./adminSections";

const auth = { auth: true };
const TEXT = ["first_name", "last_name", "email", "phone", "age", "license_number", "qualification", "experience_years"];
const FILES = ["license_certificate", "degree_certificate", "id_document"];
const label = (k) => k.replaceAll("_", " ");

function AddDoctor() {
  const { data: departments } = useApi("/doctors/specializations/");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const body = new FormData(form);
    if (!body.get("id_document").size) body.delete("id_document");
    setBusy(true);
    try {
      const r = await api.post("/doctors/admin/doctors/", body, auth);
      setMessage(r.credentials_emailed ? "Doctor added and login details emailed." : "Doctor added, but the email failed. Resend from Django admin.");
      form.reset();
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="card-ui grid gap-3 p-6 md:grid-cols-2">
      <h2 className="font-display text-2xl md:col-span-2">Add doctor</h2>
      {TEXT.map((k) => <input key={k} name={k} required className="input-ui" placeholder={label(k)} type={["age", "experience_years"].includes(k) ? "number" : k === "email" ? "email" : "text"} />)}
      <select name="gender" className="input-ui"><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select>
      <select name="specialization" required className="input-ui">
        <option value="">Department</option>
        {departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      {FILES.map((k) => <label key={k} className="text-sm">{label(k)}<input type="file" name={k} accept=".pdf,.jpg,.jpeg,.png" required={k !== "id_document"} className="input-ui" /></label>)}
      <button disabled={busy} className="btn-primary md:col-span-2">{busy ? "Saving…" : "Add doctor"}</button>
      {message && <p className="md:col-span-2">{message}</p>}
    </form>
  );
}

function Notices() {
  const { data: doctors } = useApi("/doctors/admin/doctors/");
  const [sent, setSent] = useState(0);
  const [message, setMessage] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    if (!body.due_date) delete body.due_date;
    try {
      await api.post("/staff/notices/", body, auth);
      form.reset();
      setMessage("Sent.");
      setSent((n) => n + 1);
    } catch (err) {
      setMessage(err.message);
    }
  };
  return (
    <>
      <form onSubmit={submit} className="card-ui grid gap-3 p-6 md:grid-cols-2">
        <h2 className="font-display text-2xl md:col-span-2">Send a notice or task</h2>
        <select name="doctor" required className="input-ui">
          <option value="">Doctor</option>
          {doctors?.map((d) => <option key={d.id} value={d.id}>Dr. {d.first_name} {d.last_name}</option>)}
        </select>
        <select name="kind" className="input-ui"><option value="notice">Notice</option><option value="task">Task</option></select>
        <input name="title" required maxLength={120} className="input-ui" placeholder="Title" />
        <label className="text-sm">Due date (optional)<input type="date" name="due_date" className="input-ui" /></label>
        <textarea name="message" required maxLength={2000} className="input-ui md:col-span-2" placeholder="Message" />
        <button className="btn-primary md:col-span-2">Send</button>
        {message && <p role="status" className="md:col-span-2">{message}</p>}
      </form>
      <List key={sent} title="Sent notices and tasks" path="/staff/notices/" search>
        {(n) => <><span><b>{n.title}</b><br />{n.doctor_name}</span><span>{n.kind === "task" ? (n.completed_at ? "Done" : "Open task") : "Notice"}</span></>}
      </List>
    </>
  );
}

function ManageSections() {
  const [title, setTitle] = useState(SECTIONS[0].title);
  return (
    <>
      <h2 className="font-display text-2xl">Manage hospital</h2>
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => <button key={s.title} aria-pressed={s.title === title} className={s.title === title ? "btn-primary" : "btn-outline-dark"} onClick={() => setTitle(s.title)}>{s.title}</button>)}
      </div>
      <Manage key={title} config={SECTIONS.find((s) => s.title === title)} />
    </>
  );
}

export default function AdminDashboard() {
  const { data: stats } = useApi("/website/admin/stats/");
  const patch = (url, body, done) => act(api.patch(url, body, auth), done);
  return (
    <Shell title="Admin dashboard">
      <div className="grid gap-3 sm:grid-cols-3">
        {stats && Object.entries(stats).filter(([k]) => k !== "revenue").map(([k, v]) => <div key={k} className="card-ui p-4"><b className="text-2xl">{v}</b><br />{label(k)}</div>)}
      </div>
      <AddDoctor />
      <Notices />
      <List title="Appointments" path="/staff/appointments/" search filters={[STATUS_FILTER]}>
        {(a, reload) => (
          <>
            <span><b>{a.patient_name}</b> ({a.patient_phone})<br />{when(a.scheduled_at)}</span>
            <select className="input-ui w-auto" value={a.status} disabled={["completed", "cancelled"].includes(a.status)} onChange={(e) => patch(`/staff/appointments/${a.id}/`, { status: e.target.value }, reload)}>
              {["pending", "confirmed", "completed", "cancelled"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </>
        )}
      </List>
      <List title="Users" path="/staff/users/" search filters={[{ name: "role", label: "Role", options: [["patient", "Patient"], ["doctor", "Doctor"], ["admin", "Admin"]] }, { name: "status", label: "Status", options: [["ACTIVE", "Active"], ["SUSPENDED", "Suspended"]] }]}>
        {(u, reload) => (
          <>
            <span>{u.first_name} {u.last_name} · {u.role}<br />{u.email} · {u.status}</span>
            {u.role !== "admin" && <button className="underline" onClick={() => window.confirm("Change this account's access?") && patch(`/staff/users/${u.id}/`, { status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" }, reload)}>{u.status === "ACTIVE" ? "Suspend" : "Activate"}</button>}
          </>
        )}
      </List>
      <List title="Messages" path="/staff/messages/" search filters={[{ name: "is_handled", label: "Status", options: [["false", "Open"], ["true", "Handled"]] }]}>
        {(m, reload) => (
          <>
            <span><b>{m.name}</b> ({m.phone})<br />{m.message}</span>
            {m.is_handled ? "Handled" : <button className="underline" onClick={() => patch(`/staff/messages/${m.id}/`, { is_handled: true }, reload)}>Mark handled</button>}
          </>
        )}
      </List>
      <ManageSections />
    </Shell>
  );
}
