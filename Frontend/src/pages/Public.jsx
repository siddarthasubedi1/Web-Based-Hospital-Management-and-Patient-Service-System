import { useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { api } from "../services/api";
import { useList } from "../services/useList";
import { usePaged } from "../services/usePaged";
import Pager from "../components/Pager";

function Grid({ title, eyebrow, intro, status, children }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title}>{intro}</PageHero>
      {status && <p className="container-page py-6 text-muted">{status}</p>}
      <section className="container-page grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">{children}</section>
    </>
  );
}

const Card = ({ title, children }) => (
  <article className="card-ui lift reveal flex flex-col gap-3 p-6">
    <h2 className="font-display text-xl">{title}</h2>
    {children}
  </article>
);

function SendForm({ path, fields, hidden = {}, done = "Sent. We will contact you soon.", multipart }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    Object.entries(hidden).forEach(([k, v]) => data.set(k, v));
    setBusy(true);
    try {
      await api.post(path, multipart ? data : Object.fromEntries(data));
      setMessage(done);
      form.reset();
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="grid gap-3">
      {fields.map(([name, label, type = "text"]) =>
        type === "area" ? <textarea key={name} name={name} required aria-label={label} placeholder={label} className="input-ui" />
          : <input key={name} name={name} type={type} required aria-label={label} placeholder={label} accept={type === "file" ? ".pdf,.jpg,.png" : undefined} className="input-ui" />
      )}
      <button disabled={busy} className="btn-primary">{busy ? "Sending…" : "Send"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

const PERSON = [["name", "Full name"], ["phone", "Phone", "tel"]];

export function Departments() {
  const { items, status } = useList("/doctors/specializations/");
  return (
    <Grid eyebrow="Centres of care" title="Departments" status={status} intro="Specialist teams for every stage of your care.">
      {items.map((d) => <Card key={d.id} title={d.name}><p className="text-muted">{d.description}</p><Link className="mt-auto font-semibold text-primary" to={`/doctors?department=${encodeURIComponent(d.name)}`}>Meet the doctors →</Link></Card>)}
    </Grid>
  );
}

export function Packages() {
  const { items, status } = useList("/website/packages/");
  const [chosen, setChosen] = useState(null);
  return (
    <Grid eyebrow="Preventive care" title="Health packages" status={status} intro="Planned check-ups with a consultant review.">
      {items.map((p) => (
        <Card key={p.id} title={p.name}>
          <b className="text-2xl">NPR {Number(p.price).toLocaleString()}</b>
          <ul className="text-sm text-muted">{p.tests.map((t) => <li key={t}>✓ {t}</li>)}</ul>
          {chosen === p.id ? <SendForm path="/website/package-bookings/" hidden={{ package: p.id }} fields={[...PERSON, ["email", "Email", "email"], ["preferred_date", "Preferred date", "date"]]} />
            : <button className="btn-primary mt-auto" onClick={() => setChosen(p.id)}>Book package</button>}
        </Card>
      ))}
    </Grid>
  );
}

export function Services() {
  const { items, status } = useList("/content/services/");
  const [chosen, setChosen] = useState(null);
  return (
    <Grid eyebrow="How we help" title="Services" status={status} intro="In a life-threatening emergency, call us instead of using a form.">
      {items.map((s) => (
        <Card key={s.id} title={s.name}>
          <p className="text-muted">{s.summary}</p>
          {chosen === s.id ? <SendForm path="/content/service-requests/" hidden={{ service: s.id }} fields={[...PERSON, ["message", "How can we help?", "area"]]} />
            : <button className="btn-primary mt-auto" onClick={() => setChosen(s.id)}>Request</button>}
        </Card>
      ))}
    </Grid>
  );
}

export function News() {
  const { items, count, page, query, change, error } = usePaged("/content/posts/");
  const status = error || (!items ? "Loading…" : !items.length ? (query.search || query.kind ? "No matches." : "Nothing to show yet.") : "");
  return (
    <>
      <Grid eyebrow="Updates" title="News and notices" status={status} intro="Announcements, offers and health advice.">
        <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-3">
          <input type="search" className="input-ui w-full sm:w-72" aria-label="Search news" placeholder="Search news" value={query.search ?? ""} onChange={(e) => change("search", e.target.value)} />
          <select className="input-ui w-auto" aria-label="Type" value={query.kind ?? ""} onChange={(e) => change("kind", e.target.value)}>
            <option value="">All types</option><option value="news">News</option><option value="notice">Notice</option><option value="offer">Offer</option><option value="health">Health tip</option>
          </select>
        </div>
        {items?.map((p) => <Card key={p.id} title={p.title}><span className="text-xs uppercase text-primary">{p.kind}</span><p className="text-muted">{p.summary}</p><details><summary className="cursor-pointer font-semibold">Read more</summary><p className="mt-2 whitespace-pre-line">{p.body}</p></details></Card>)}
      </Grid>
      <div className="container-page pb-10"><Pager page={page} count={count} onPage={(n) => change("page", n)} /></div>
    </>
  );
}

export function Careers() {
  const { items, status } = useList("/content/jobs/");
  return (
    <Grid eyebrow="Join us" title="Careers" status={status} intro="Open positions at the hospital.">
      {items.map((j) => (
        <Card key={j.id} title={j.title}>
          <p className="text-sm text-primary">{j.department} · apply by {j.deadline}</p>
          <p className="whitespace-pre-line text-muted">{j.description}</p>
          <details><summary className="cursor-pointer font-semibold">Apply</summary><SendForm multipart path="/content/applications/" hidden={{ job: j.id }} done="Application received." fields={[...PERSON, ["email", "Email", "email"], ["resume", "Resume (PDF)", "file"]]} /></details>
        </Card>
      ))}
    </Grid>
  );
}
