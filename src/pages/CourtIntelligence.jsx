import { useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SearchInput from "../components/common/SearchInput";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { intelligenceApi } from "../services/intelligence";

export default function CourtIntelligence() {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("cases");
  const q = useDebounce(query);
  const stats = useFetch(() => intelligenceApi.courtStats(), []);
  const judges = useFetch(() => intelligenceApi.judges({ q, sort: sortKey }), [q, sortKey]);
  const max = Math.max(1, ...(stats.data || []).map((s) => s.avgDays));

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / COURT INTELLIGENCE" title="Court intelligence" subtitle="Benches and disposal time recorded for your courts." />
      <ErrorBanner message={stats.error || judges.error} onRetry={() => { stats.reload(); judges.reload(); }} />
      <div className="intel-grid">
        <section className="card pad">
          <h2>Average disposal time (days)</h2>
          {!stats.data ? <Loader /> : (
            <ul className="bars">
              {stats.data.map((s) => <li key={s.id}><span>{s.court}</span><div><i style={{ width: `${(s.avgDays / max) * 100}%` }} /></div><b>{s.avgDays}</b></li>)}
            </ul>
          )}
        </section>
        <section className="card">
          <div className="card-head"><div><h2>Judge and bench profiles</h2><p>Your case counts come from the case register</p></div></div>
          <div className="toolbar">
            <SearchInput value={query} onChange={setQuery} placeholder="Search judge or court" />
            <div className="chips">
              {[["cases", "Most cases"], ["adjournment", "Adjournments"], ["disposal", "Disposal days"]].map(([k, l]) => (
                <button key={k} className={`chip ${sortKey === k ? "active" : ""}`} onClick={() => setSortKey(k)}>{l}</button>
              ))}
            </div>
          </div>
          {!judges.data ? <Loader /> : (
            <div className="table-scroll">
              <table className="table compact">
                <thead><tr><th>JUDGE / BENCH</th><th>COURT</th><th>YOUR CASES</th><th>AVG ADJOURNMENTS</th><th>DISPOSAL (DAYS)</th></tr></thead>
                <tbody>{judges.data.map((j) => <tr key={j.id} className="no-hover"><td>{j.name}</td><td>{j.court}</td><td>{j.cases}</td><td>{j.adjournment}</td><td>{j.disposal}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
