import { api } from "../../services/api";
import { act, when } from "./shared";

const auth = { auth: true };
const yesNo = (name, label, yes, no) => ({ name, label, options: [["true", yes], ["false", no]] });
const doctorName = (d) => `Dr. ${d.first_name} ${d.last_name}`;
const personName = (u) => `${u.first_name} ${u.last_name} (${u.email})`;
const doctor = { name: "doctor", label: "Doctor", type: "select", required: true, source: { path: "/doctors/admin/doctors/", text: doctorName } };
const patient = { name: "patient", label: "Patient account", type: "select", source: { path: "/staff/users/?role=patient", text: personName } };
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d, i) => [i, d]);
const KINDS = [["news", "News"], ["notice", "Notice"], ["offer", "Offer"], ["health", "Health tip"]];

async function saveFile(path, name) {
  const file = await api.get(path, { auth: true, blob: true });
  const url = URL.createObjectURL(file);
  const extension = file.type.split("/")[1]?.replace("jpeg", "jpg");
  Object.assign(document.createElement("a"), { href: url, download: extension ? `${name}.${extension}` : name }).click();
  URL.revokeObjectURL(url);
}

export const SECTIONS = [
  {
    title: "Doctor schedules", one: "working hours", path: "/staff/schedules/", canEdit: true, canDelete: true,
    filters: [{ name: "weekday", label: "Day", options: WEEKDAYS }],
    fields: [doctor, { name: "weekday", label: "Day", type: "select", required: true, options: WEEKDAYS },
      { name: "start_time", label: "Starts", type: "time", required: true }, { name: "end_time", label: "Ends", type: "time", required: true },
      { name: "slot_minutes", label: "Minutes per appointment (5 to 240)", type: "number", required: true }],
    line: (s) => <><b>{s.doctor_name}</b><br />{WEEKDAYS[s.weekday][1]} {s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)}, {s.slot_minutes} min</>,
  },
  {
    title: "Departments", one: "department", path: "/staff/departments/", canEdit: true, canDelete: true,
    fields: [{ name: "name", label: "Name", required: true }, { name: "description", label: "Description", type: "area" }],
    line: (d) => <><b>{d.name}</b><br />{d.description}</>,
  },
  {
    title: "Health packages", one: "package", path: "/staff/packages/", canEdit: true,
    filters: [yesNo("is_active", "Shown", "Shown", "Hidden")],
    fields: [{ name: "name", label: "Name", required: true }, { name: "price", label: "Price (NPR)", type: "number", required: true },
      { name: "description", label: "Description", type: "area" }, { name: "tests", label: "Tests, one per line", type: "area", required: true },
      { name: "is_active", label: "Show on the website", type: "checkbox", initial: true }],
    line: (p) => <><b>{p.name}</b><br />NPR {Number(p.price).toLocaleString()} · {p.is_active ? "Shown" : "Hidden"}</>,
  },
  {
    title: "Bills", one: "bill", path: "/staff/bills/", canEdit: true, canDelete: true,
    filters: [yesNo("is_paid", "Payment", "Paid", "Unpaid")],
    fields: [{ ...patient, nullable: true }, { name: "patient_name", label: "Patient name", required: true },
      { name: "phone", label: "Phone", required: true }, { name: "description", label: "Description", required: true },
      { name: "amount", label: "Amount (NPR)", type: "number", required: true }, { name: "is_paid", label: "Paid", type: "checkbox" }],
    line: (b) => <><b>{b.patient_name}</b> ({b.number})<br />{b.description} · NPR {Number(b.amount).toLocaleString()} · {b.is_paid ? "Paid" : "Unpaid"}</>,
  },
  {
    title: "Lab reports", one: "lab report", path: "/staff/lab-reports/", createPath: "/records/lab-reports/", canDelete: true,
    fields: [{ ...patient, required: true }, { name: "title", label: "Title", required: true },
      { name: "file", label: "File (PDF or image)", type: "file", required: true }],
    line: (r) => <><b>{r.title}</b><br />{r.patient_name}, {when(r.created_at)}</>,
    extra: (r) => <button className="underline" onClick={() => act(saveFile(`/records/lab-reports/${r.id}/download/`, r.title))}>Download</button>,
  },
  {
    title: "News", one: "news item", path: "/staff/posts/", canEdit: true, canDelete: true,
    filters: [{ name: "kind", label: "Type", options: KINDS }, yesNo("is_published", "Status", "Published", "Draft")],
    fields: [{ name: "kind", label: "Type", type: "select", required: true, options: KINDS }, { name: "title", label: "Title", required: true },
      { name: "summary", label: "Summary", type: "area", required: true }, { name: "body", label: "Full text", type: "area", required: true },
      { name: "is_published", label: "Published", type: "checkbox", initial: true }],
    line: (p) => <><b>{p.title}</b><br />{p.kind} · {p.is_published ? "Published" : "Draft"}</>,
  },
  {
    title: "Jobs", one: "job", path: "/staff/jobs/", canEdit: true, canDelete: true,
    filters: [yesNo("is_open", "Status", "Open", "Closed")],
    fields: [{ name: "title", label: "Title", required: true }, { name: "department", label: "Department", required: true },
      { name: "description", label: "Description", type: "area", required: true }, { name: "deadline", label: "Apply by", type: "date", required: true },
      { name: "is_open", label: "Open for applications", type: "checkbox", initial: true }],
    line: (j) => <><b>{j.title}</b><br />{j.department} · apply by {j.deadline} · {j.is_open ? "Open" : "Closed"}</>,
  },
  {
    title: "Job applications", path: "/staff/applications/", canDelete: true,
    line: (a) => <><b>{a.name}</b> for {a.job_title}<br />{a.phone}, {a.email}, {when(a.created_at)}</>,
    extra: (a) => <button className="underline" onClick={() => act(saveFile(`/staff/applications/${a.id}/resume/`, `resume-${a.name}`))}>Resume</button>,
  },
  {
    title: "Service requests", path: "/staff/service-requests/",
    filters: [yesNo("is_handled", "Status", "Handled", "Open")],
    line: (r) => <><b>{r.service_name}</b>: {r.name} ({r.phone})<br />{[r.email, r.country].filter(Boolean).join(", ")}<br />{r.message}</>,
    extra: (r, reload) => (r.is_handled ? <span>Handled</span> : <button className="underline" onClick={() => act(api.patch(`/staff/service-requests/${r.id}/`, { is_handled: true }, auth), reload)}>Mark handled</button>),
  },
];
