import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api";
import { usePaged } from "../../services/usePaged";
import Pager from "../../components/Pager";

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

export function List({ title, path, empty = "Nothing here yet.", search, filters = [], actions, children }) {
  const { items, count, page, query, change, error, reload } = usePaged(path, { auth: true });
  const filtered = Object.entries(query).some(([k, v]) => k !== "page" && v !== "");
  return (
    <section className="card-ui p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">{title}</h2>
        {actions?.(reload)}
      </div>
      {(search || filters.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-3">
          {search && <input type="search" className="input-ui w-full sm:w-64" aria-label={`Search ${title}`} placeholder="Search" value={query.search ?? ""} onChange={(e) => change("search", e.target.value)} />}
          {filters.map(({ name, label, options }) => (
            <select key={name} className="input-ui w-auto" aria-label={label} value={query[name] ?? ""} onChange={(e) => change(name, e.target.value)}>
              <option value="">{label}: all</option>
              {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          ))}
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-red-600">{error}</p>}
      {!items && !error && <p className="mt-3 text-muted">Loading…</p>}
      {items?.length === 0 && <p className="mt-3 text-muted">{filtered ? "No matches." : empty}</p>}
      <ul className="mt-3 divide-y divide-border">
        {items?.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">{children(item, reload)}</li>)}
      </ul>
      <Pager page={page} count={count} onPage={(p) => change("page", p)} />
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
