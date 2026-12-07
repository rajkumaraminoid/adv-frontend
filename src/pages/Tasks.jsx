import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, ClipboardCheck } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import SearchInput from "../components/common/SearchInput";
import FilterSelect from "../components/common/FilterSelect";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { tasksApi } from "../services/tasks";
import { casesApi } from "../services/cases";
import { usersApi } from "../services/users";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDate, isPast } from "../utils/date";

const blank = { title: "", caseId: "", assigneeId: "", dueDate: "", priority: "Medium" };

export default function Tasks() {
  const { can } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState("open");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [formError, setFormError] = useState("");
  const [cases, setCases] = useState([]);
  const [users, setUsers] = useState([]);
  const q = useDebounce(query);
  const { data, loading, error, reload } = useFetch(() => tasksApi.list({ q, show, page, page_size: 15 }), [q, show, page]);

  useEffect(() => { if (open) { casesApi.options().then(setCases).catch(() => {}); usersApi.options().then(setUsers).catch(() => {}); } }, [open]);

  const toggle = async (t) => {
    try { await tasksApi.update(t.id, { status: t.status === "Done" ? "Open" : "Done" }); reload(); } catch (e) { toast(e.message); }
  };
  const remove = async (t) => {
    if (!window.confirm(`Delete task "${t.title}"?`)) return;
    try { await tasksApi.remove(t.id); toast("Task deleted"); reload(); } catch (e) { toast(e.message); }
  };
  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError("Task title is required.");
    try {
      await tasksApi.create({ title: form.title.trim(), caseId: form.caseId ? Number(form.caseId) : null, assigneeId: form.assigneeId ? Number(form.assigneeId) : null, dueDate: form.dueDate || null, priority: form.priority });
      setForm(blank); setOpen(false); toast("Task added"); reload();
    } catch (err) { setFormError(err.message); }
  };

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / TASKS" title="Tasks" subtitle="The next step for every matter, in one list."
        actions={can("tasks.write") && <Button variant="primary" icon={Plus} onClick={() => { setFormError(""); setOpen(true); }}>Add task</Button>} />
      <section className="card">
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search tasks" />
          <FilterSelect label="Show" value={show} onChange={(v) => { setShow(v); setPage(1); }} options={[{ value: "open", label: "Open" }, { value: "done", label: "Completed" }, { value: "all", label: "All" }]} />
        </div>
        <div className="pad-x"><ErrorBanner message={error} onRetry={reload} /></div>
        {!data ? (loading && <Loader />) : data.items.length === 0 ? <EmptyState icon={ClipboardCheck} title="No tasks here" text="Add the first step for a case." /> : (
          <ul className={`task-list ${loading ? "is-loading" : ""}`}>
            {data.items.map((t) => (
              <li key={t.id} className={t.status === "Done" ? "done" : ""}>
                <input type="checkbox" checked={t.status === "Done"} disabled={!can("tasks.write")} onChange={() => toggle(t)} aria-label="Complete task" />
                <div className="task-main">
                  <strong>{t.title}</strong>
                  <span className="tiny">{t.caseId ? <Link to={`/cases/${t.caseId}`}>{t.caseNo}</Link> : "No case linked"}{t.assignee ? ` · ${t.assignee}` : ""}</span>
                </div>
                <StatusBadge>{t.priority}</StatusBadge>
                <span className={`task-due ${t.status !== "Done" && isPast(t.dueDate) ? "date-past" : ""}`}>{t.dueDate ? formatDate(t.dueDate) : "No date"}</span>
                {can("tasks.delete") && <button className="icon-btn" onClick={() => remove(t)} aria-label="Delete task"><Trash2 size={16} /></button>}
              </li>
            ))}
          </ul>
        )}
        {data && <Pagination page={page} pageSize={15} total={data.total} onChange={setPage} />}
      </section>
      <Modal open={open} onClose={() => setOpen(false)} title="Add task"
        footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" type="submit" form="task-form">Add task</Button></>}>
        <form id="task-form" className="form-grid" onSubmit={add}>
          <label className="span-2">Task *<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="span-2">Case
            <select value={form.caseId} onChange={(e) => setForm({ ...form, caseId: e.target.value })}><option value="">No case</option>{cases.map((c) => <option key={c.id} value={c.id}>{c.caseNo}</option>)}</select>
          </label>
          <label>Assign to
            <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}><option value="">Me</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
          </label>
          <label>Due date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label>
          <label>Priority
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>High</option><option>Medium</option><option>Low</option></select>
          </label>
          {formError && <p className="form-error span-2" role="alert">{formError}</p>}
        </form>
      </Modal>
    </>
  );
}
