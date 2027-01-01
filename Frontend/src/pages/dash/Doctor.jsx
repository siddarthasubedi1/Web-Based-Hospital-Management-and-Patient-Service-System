import { useState } from "react";
import { api } from "../../services/api";
import { List, Shell, act, useApi, when } from "./shared";

const auth = { auth: true };
const NEXT = { pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"] };

function Record({ id }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ diagnosis: "", prescription: "", advice: "" });
  const url = `/records/doctor/appointments/${id}/`;
  const show = () => {
    api.get(url, auth).then(setForm)
      .catch((e) => { if (e.status !== 404) throw e; })
      .then(() => setOpen(true)).catch((e) => window.alert(e.message));
  };
  if (!open) return <button className="underline" onClick={show}>Diagnosis</button>;
  return (
    <div className="grid w-full gap-2">
      {["diagnosis", "prescription", "advice"].map((k) => (
        <textarea key={k} className="input-ui" placeholder={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      ))}
      <button className="btn-primary" onClick={() => act(api.put(url, form, auth), () => setOpen(false))}>Save record</button>
    </div>
  );
}

export default function DoctorDashboard() {
  const { data, reload: recount } = useApi("/doctors/doctor/dashboard/");
  return (
    <Shell title={data ? `Dr. ${data.profile.first_name} ${data.profile.last_name} · ${data.specialization}` : "Doctor dashboard"}>
      {data && <p>Today: {data.counts.today} · Upcoming: {data.counts.upcoming} · Completed: {data.counts.completed}</p>}
      <List title="My appointments" path="/doctors/doctor/appointments/" empty="No appointments.">
        {(a, reload) => (
          <>
            <span><b>{a.patient.name}</b> ({a.patient.phone})<br />{when(a.scheduled_at)} · {a.status}<br />{a.reason}</span>
            <span className="flex gap-3">
              {NEXT[a.status]?.map((s) => (
                <button key={s} className="underline" onClick={() => window.confirm(`Mark as ${s}?`) && act(api.patch(`/doctors/doctor/appointments/${a.id}/`, { status: s }, auth), () => { reload(); recount(); })}>{s}</button>
              ))}
            </span>
            {["confirmed", "completed"].includes(a.status) && <Record id={a.id} />}
          </>
        )}
      </List>
    </Shell>
  );
}
