import { useState } from "react";
import { api } from "../../services/api";
import { List, Shell, act, useApi, when } from "./shared";
import { STATUS_FILTER } from "./filters";
import { download } from "./download";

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

const day = (v) => new Date(`${v}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short" });
const time = (v) => new Date(v).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" });
const GENDER = { M: "Male", F: "Female", O: "Other" };

function Day({ date, hours, appointments, label }) {
  return (
    <div className="py-3">
      <h3 className="font-semibold">{label || day(date)}</h3>
      <p className="text-sm text-muted">{hours.length ? `Working hours ${hours.map((h) => `${h.start.slice(0, 5)}–${h.end.slice(0, 5)}`).join(", ")}` : "No working hours set"}</p>
      {appointments.map((a) => <p key={a.id}>{time(a.scheduled_at)} {a.patient.name} ({a.status})</p>)}
      {!appointments.length && <p className="text-sm text-muted">No appointments.</p>}
    </div>
  );
}

export default function DoctorDashboard() {
  const { data, error, reload: recount } = useApi("/doctors/doctor/dashboard/");
  return (
    <Shell title={data ? `Dr. ${data.profile.first_name} ${data.profile.last_name}, ${data.specialization}` : "Doctor dashboard"}>
      {error && <p className="text-red-600">{error}</p>}
      {data && <p>Today: {data.counts.today} · Upcoming: {data.counts.upcoming} · Completed: {data.counts.completed}</p>}
      <List title="Notices and tasks" path="/doctors/doctor/notices/" empty="Nothing from the admin.">
        {(n, reload) => (
          <>
            <span><b>{n.kind === "task" ? "Task: " : ""}{n.title}</b><br />{n.message}{n.due_date && <><br />Due {day(n.due_date)}</>}</span>
            {n.kind === "task" && (n.completed_at ? <span>Done</span> : <button className="underline" onClick={() => act(api.post(`/doctors/doctor/notices/${n.id}/done/`, {}, auth), reload)}>Mark done</button>)}
          </>
        )}
      </List>
      {data && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="card-ui p-6">
            <h2 className="font-display text-2xl">Today</h2>
            <Day {...data.week[0]} label={day(data.week[0].date)} />
          </section>
          <section className="card-ui p-6">
            <h2 className="font-display text-2xl">Next 7 days</h2>
            <div className="divide-y divide-border">{data.week.map((d) => <Day key={d.date} {...d} />)}</div>
          </section>
        </div>
      )}
      <List title="My appointments" path="/doctors/doctor/appointments/" empty="No appointments." search filters={[STATUS_FILTER]}>
        {(a, reload) => (
          <>
            <span>
              <b>{a.patient.name}</b>{GENDER[a.patient.gender] && `, ${GENDER[a.patient.gender]}`}<br />
              {a.patient.phone}{a.patient.email && `, ${a.patient.email}`}<br />
              {when(a.scheduled_at)}, {a.appointment_type === "online" ? "online" : "in person"}, {a.status}<br />
              {a.reason}
            </span>
            <span className="flex gap-3">
              {NEXT[a.status]?.map((s) => (
                <button key={s} className="underline" onClick={() => window.confirm(`Mark as ${s}?`) && act(api.patch(`/doctors/doctor/appointments/${a.id}/`, { status: s }, auth), () => { reload(); recount(); })}>{s}</button>
              ))}
            </span>
            {["confirmed", "completed"].includes(a.status) && <Record id={a.id} />}
          </>
        )}
      </List>
      <List title="Lab reports for my patients" path="/records/lab-reports/" empty="No lab reports yet." search>
        {(r) => <><span><b>{r.title}</b><br />{r.patient_name}, {when(r.created_at)}</span><button className="underline" onClick={() => act(download(r))}>Download</button></>}
      </List>
    </Shell>
  );
}
