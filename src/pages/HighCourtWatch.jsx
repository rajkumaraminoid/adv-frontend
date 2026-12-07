import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pause, Play, Trash2, Plus, MessageSquarePlus } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import SearchInput from "../components/common/SearchInput";
import FilterSelect from "../components/common/FilterSelect";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import { watchApi } from "../services/watch";
import { casesApi } from "../services/cases";
import { intelligenceApi } from "../services/intelligence";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function HighCourtWatch() {
  const { can } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("watch");
  const [query, setQuery] = useState("");
  const [bench, setBench] = useState("all");
  const [pick, setPick] = useState("");
  const [noteFor, setNoteFor] = useState(null);
  const [note, setNote] = useState("");
  const [options, setOptions] = useState([]);
  const watch = useFetch(() => watchApi.list(), []);
  const causeList = useFetch(() => intelligenceApi.causeList(), [], { enabled: tab === "list" });

  useEffect(() => { casesApi.options().then(setOptions).catch(() => {}); }, []);

  const watchedIds = new Set((watch.data || []).map((w) => w.caseId));
  const candidates = options.filter((c) => c.court.includes("High Court") && !watchedIds.has(c.id));
  const act = async (fn, msg) => { try { await fn(); if (msg) toast(msg); watch.reload(); } catch (e) { toast(e.message); } };

  const benches = useMemo(() => [...new Set((causeList.data || []).map((r) => r.bench))].sort(), [causeList.data]);
  const rows = (causeList.data || []).filter((r) => (bench === "all" || r.bench === bench) && `${r.caseNo} ${r.parties}`.toLowerCase().includes(query.toLowerCase()));

  const saveNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    await act(() => watchApi.addUpdate(noteFor.id, note.trim()), "Update saved");
    setNote(""); setNoteFor(null);
  };

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / HIGH COURT WATCH" title="High Court watch" subtitle="Madras High Court listings for your matters." />
      <div className="tabs">
        <button className={tab === "watch" ? "active" : ""} onClick={() => setTab("watch")}>Watchlist ({watch.data?.length ?? 0})</button>
        <button className={tab === "list" ? "active" : ""} onClick={() => setTab("list")}>Cause list</button>
      </div>
      <ErrorBanner message={watch.error || causeList.error} onRetry={watch.reload} />
      <section className="card">
        {tab === "watch" ? (
          <>
            {can("watch.write") && (
              <div className="toolbar">
                <label className="select-wrap grow"><span>Watch a High Court case</span>
                  <select value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Choose a case</option>{candidates.map((c) => <option key={c.id} value={c.id}>{c.caseNo}: {c.parties}</option>)}</select>
                </label>
                <Button icon={Plus} variant="primary" disabled={!pick} onClick={async () => { await act(() => watchApi.add(Number(pick)), "Case added to watchlist"); setPick(""); }}>Watch</Button>
              </div>
            )}
            {watch.loading && !watch.data ? <Loader /> : !watch.data?.length ? <EmptyState icon={Eye} title="No cases on the watchlist" text="Pick a High Court case above to start tracking it." /> : (
              <ul className="row-list pad">
                {watch.data.map((w) => (
                  <li key={w.id}>
                    <Link to={`/cases/${w.caseId}`}><strong>{w.caseNo}</strong><span>{w.parties}</span><span className="tiny">{w.lastUpdate || "No updates yet"}</span></Link>
                    <div className="row-right">
                      <StatusBadge status={w.status === "Watching" ? "Connected" : "Not connected"}>{w.status}</StatusBadge>
                      {can("watch.write") && <>
                        <button className="icon-btn" title="Add update" onClick={() => { setNoteFor(w); setNote(""); }}><MessageSquarePlus size={16} /></button>
                        <button className="icon-btn" title={w.status === "Watching" ? "Pause" : "Resume"} onClick={() => act(() => watchApi.setStatus(w.id, w.status === "Watching" ? "Paused" : "Watching"))}>{w.status === "Watching" ? <Pause size={16} /> : <Play size={16} />}</button>
                        <button className="icon-btn" title="Remove" onClick={() => window.confirm("Remove from watchlist?") && act(() => watchApi.remove(w.id), "Removed from watchlist")}><Trash2 size={16} /></button>
                      </>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <>
            <div className="toolbar">
              <SearchInput value={query} onChange={setQuery} placeholder="Search case or party" />
              <FilterSelect label="Bench" value={bench} onChange={setBench} options={[{ value: "all", label: "All benches" }, ...benches]} />
            </div>
            {causeList.loading && !causeList.data ? <Loader /> : (
              <div className="table-scroll">
                <table className="table compact">
                  <thead><tr><th>ITEM</th><th>CASE</th><th>PARTIES</th><th>BENCH</th><th>PURPOSE</th></tr></thead>
                  <tbody>{rows.map((r) => <tr key={r.id} className="no-hover"><td>{r.item}</td><td>{r.caseNo}</td><td>{r.parties}</td><td>{r.bench}</td><td>{r.purpose}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>
      <Modal open={!!noteFor} onClose={() => setNoteFor(null)} title={`Update: ${noteFor?.caseNo || ""}`}
        footer={<><Button onClick={() => setNoteFor(null)}>Cancel</Button><Button variant="primary" type="submit" form="watch-note">Save update</Button></>}>
        <form id="watch-note" onSubmit={saveNote}><textarea className="full-textarea" rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What changed on the court record?" autoFocus /></form>
      </Modal>
    </>
  );
}
