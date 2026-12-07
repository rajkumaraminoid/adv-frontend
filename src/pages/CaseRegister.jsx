import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Upload, Plus, Download } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import SearchInput from "../components/common/SearchInput";
import FilterSelect from "../components/common/FilterSelect";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import CaseTable from "../components/cases/CaseTable";
import CaseFormModal from "../components/cases/CaseFormModal";
import ImportCsvModal from "../components/cases/ImportCsvModal";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { casesApi } from "../services/cases";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { toCsv, downloadText } from "../utils/csv";

const PAGE_SIZE = 10;

export default function CaseRegister() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [court, setCourt] = useState("all");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [courts, setCourts] = useState([]);
  const q = useDebounce(query);
  const courtsReq = useFetch(() => casesApi.courts(), []);
  if (courtsReq.data && courts !== courtsReq.data && !courts.length) setCourts(courtsReq.data);

  const status = params.get("status") || "all";
  const hearing = params.get("hearing") || "all";
  const clientId = params.get("clientId") || "";
  const setParam = (key) => (value) => {
    const next = new URLSearchParams(params);
    value === "all" ? next.delete(key) : next.set(key, value);
    setParams(next); setPage(1);
  };
  const filters = { q, court, status, hearing, sort, client_id: clientId };
  const { data, loading, error, reload } = useFetch(() => casesApi.list({ ...filters, page, page_size: PAGE_SIZE }), [q, court, status, hearing, sort, clientId, page]);

  const clear = () => { setQuery(""); setCourt("all"); setParams({}); setPage(1); };
  const filtersOn = query || court !== "all" || status !== "all" || hearing !== "all" || clientId;

  const exportCsv = async () => {
    try {
      const all = await casesApi.list({ ...filters, page: 1, page_size: 1000 });
      downloadText("case-register.csv", toCsv([["Case no", "Parties", "Court", "Office ref", "Next hearing", "Status"], ...all.items.map((c) => [c.caseNo, c.parties, c.court, c.ref, c.nextHearing || "", c.status])]));
    } catch (e) { toast(e.message); }
  };

  return (
    <>
      <PageHeader
        eyebrow="LEX & MARX / CASE REGISTER"
        title="Case register"
        subtitle={data ? `${data.total} matters match the current view.` : "Loading matters..."}
        actions={<>
          <Button icon={Download} onClick={exportCsv}>Export CSV</Button>
          {can("cases.write") && <Button icon={Upload} onClick={() => setImportOpen(true)}>Import CSV</Button>}
          {can("cases.write") && <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>Add case</Button>}
        </>}
      />
      <section className="card">
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search case no., party, CNR, court" />
          <FilterSelect label="Court" value={court} onChange={(v) => { setCourt(v); setPage(1); }} options={[{ value: "all", label: "All courts" }, ...courts.map((c) => ({ value: c, label: c }))]} />
          <FilterSelect label="Status" value={status} onChange={setParam("status")} options={[{ value: "all", label: "All" }, { value: "active", label: "Active" }, "Not verified", "Pending", "Disposed"]} />
          <FilterSelect label="Hearing" value={hearing} onChange={setParam("hearing")} options={[{ value: "all", label: "All" }, { value: "upcoming", label: "Upcoming" }, { value: "review", label: "Needs date review" }, { value: "none", label: "No date" }]} />
          <FilterSelect label="Sort" value={sort} onChange={(v) => { setSort(v); setPage(1); }} options={[{ value: "recent", label: "Recently updated" }, { value: "hearing", label: "Next hearing" }, { value: "caseNo", label: "Case number" }]} />
          {filtersOn && <Button variant="ghost" onClick={clear}>Clear</Button>}
        </div>
        <div className="pad-x"><ErrorBanner message={error} onRetry={reload} /></div>
        {!data ? (loading && <Loader />) : (
          <div className={loading ? "is-loading" : ""}>
            <CaseTable cases={data.items} onRowClick={(c) => navigate(`/cases/${c.id}`)} />
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onChange={setPage} />
          </div>
        )}
      </section>
      <CaseFormModal open={addOpen} onClose={() => setAddOpen(false)} onSaved={reload} />
      <ImportCsvModal open={importOpen} onClose={() => setImportOpen(false)} onSaved={reload} />
    </>
  );
}
