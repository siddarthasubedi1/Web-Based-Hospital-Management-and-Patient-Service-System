import { useEffect, useState } from "react";
import { api } from "./api";

// Public list from the API, with a ready-made loading, empty or error message.
export function useList(path, empty = "Nothing to show yet.") {
  const [state, setState] = useState({ items: [], status: "Loading…" });
  useEffect(() => {
    api.get(path)
      .then((items) => setState({ items, status: items.length ? "" : empty }))
      .catch((e) => setState({ items: [], status: e.message }));
  }, [path, empty]);
  return state;
}
