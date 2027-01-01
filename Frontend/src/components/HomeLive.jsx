import { Link } from "react-router-dom";
import { useList } from "../services/useList";
import TestimonialCard from "./TestimonialCard";

function Section({ title, to, more, status, children }) {
  return (
    <section className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl">{title}</h2>
        <Link className="font-semibold text-primary" to={to}>{more}</Link>
      </div>
      {status ? <p className="mt-5 text-muted">{status}</p> : <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>}
    </section>
  );
}

export default function HomeLive({ departments }) {
  const doctors = useList("/doctors/doctors/", "No doctors listed yet.");
  const news = useList("/content/posts/", "No news yet.");
  const stories = useList("/content/testimonials/", "No testimonials yet.");

  return (
    <>
      <Section title="Departments" to="/departments" more="All departments" status={!departments.length && "No departments to show."}>
        {departments.slice(0, 6).map((d) => (
          <Link key={d.id} to={`/doctors?department=${encodeURIComponent(d.name)}`} className="card-ui lift p-6">
            <h3 className="font-display text-xl">{d.name}</h3>
            <p className="mt-2 text-sm text-muted">{d.description}</p>
          </Link>
        ))}
      </Section>
      <Section title="Our doctors" to="/doctors" more="Find a doctor" status={doctors.status}>
        {doctors.items.slice(0, 3).map((d) => (
          <article key={d.id} className="card-ui p-6">
            <h3 className="font-display text-xl">{d.name}</h3>
            <p className="mt-1 text-sm text-primary">{d.title || d.specialization}</p>
            <p className="mt-2 text-sm text-muted">{d.qualification}</p>
          </article>
        ))}
      </Section>
      <Section title="News and notices" to="/news" more="All news" status={news.status}>
        {news.items.slice(0, 3).map((p) => (
          <article key={p.id} className="card-ui p-6">
            <h3 className="font-display text-xl">{p.title}</h3>
            <p className="mt-2 text-sm text-muted">{p.summary}</p>
          </article>
        ))}
      </Section>
      <Section title="Testimonials" to="/testimonials" more="Read more or share yours" status={stories.status}>
        {stories.items.slice(0, 3).map((t) => <TestimonialCard key={t.id} {...t} />)}
      </Section>
    </>
  );
}
