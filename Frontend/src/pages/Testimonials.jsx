import { useState } from "react";
import PageHero from "../components/PageHero";
import TestimonialCard from "../components/TestimonialCard";
import { api } from "../services/api";
import { usePaged } from "../services/usePaged";
import Pager from "../components/Pager";

export default function Testimonials() {
  const { items, count, page, change, error } = usePaged("/content/testimonials/");
  const status = error || (!items ? "Loading…" : !items.length ? "No testimonials yet. Be the first to share one." : "");
  const [state, setState] = useState({ busy: false, message: "" });

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setState({ busy: true, message: "" });
    try {
      await api.post("/content/testimonials/", Object.fromEntries(new FormData(form)));
      form.reset();
      setState({ busy: false, message: "Thank you. It will appear here after our team approves it." });
    } catch (err) {
      setState({ busy: false, message: err.message });
    }
  };

  return (
    <>
      <PageHero eyebrow="Patient voices" title="Testimonials">What patients and families say about their care.</PageHero>
      {status && <p className="container-page py-6 text-muted">{status}</p>}
      <section className="container-page grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {items?.map((t) => <TestimonialCard key={t.id} {...t} />)}
      </section>
      <div className="container-page pb-10"><Pager page={page} count={count} onPage={(n) => change("page", n)} /></div>
      <form onSubmit={submit} className="card-ui container-page mb-16 grid max-w-xl gap-4 p-7">
        <h2 className="font-display text-3xl">Share your experience</h2>
        <input name="name" required maxLength={100} aria-label="Your name" placeholder="Your name" className="input-ui" />
        <select name="rating" required defaultValue="" aria-label="Rating" className="input-ui">
          <option value="" disabled>Rating</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
        </select>
        <textarea name="message" required maxLength={600} aria-label="Your experience" placeholder="Your experience" className="input-ui min-h-32" />
        <p className="text-sm text-muted">Your name and message are shown publicly, so leave out private medical details.</p>
        <button disabled={state.busy} className="btn-primary disabled:opacity-60">{state.busy ? "Sending…" : "Send testimonial"}</button>
        {state.message && <p role="status">{state.message}</p>}
      </form>
    </>
  );
}
