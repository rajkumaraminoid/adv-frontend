import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import SearchInput from "../components/common/SearchInput";
import Pagination from "../components/common/Pagination";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { casesApi } from "../services/cases";
import { formatDate } from "../utils/date";

export default function PortalCases() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const q = useDebounce(query);
  const { data, loading, error, reload } = useFetch(
    () => casesApi.list({ q, status, page, page_size: 10 }),
    [q, status, page]
  );

  return (
    <>
      <PageHeader
        eyebrow="CLIENT PORTAL / MY CASES"
        title="My cases"
        subtitle="Read-only view of your matters, hearing dates, notices and documents."
      />
      <section className="card">
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search case no, parties, court or CNR" />
          <label className="select-wrap">
            <span>Status</span>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="all">All</option>
              <option value="Pending">Pending</option>
              <option value="Not verified">Not verified</option>
              <option value="Disposed">Disposed</option>
            </select>
          </label>
        </div>
        <div className="pad-x"><ErrorBanner message={error} onRetry={reload} /></div>
        {!data ? (loading && <Loader />) : !data.items.length ? (
          <EmptyState icon={Briefcase} title="No cases found" text="Cases linked to your account will appear here." />
        ) : (
          <div className={`table-scroll ${loading ? "is-loading" : ""}`}>
            <table className="table compact">
              <thead>
                <tr><th>CASE</th><th>COURT</th><th>NEXT HEARING</th><th>STAGE</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c.id} onClick={() => navigate(`/portal/cases/${c.id}`)} style={{ cursor: "pointer" }}>
                    <td><div className="case-no">{c.caseNo}</div><div className="tiny">{c.parties}</div></td>
                    <td>{c.court}</td>
                    <td>{c.nextHearing ? formatDate(c.nextHearing) : "Not recorded"}</td>
                    <td>{c.stage || "-"}</td>
                    <td><StatusBadge>{c.status}</StatusBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={page} pageSize={10} total={data.total} onChange={setPage} />}
      </section>
    </>
  );
}
