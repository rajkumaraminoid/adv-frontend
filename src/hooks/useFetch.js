import { useCallback, useEffect, useRef, useState } from "react";

/** Runs an async loader whenever deps change. Ignores stale responses. */
export default function useFetch(loader, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: "" });
  const latest = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const run = useCallback(async () => {
    const id = ++latest.current;
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await loaderRef.current();
      if (id === latest.current) setState({ data, loading: false, error: "" });
    } catch (e) {
      if (id === latest.current) setState((s) => ({ ...s, loading: false, error: e.message || "Something went wrong" }));
    }
  }, []);

  useEffect(() => { if (enabled) run(); }, [enabled, run, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === "function" ? updater(s.data) : updater })), []);
  return { ...state, reload: run, setData };
}
