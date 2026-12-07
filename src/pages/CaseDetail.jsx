import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, CalendarPlus, CheckCheck, Trash2, RefreshCw } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import CaseFormModal from "../components/cases/CaseFormModal";
import AddHearingModal from "../components/hearings/AddHearingModal";
import DocumentPanel from "../components/documents/DocumentPanel";
import Modal from "../components/common/Modal";
import { caseMeta } from "../components/cases/CaseTable";
import useFetch from "../hooks/useFetch";
import { casesApi } from "../services/cases";
import { hearingsApi } from "../services/hearings";
import { noticesApi } from "../services/notices";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useCounts } from "../context/CountsContext";
import { formatDate } from "../utils/date";
import NotFound from "./NotFound";

const TABS = ["Overview", "Timeline", "Parties", "Orders", "Documents", "Notes"];
const PARTY_TYPES = ["Petitioner", "Respondent", "Plaintiff", "Defendant", "Appellant", "Witness", "Other"];

export default function CaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, can } = useAuth();
  const toast = useToast();
  const { refreshCounts } = useCounts();
  const [tab, setTab] = useState("Overview");
  const [editOpen, setEditOpen] = useState(false);
  const [hearingOpen, setHearingOpen] = useState(false);
  const [inspectJson, setInspectJson] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [draft, setDraft] = useState("");
  const [party, setParty] = useState({ name: "", partyType: "Petitioner", phone: "" });
  const [actionError, setActionError] = useState("");

  const kase = useFetch(() => casesApi.get(id), [id]);
  const history = useFetch(() => casesApi.history(id), [id], { enabled: tab === "Timeline" || tab === "Notes" });
  const hearings = useFetch(() => hearingsApi.list({ case_id: id, page_size: 100 }), [id], { enabled: tab === "Timeline" });
  const parties = useFetch(() => casesApi.parties(id), [id], { enabled: tab === "Parties" });
  const orders = useFetch(() => noticesApi.list({ case_id: id, page_size: 50 }), [id], { enabled: tab === "Orders" });

  const run = async (fn, okMsg) => {
    setActionError("");
    try { await fn(); if (okMsg) toast(okMsg); return true; } catch (e) { setActionError(e.message); return false; }
  };
  const refresh = () => { kase.reload(); history.reload(); hearings.reload(); };

  if (kase.error && !kase.data) return kase.error.toLowerCase().includes("not found") ? <NotFound /> : <ErrorBanner message={kase.error} onRetry={kase.reload} />;
  if (!kase.data) return <Loader />;
  const c = kase.data;

  const addNote = async () => {
    if (!draft.trim()) return;
    if (await run(() => casesApi.addNote(id, draft.trim()), "Note added")) { setDraft(""); history.reload(); }
  };
  const addParty = async (e) => {
    e.preventDefault();
    if (!party.name.trim()) return;
    if (await run(() => casesApi.addParty(id, party), "Party added")) { setParty({ name: "", partyType: "Petitioner", phone: "" }); parties.reload(); }
  };
  const remove = async () => {
    if (!window.confirm(`Delete case ${c.caseNo}? This also removes its hearings and documents.`)) return;
    if (await run(() => casesApi.remove(id), "Case deleted")) { refreshCounts(); navigate("/cases"); }
  };

  const refreshFromEcourts = async () => {
    setRefreshing(true);
    try {
      const res = await casesApi.refresh(id);
      toast(res.message);
      if (!res.ok || res.status !== "PENDING") { setRefreshing(false); return; }
      for (let i = 0; i < 30; i++) {
        await new Promise((r) => setTimeout(r, 30000));
        const st = await casesApi.refreshStatus(id);
        if (st.status === "COMPLETED") { toast("Completed"); refresh(); break; }
        if (st.status === "FAILED" || !st.ok) { toast(st.message); break; }
      }
    } catch (e) {
      toast(e.message);
    } finally {
      setRefreshing(false);
    }
  };

  const inspectRaw = async () => {
    try {
      const data = await casesApi.inspectEcourts(id);
      setInspectJson(JSON.stringify(data, null, 2));
    } catch (e) {
      toast(e.message);
    }
  };

  return (
    <>
      <Link to="/cases" className="back-link"><ArrowLeft size={15} /> Back to case register</Link>
      <PageHeader
        eyebrow={caseMeta(c).toUpperCase()}
        title={c.caseNo}
        subtitle={c.parties}
        actions={<>
          {can("cases.write") && <Button icon={Pencil} onClick={() => setEditOpen(true)}>Edit</Button>}
          {can("cases.write") && c.cnr && <Button icon={RefreshCw} disabled={refreshing} onClick={refreshFromEcourts}>{refreshing ? "Refreshing..." : "Refresh now"}</Button>}
          {user?.role === "Admin" && c.cnr && <Button onClick={inspectRaw}>Inspect</Button>}
          {can("hearings.write") && <Button icon={CalendarPlus} onClick={() => setHearingOpen(true)}>Set next date</Button>}
          {can("cases.write") && c.status !== "Disposed" && <Button variant="primary" icon={CheckCheck} onClick={async () => { if (await run(() => casesApi.update(id, { status: "Disposed" }), "Marked as disposed")) refresh(); }}>Mark disposed</Button>}
          {can("cases.delete") && <Button icon={Trash2} onClick={remove}>Delete</Button>}
        </>}
      />
      <ErrorBanner message={actionError} />
      <div className="tabs">
        {TABS.map((t) => <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <section className="card pad">
        {tab === "Overview" && (
          <dl className="facts">
            <div><dt>Court</dt><dd>{c.court}</dd></div>
            <div><dt>Status</dt><dd><StatusBadge>{c.status}</StatusBadge></dd></div>
            <div><dt>Next hearing</dt><dd>{c.nextHearing ? formatDate(c.nextHearing) : "Not recorded"}</dd></div>
            <div><dt>Stage</dt><dd>{c.stage || "Not recorded"}</dd></div>
            <div><dt>Judge</dt><dd>{c.judge || "Not recorded"}</dd></div>
            <div><dt>Client</dt><dd>{c.client || "Not linked"}</dd></div>
            <div><dt>Our side</dt><dd>{c.role || "Not set"}</dd></div>
            <div><dt>CNR</dt><dd>{c.cnr || "Not recorded"}</dd></div>
            <div><dt>Advocate</dt><dd>{c.advocate || "Unassigned"}</dd></div>
            <div><dt>Last checked</dt><dd>{c.checkDate ? formatDate(c.checkDate) : "Not checked"} · {c.checkResult}</dd></div>
          </dl>
        )}
        {tab === "Timeline" && (
          <>
            <h3>Hearings</h3>
            {hearings.loading && !hearings.data ? <Loader /> : !hearings.data?.items.length ? <p className="muted">No hearings recorded.</p> : (
              <ul className="timeline">
                {hearings.data.items.map((h) => (
                  <li key={h.id}><b>{formatDate(h.hearingDate)}</b><span>{h.hearingType}{h.purpose ? ` · ${h.purpose}` : ""}</span>
                    <p>
                      <select className="inline-select" value={h.status} disabled={!can("hearings.write")}
                        onChange={async (e) => { if (await run(() => hearingsApi.update(h.id, { status: e.target.value }), "Hearing updated")) refresh(); }}>
                        {["Scheduled", "Completed", "Adjourned", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </p></li>
                ))}
              </ul>
            )}
            <h3 style={{ marginTop: 24 }}>History</h3>
            {history.loading && !history.data ? <Loader /> : (
              <ul className="timeline">{history.data?.map((e) => <li key={e.id}><b>{e.action}</b><span>{e.userName} · {formatDate(e.createdAt.slice(0, 10))}</span><p>{e.detail}</p></li>)}</ul>
            )}
          </>
        )}
        {tab === "Parties" && (
          <>
            {can("cases.write") && (
              <form className="doc-upload" onSubmit={addParty}>
                <label className="select-wrap"><span>Role</span><select value={party.partyType} onChange={(e) => setParty({ ...party, partyType: e.target.value })}>{PARTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
                <label className="search"><input value={party.name} onChange={(e) => setParty({ ...party, name: e.target.value })} placeholder="Party name" /></label>
                <label className="search"><input value={party.phone} onChange={(e) => setParty({ ...party, phone: e.target.value })} placeholder="Phone (optional)" /></label>
                <Button variant="primary" type="submit">Add party</Button>
              </form>
            )}
            {parties.loading && !parties.data ? <Loader /> : !parties.data?.length ? <EmptyState title="No parties recorded" text="Add the petitioner and respondent details." /> : (
              <ul className="doc-list">{parties.data.map((p) => (
                <li key={p.id}><div className="grow"><strong>{p.name}</strong><span className="tiny">{p.partyType}{p.phone ? ` · ${p.phone}` : ""}</span></div>
                  {can("cases.write") && <button className="icon-btn" onClick={async () => { if (await run(() => casesApi.removeParty(id, p.id), "Party removed")) parties.reload(); }}><Trash2 size={16} /></button>}</li>
              ))}</ul>
            )}
          </>
        )}
        {tab === "Orders" && (
          orders.loading && !orders.data ? <Loader /> : !orders.data?.items.length ? <EmptyState title="No orders or notices" text="Notices and orders linked to this case will appear here." /> : (
            <ul className="timeline">{orders.data.items.map((n) => <li key={n.id}><b>{n.title}</b><span>{n.noticeType} · {formatDate(n.noticeDate)}</span><p>{n.summary}</p></li>)}</ul>
          )
        )}
        {tab === "Documents" && <DocumentPanel caseId={Number(id)} />}
        {tab === "Notes" && (
          <>
            {can("cases.write") && (
              <div className="note-form">
                <textarea rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a private note for this case" />
                <Button variant="primary" onClick={addNote}>Add note</Button>
              </div>
            )}
            <ul className="timeline">{history.data?.filter((e) => e.action === "Note").map((n) => <li key={n.id}><span>{n.userName} · {formatDate(n.createdAt.slice(0, 10))}</span><p>{n.detail}</p></li>)}</ul>
          </>
        )}
      </section>
      <CaseFormModal open={editOpen} onClose={() => setEditOpen(false)} caseData={c} onSaved={refresh} />
      <AddHearingModal open={hearingOpen} onClose={() => setHearingOpen(false)} defaultCaseId={c.id} defaultDate={c.nextHearing || ""} onSaved={refresh} />
      <Modal open={!!inspectJson} onClose={() => setInspectJson(null)} wide title="eCourts raw response">
        <pre style={{ maxHeight: "65vh", overflow: "auto", fontSize: 12 }}>{inspectJson}</pre>
      </Modal>
    </>
  );
}
