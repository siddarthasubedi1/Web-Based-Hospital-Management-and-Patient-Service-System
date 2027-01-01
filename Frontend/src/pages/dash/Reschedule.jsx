import { useState } from "react";
import { api } from "../../services/api";

export default function Reschedule({ appointment, onDone }) {
  const [open, setOpen] = useState(false);
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const pickDate = async (date) => {
    setSlot("");
    setSlots(null);
    setMessage("");
    if (!date) return;
    try {
      const r = await api.get(`/doctors/doctors/${appointment.doctor}/slots/?date=${date}`);
      setSlots(r.slots);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      await api.post(`/doctors/appointments/${appointment.id}/reschedule/`, { scheduled_at: slot }, { auth: true });
      setOpen(false);
      onDone();
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  };

  if (!open) return <button className="underline" onClick={() => setOpen(true)}>Reschedule</button>;
  return (
    <div className="flex w-full flex-wrap items-center gap-3">
      <input type="date" aria-label="New date" className="input-ui w-auto" min={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" })} onChange={(e) => pickDate(e.target.value)} />
      <select aria-label="New time" className="input-ui w-auto" value={slot} onChange={(e) => setSlot(e.target.value)}>
        <option value="">{slots?.length === 0 ? "No free times that day" : "Choose a time"}</option>
        {slots?.map((s) => <option key={s} value={s}>{new Date(s).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" })}</option>)}
      </select>
      <button className="underline disabled:opacity-40" disabled={!slot || busy} onClick={save}>{busy ? "Saving…" : "Save new time"}</button>
      <button className="underline" onClick={() => setOpen(false)}>Close</button>
      {message && <p role="alert" className="w-full text-sm text-red-600">{message}</p>}
    </div>
  );
}
