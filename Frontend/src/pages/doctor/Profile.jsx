import { useState } from "react";
import { api } from "../../services/api";
import { Api_Url } from "../../services/apiConfig";
import { Shell, useApi } from "../dash/shared";

const LOCKED = [["email", "Email"], ["department", "Department"], ["license_number", "License number"], ["qualification", "Qualification"], ["consultation_fee", "Consultation fee (NPR)"]];

export default function DoctorProfile() {
  const { data, error, reload } = useApi("/doctors/doctor/profile/");
  const [message, setMessage] = useState("");

  const save = async (e) => {
    e.preventDefault();
    const form = e.target;
    const body = new FormData(form);
    if (!body.get("profile_image").size) body.delete("profile_image");
    try {
      await api.patch("/doctors/doctor/profile/", body, { auth: true });
      form.profile_image.value = "";
      await reload();
      setMessage("Profile saved.");
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!data) return <Shell title="My profile"><p>{error || "Loading…"}</p></Shell>;
  const photo = data.profile_image && new URL(data.profile_image, Api_Url).href;

  return (
    <Shell title="My profile">
      <form onSubmit={save} className="card-ui grid max-w-2xl gap-4 p-6">
        {photo && <img src={photo} alt="Your photo" className="size-28 rounded-full object-cover" />}
        <label className="text-sm font-medium">Phone<input name="phone" required defaultValue={data.phone ?? ""} className="input-ui mt-2" /></label>
        <label className="text-sm font-medium">Address<input name="address" defaultValue={data.address} className="input-ui mt-2" /></label>
        <label className="text-sm font-medium">Photo (2 MB or smaller)<input name="profile_image" type="file" accept="image/*" className="input-ui mt-2" /></label>
        <button className="btn-primary">Save changes</button>
        {message && <p role="status">{message}</p>}
      </form>
      <section className="card-ui max-w-2xl p-6">
        <h2 className="font-display text-2xl">Hospital details</h2>
        <p className="mt-1 text-sm text-muted">Ask the admin to change any of these.</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-muted">Name</dt><dd>Dr. {data.first_name} {data.last_name}</dd></div>
          {LOCKED.map(([key, label]) => <div key={key}><dt className="text-sm text-muted">{label}</dt><dd className="break-words">{data[key]}</dd></div>)}
          <div><dt className="text-sm text-muted">Working hours</dt>
            <dd>{data.working_hours.length ? data.working_hours.map((h) => <span key={h.day + h.start} className="block">{h.day} {h.start.slice(0, 5)}–{h.end.slice(0, 5)}</span>) : "Not set yet"}</dd></div>
        </dl>
      </section>
    </Shell>
  );
}
