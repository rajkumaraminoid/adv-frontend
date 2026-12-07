import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { casesApi } from "../services/cases";
import { useAuth } from "./AuthContext";

const CountsContext = createContext({ casesTotal: 0, refreshCounts: () => {} });
export const useCounts = () => useContext(CountsContext);

/** Keeps the Case register badge in the sidebar in step with the database. */
export function CountsProvider({ children }) {
  const { user } = useAuth();
  const [casesTotal, setTotal] = useState(0);
  const refreshCounts = useCallback(() => {
    casesApi.list({ page_size: 1 }).then((r) => setTotal(r.total)).catch(() => {});
  }, []);
  useEffect(() => { if (user && user.role !== "Client") refreshCounts(); }, [user, refreshCounts]);
  return <CountsContext.Provider value={{ casesTotal, refreshCounts }}>{children}</CountsContext.Provider>;
}
