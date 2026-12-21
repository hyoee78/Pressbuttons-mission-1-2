import { useState, useEffect } from "react";
import { trips } from "../lib/trips";
export function useTrips(id) {
  const [state, set] = useState({ loading: true });
  const [version, reload] = useState(0);
  useEffect(() => {
    let active = true;
    set({ loading: true });
    trips(id ? "get" : "list", id)
      .then((data) => active && set({ data }))
      .catch((error) => active && set({ error }));
    return () => {
      active = false;
    };
  }, [id, version]);
  return { ...state, retry: () => reload((v) => v + 1) };
}
