import { useState } from "react";
import { UserPlus, Check, Minus } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import SearchInput from "../components/common/SearchInput";
import StatusBadge from "../components/common/StatusBadge";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import ChangePasswordForm from "../components/common/ChangePasswordForm";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { usersApi } from "../services/users";
import { clientsApi } from "../services/clients";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const ROLES = ["Admin", "Advocate", "Junior", "Clerk"];
const ASSIGNABLE_ROLES = ["Advocate", "Junior", "Clerk", "Client"];
const when = (iso) => (iso ? new Date(iso).toLocaleString([], { day: "2-digit", month: "short", year: "numeric" }) : "Never");
const blank = { name: "", email: "", role: "Advocate", password: "" };

export default function AccountAccess() {
  const { user: me, can } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [formError, setFormError] = useState("");
  const q = useDebounce(query);
  const users = useFetch(() => usersApi.list({ q }), [q], { enabled: can("users.read") });
  const clients = useFetch(() => clientsApi.options(), [], { enabled: can("users.write") });
  const matrix = useFetch(() => usersApi.matrix(), []);
  const [pendingRole, setPendingRole] = useState({});
  const [pendingClient, setPendingClient] = useState({});

  const patch = async (id, body, msg) => { try { await usersApi.update(id, body); toast(msg); users.reload(); } catch (e) { toast(e.message); } };
  const approve = async (u) => {
    const role = pendingRole[u.id] || "Clerk";
    const clientId = role === "Client" ? Number(pendingClient[u.id] || clients.data?.[0]?.id || 0) : null;
    try { await usersApi.approve(u.id, role, clientId); toast("User approved"); users.reload(); } catch (e) { toast(e.message); }
  };
  const reject = async (u) => {
    try { await usersApi.reject(u.id); toast("User rejected"); users.reload(); } catch (e) { toast(e.message); }
  };
  const togglePerm = async (role, perm, enabled) => {
    try { await usersApi.updatePermission(role, perm, enabled); toast("Permission updated"); matrix.reload(); } catch (e) { toast(e.message); }
  };
  const invite = async (e) => {
    e.preventDefault();
    setFormError("");
    try { await usersApi.create(form); toast("User created"); setForm(blank); setOpen(false); users.reload(); }
    catch (err) { setFormError(err.message); }
  };

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / ACCOUNT ACCESS" title="Account access" subtitle="Who can see and change what."
        actions={can("users.write") && <Button variant="primary" icon={UserPlus} onClick={() => { setFormError(""); setOpen(true); }}>Add user</Button>} />
      {can("users.read") ? (
        <section className="card">
          <div className="toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Search users" /></div>
          <div className="pad-x"><ErrorBanner message={users.error} onRetry={users.reload} /></div>
          {!users.data ? <Loader /> : (
            <div className="table-scroll">
              <table className="table compact">
                <thead><tr><th>USER</th><th>ROLE</th><th>STATUS</th><th>LAST LOGIN</th><th /></tr></thead>
                <tbody>
                  {users.data.map((u) => {
                    const isPending = u.status === "pending";
                    const selRole = pendingRole[u.id] || "Clerk";
                    const badgeLabel = isPending ? "Pending" : u.status === "rejected" ? "Rejected" : u.isActive ? "Active" : "Inactive";
                    return (
                      <tr key={u.id} className="no-hover">
                        <td><div className="case-no">{u.name}</div><div className="tiny">{u.email}</div></td>
                        <td>
                          {isPending && can("users.write") ? (
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              <select className="inline-select" aria-label={`Role for ${u.name}`} value={selRole}
                                onChange={(e) => setPendingRole((p) => ({ ...p, [u.id]: e.target.value }))}>
                                {ASSIGNABLE_ROLES.map((r) => <option key={r}>{r}</option>)}
                              </select>
                              {selRole === "Client" && (
                                <select className="inline-select" aria-label={`Client for ${u.name}`}
                                  value={pendingClient[u.id] || clients.data?.[0]?.id || ""}
                                  onChange={(e) => setPendingClient((p) => ({ ...p, [u.id]: e.target.value }))}>
                                  {(clients.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                              )}
                            </div>
                          ) : u.role === "Client" ? <span className="tiny">Client</span> : (
                            <select className="inline-select" value={u.role} disabled={u.id === me.id || !can("users.write")}
                              onChange={(e) => patch(u.id, { role: e.target.value }, "Role updated")}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                          )}
                        </td>
                        <td><StatusBadge status={badgeLabel}>{badgeLabel}</StatusBadge></td>
                        <td>{when(u.lastLogin)}</td>
                        <td className="col-go">
                          {can("users.write") && u.id !== me.id && (isPending ? (
                            <div style={{ display: "flex", gap: 6 }}>
                              <Button variant="primary" onClick={() => approve(u)}>Approve</Button>
                              <Button onClick={() => reject(u)}>Reject</Button>
                            </div>
                          ) : (
                            <Button onClick={() => patch(u.id, { isActive: !u.isActive }, u.isActive ? "User deactivated" : "User activated")}>{u.isActive ? "Deactivate" : "Activate"}</Button>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : <p className="muted">Only administrators can manage users. Your role: {me.role}.</p>}
      <section className="card spaced">
        <div className="card-head"><div><h2>Role permissions</h2><p>What each role can do</p></div></div>
        {!matrix.data ? <Loader /> : (
          <div className="table-scroll">
            <table className="table compact">
              <thead><tr><th>PERMISSION</th>{matrix.data.roles.map((r) => <th key={r}>{r.toUpperCase()}</th>)}</tr></thead>
              <tbody>{matrix.data.rows.map((row) => <tr key={row.name} className="no-hover"><td>{row.name}</td>{matrix.data.roles.map((r) => (
                <td key={r}>
                  {can("users.write") && r !== "Admin" ? (
                    <input type="checkbox" checked={!!row.roles[r]} aria-label={`${row.name} for ${r}`}
                      onChange={(e) => togglePerm(r, row.perm, e.target.checked)} />
                  ) : (
                    row.roles[r] ? <Check size={16} color="#1f6b57" /> : <Minus size={16} color="#9aa5ae" />
                  )}
                </td>
              ))}</tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
      <section className="card spaced pad">
        <div className="card-head" style={{ padding: 0, marginBottom: 14 }}><div><h2>Change my password</h2><p>Update your account password</p></div></div>
        <ChangePasswordForm />
      </section>
      <Modal open={open} onClose={() => setOpen(false)} title="Add user"
        footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" type="submit" form="invite-form">Create user</Button></>}>
        <form id="invite-form" className="form-grid" onSubmit={invite}>
          <label className="span-2">Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label className="span-2">Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
          <label>Temporary password (8+ chars)<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required /></label>
          {formError && <p className="form-error span-2" role="alert">{formError}</p>}
        </form>
      </Modal>
    </>
  );
}
