import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api";

export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = useCallback(
    () => api.get(path, { auth: true }).then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message)),
    [path]
  );
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

export const when = (v) => new Date(v).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kathmandu" });

export const act = (promise, done) => promise.then(done).catch((e) => window.alert(e.message));

export function List({ title, path, empty = "Nothing here yet.", children }) {
  const { data, error, reload } = useApi(path);
  return (
    <section className="card-ui p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      {error && <p className="mt-3 text-red-600">{error}</p>}
      {!data && !error && <p className="mt-3 text-muted">Loading…</p>}
      {data?.length === 0 && <p className="mt-3 text-muted">{empty}</p>}
      <ul className="mt-3 divide-y divide-border">
        {data?.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">{children(item, reload)}</li>)}
      </ul>
    </section>
  );
}

export function Shell({ title, children }) {
  return (
    <div className="container-page grid gap-6 py-10">
      <h1 className="font-display text-3xl">{title}</h1>
      {children}
    </div>
  );
}
