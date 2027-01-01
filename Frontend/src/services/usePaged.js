import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

// One page of a list, with search and filters applied by the server.
export function usePaged(path, { auth = false } = {}) {
  const [query, setQuery] = useState({ page: 1 });
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const params = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== ""));
  const url = `${path}?${params}`;

  const load = useCallback(
    (isCurrent = () => true) => api.get(url, { auth })
      .then((d) => { if (isCurrent()) { setData(d); setError(""); } })
      .catch((e) => {
        if (!isCurrent()) return;
        // The last item of the last page was removed.
        if (e.status === 404 && query.page > 1) setQuery((q) => ({ ...q, page: q.page - 1 }));
        else setError(e.message);
      }),
    [url, auth, query.page]
  );

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => load(() => current), 250); // wait for typing to stop
    return () => { current = false; clearTimeout(timer); };
  }, [load]);

  const change = (name, value) => setQuery((q) => ({ ...q, [name]: value, page: name === "page" ? value : 1 }));
  return { items: data?.results, count: data?.count ?? 0, page: query.page, query, change, error, reload: () => load() };
}
