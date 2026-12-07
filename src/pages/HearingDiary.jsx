import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, CalendarDays, BellRing } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import CalendarGrid from "../components/hearings/CalendarGrid";
import AddHearingModal from "../components/hearings/AddHearingModal";
import useFetch from "../hooks/useFetch";
import { hearingsApi } from "../services/hearings";
import { casesApi } from "../services/cases";
import { dashboardApi } from "../services/dashboard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { MONTH_NAMES, formatDate, toISO } from "../utils/date";

export default function HearingDiary() {
  const { can } = useAuth();
  const toast = useToast();
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(toISO(now));
  const [view, setView] = useState("calendar");
  const [addOpen, setAddOpen] = useState(false);

  const from = toISO(new Date(cursor.y, cursor.m, 1));
  const to = toISO(new Date(cursor.y, cursor.m + 1, 0));
  const month = useFetch(() => hearingsApi.list({ date_from: from, date_to: to, page_size: 1000 }), [from, to]);
  const reminders = useFetch(() => hearingsApi.reminders(), []);
  const stats = useFetch(() => dashboardApi.get(), []);
  const review = useFetch(() => casesApi.list({ hearing: "review", page_size: 100 }), [], { enabled: view === "review" });
  const reloadAll = () => { month.reload(); reminders.reload(); stats.reload(); review.reload(); };

  const hearings = month.data?.items || [];
  const entries = hearings.reduce((acc, h) => { (acc[h.hearingDate] ||= []).push(h); return acc; }, {});
  const move = (n) => setCursor(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const setStatus = async (h, status) => {
    try { await hearingsApi.update(h.id, { status }); toast("Hearing updated"); reloadAll(); } catch (e) { toast(e.message); }
  };

  const HearingRow = ({ h }) => (
    <li>
      <Link to={`/cases/${h.caseId}`}><strong>{h.caseNo}</strong><span>{h.parties}</span></Link>
      <div className="row-right">
        <em>{formatDate(h.hearingDate)} · {h.hearingType}</em>
        <select className="inline-select" value={h.status} disabled={!can("hearings.write")} onChange={(e) => setStatus(h, e.target.value)}>
          {["Scheduled", "Completed", "Adjourned", "Cancelled"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </li>
  );

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / HEARING DIARY" title="Hearing diary" subtitle="Every recorded date, by month."
        actions={can("hearings.write") && <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>Add hearing date</Button>} />
      <ErrorBanner message={month.error} onRetry={month.reload} />
      {!!reminders.data?.length && (
        <div className="reminder-banner"><BellRing size={16} /> <span>{reminders.data.length} hearing reminder{reminders.data.length > 1 ? "s" : ""}: {reminders.data.slice(0, 3).map((h) => `${h.caseNo} (${formatDate(h.hearingDate)})`).join(", ")}</span></div>
      )}
      <div className="tabs">
        {[["calendar", "Calendar"], ["list", "Month list"], ["review", `Needs date review (${stats.data?.needDateReview ?? "..."})`]].map(([k, l]) => (
          <button key={k} className={view === k ? "active" : ""} onClick={() => setView(k)}>{l}</button>
        ))}
      </div>
      {view !== "review" && (
        <div className="month-nav">
          <button className="icon-btn" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
          <h2>{MONTH_NAMES[cursor.m]} {cursor.y}</h2>
          <button className="icon-btn" onClick={() => move(1)} aria-label="Next month"><ChevronRight size={18} /></button>
          <Button variant="ghost" onClick={() => { setCursor({ y: now.getFullYear(), m: now.getMonth() }); setSelected(toISO(now)); }}>Today</Button>
        </div>
      )}
      {month.loading && !month.data && view !== "review" ? <Loader /> : (
        <>
          {view === "calendar" && (
            <div className="diary-layout">
              <section className="card pad"><CalendarGrid year={cursor.y} month={cursor.m} entries={entries} selected={selected} onSelect={setSelected} /></section>
              <section className="card pad">
                <h3>{formatDate(selected)}</h3>
                {(entries[selected] || []).length
                  ? <ul className="row-list">{entries[selected].map((h) => <HearingRow key={h.id} h={h} />)}</ul>
                  : <EmptyState icon={CalendarDays} title="No hearings this day" action={can("hearings.write") && <Button onClick={() => setAddOpen(true)}>Add a date</Button>} />}
              </section>
            </div>
          )}
          {view === "list" && (
            <section className="card pad">
              {hearings.length ? <ul className="row-list">{hearings.map((h) => <HearingRow key={h.id} h={h} />)}</ul> : <EmptyState icon={CalendarDays} title="No hearings this month" text="Use the arrows to browse other months." />}
            </section>
          )}
        </>
      )}
      {view === "review" && (
        <section className="card pad">
          {review.loading && !review.data ? <Loader /> : (
            <ul className="row-list">{review.data?.items.map((c) => (
              <li key={c.id}><Link to={`/cases/${c.id}`}><strong>{c.caseNo}</strong><span>{c.parties}</span></Link><em>{c.nextHearing ? formatDate(c.nextHearing) : "No date"}</em></li>
            ))}</ul>
          )}
        </section>
      )}
      <AddHearingModal open={addOpen} onClose={() => setAddOpen(false)} defaultDate={selected} onSaved={reloadAll} />
    </>
  );
}
