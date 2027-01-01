import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const EMPTY = { department: "", doctor: "", date: "", time: "", reason: "", appointment_type: "in_person" };

export default function Appointment() {
  const { user, ready } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState(null);
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...EMPTY, doctor: params.get("doctor") || "" }));
  const [contact, setContact] = useState({});
  const [message, setMessage] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const doctor = doctors.find((d) => String(d.id) === form.doctor);
  const hasHours = doctor?.schedules.length > 0;

  useEffect(() => {
    api.get("/doctors/specializations/").then(setDepartments).catch((e) => setMessage(e.message));
    api.get("/doctors/doctors/").then(setDoctors).catch((e) => setMessage(e.message));
  }, []);

  useEffect(() => {
    let current = true;
    setSlots(null);
    if (hasHours && form.date) {
      api.get(`/doctors/doctors/${form.doctor}/slots/?date=${form.date}`).then((r) => current && setSlots(r.slots)).catch((e) => setMessage(e.message));
    }
    return () => { current = false; };
  }, [form.doctor, form.date, hasHours]);

  const person = {
    patient_name: contact.patient_name ?? user?.fullName ?? "",
    patient_phone: contact.patient_phone ?? user?.phone ?? "",
    patient_email: contact.patient_email ?? user?.email ?? "",
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      ...person, reason: form.reason, appointment_type: form.appointment_type,
      scheduled_at: hasHours ? form.time : `${form.date}T${form.time}:00+05:45`,
    };
    if (form.doctor) body.doctor = Number(form.doctor);
    if (form.department) body.department = Number(form.department);
    try {
      const r = await api.post("/doctors/appointments/", body, { auth: Boolean(user) });
      setMessage(`Appointment requested with ${r.doctor_name}.`);
      setForm(EMPTY);
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!ready) return null;
  const shown = doctors.filter((d) => !form.department || d.specialization === departments.find((x) => String(x.id) === form.department)?.name);

  return (
    <form onSubmit={submit} className="card-ui container-page my-12 grid max-w-3xl gap-4 p-6 md:grid-cols-2">
      <h1 className="font-display text-3xl md:col-span-2">Book an appointment</h1>
      {Object.entries(person).map(([k, v]) => (
        <input key={k} required className="input-ui" placeholder={k.replace("patient_", "Patient ")} type={k === "patient_email" ? "email" : "text"} value={v} onChange={(e) => setContact({ ...contact, [k]: e.target.value })} />
      ))}
      <select className="input-ui" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value, doctor: "", time: "" })}>
        <option value="">Any department</option>
        {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <select className="input-ui" value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value, time: "" })}>
        <option value="">First available</option>
        {shown.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <input type="date" required className="input-ui" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, time: "" })} />
      {hasHours ? (
        <select required className="input-ui" value={form.time} onChange={(e) => set("time", e.target.value)}>
          <option value="">{slots?.length === 0 ? "No free times that day" : "Choose a time"}</option>
          {slots?.map((s) => <option key={s} value={s}>{new Date(s).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" })}</option>)}
        </select>
      ) : (
        <input type="time" required className="input-ui" value={form.time} onChange={(e) => set("time", e.target.value)} />
      )}
      <select className="input-ui md:col-span-2" value={form.appointment_type} onChange={(e) => set("appointment_type", e.target.value)}>
        <option value="in_person">In person</option><option value="online">Online consultation</option>
      </select>
      <textarea required className="input-ui md:col-span-2" placeholder="Reason for visit" value={form.reason} onChange={(e) => set("reason", e.target.value)} />
      {message && <p className="md:col-span-2">{message}</p>}
      <button className="btn-primary md:col-span-2">Request appointment</button>
    </form>
  );
}
