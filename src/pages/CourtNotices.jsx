import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Plus } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import SearchInput from "../components/common/SearchInput";
import FilterSelect from "../components/common/FilterSelect";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { noticesApi } from "../services/notices";
import { casesApi } from "../services/cases";
import { dashboardApi } from "../services/dashboard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, todayISO } from "../utils/date";

const blank = () => ({ title: "", noticeType: "Notice", caseId: "", court: "", noticeDate: todayISO(), deadline: "", summary: "" });

export default function CourtNotices() {
  const { can } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState("all");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(blank());
  const [formError, setFormError] = useState("");
  const [cases, setCases] = useState([]);
  const q = useDebounce(query);
  const { data, loading, error, reload } = useFetch(() => noticesApi.list({ q, show, page, page_size: 15 }), [q, show, page]);
  const stats = useFetch(() => dashboardApi.get(), []);

  useEffect(() => { if (addOpen) casesApi.options().then(setCases).catch(() => {}); }, [addOpen]);

  const open = async (n) => {
    setOpenId(openId === n.id ? null : n.id);
    if (!n.isRead && can("notices.write")) { try { await noticesApi.update(n.id, { isRead: true }); reload(); stats.reload(); } catch { /* ignore */ } }
  };
  const markAll = async () => { try { await noticesApi.markAllRead(); toast("All notices marked as read"); reload(); stats.reload(); } catch (e) { toast(e.message); } };
  const toggleClosed = async (n) => { try { await noticesApi.update(n.id, { status: n.status === "Open" ? "Closed" : "Open" }); reload(); } catch (e) { toast(e.message); } };
  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError("Title is required.");
    try {
      await noticesApi.create({ ...form, title: form.title.trim(), caseId: form.caseId ? Number(form.caseId) : null, deadline: form.deadline || null });
      toast("Notice saved"); setAddOpen(false); reload(); stats.reload();
    } catch (err) { setFormError(err.message); }
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / COURT NOTICES" title="Court notices" subtitle={`${stats.data?.unreadNotices ?? 0} unread notices and orders.`}
        actions={can("notices.write") && <>
          <Button icon={CheckCheck} onClick={markAll}>Mark all read</Button>
          <Button variant="primary" icon={Plus} onClick={() => { setForm(blank()); setFormError(""); setAddOpen(true); }}>Add notice</Button>
        </>} />
      <section className="card">
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search notices or court" />
          <FilterSelect label="Show" value={show} onChange={(v) => { setShow(v); setPage(1); }} options={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }, "Order", "Notice", "Office report", "Cause list"]} />
        </div>
        <div className="pad-x"><ErrorBanner message={error} onRetry={reload} /></div>
        {!data ? (loading && <Loader />) : data.items.length === 0 ? <EmptyState icon={Bell} title="No notices found" /> : (
          <ul className={`notice-list ${loading ? "is-loading" : ""}`}>
            {data.items.map((n) => (
              <li key={n.id} className={n.isRead ? "" : "unread"}>
                <button onClick={() => open(n)}>
                  <span className="dot" />
                  <div><strong>{n.title}</strong><span className="tiny">{n.court}{n.caseNo ? ` · ${n.caseNo}` : ""}{n.deadline ? ` · Deadline ${formatDate(n.deadline)}` : ""}</span></div>
                  <span className={`badge ${n.status === "Closed" ? "badge-grey" : "badge-amber"}`}>{n.noticeType}</span>
                  <span className="tiny">{formatDate(n.noticeDate)}</span>
                </button>
                {openId === n.id && (
                  <div className="notice-body">
                    <p>{n.summary || "No summary recorded."}</p>
                    <div className="row-gap">
                      {n.caseId && <Link to={`/cases/${n.caseId}`} className="link-green">Open case</Link>}
                      {can("notices.write") && <Button onClick={() => toggleClosed(n)}>{n.status === "Open" ? "Close notice" : "Reopen"}</Button>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination page={page} pageSize={15} total={data.total} onChange={setPage} />}
      </section>
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add notice"
        footer={<><Button onClick={() => setAddOpen(false)}>Cancel</Button><Button variant="primary" type="submit" form="notice-form">Save notice</Button></>}>
        <form id="notice-form" className="form-grid" onSubmit={add}>
          <label className="span-2">Title *<input value={form.title} onChange={set("title")} /></label>
          <label>Type<select value={form.noticeType} onChange={set("noticeType")}>{["Notice", "Order", "Office report", "Cause list"].map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Case<select value={form.caseId} onChange={set("caseId")}><option value="">No case</option>{cases.map((c) => <option key={c.id} value={c.id}>{c.caseNo}</option>)}</select></label>
          <label className="span-2">Court<input value={form.court} onChange={set("court")} /></label>
          <label>Notice date<input type="date" value={form.noticeDate} onChange={set("noticeDate")} required /></label>
          <label>Deadline<input type="date" value={form.deadline} onChange={set("deadline")} /></label>
          <label className="span-2">Summary<textarea rows={3} value={form.summary} onChange={set("summary")} /></label>
          {formError && <p className="form-error span-2" role="alert">{formError}</p>}
        </form>
      </Modal>
    </>
  );
}
