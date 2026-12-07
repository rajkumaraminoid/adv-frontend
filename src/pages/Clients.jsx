import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Pencil, Trash2, FileText, Users, Send, Copy } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import SearchInput from "../components/common/SearchInput";
import Pagination from "../components/common/Pagination";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import DocumentPanel from "../components/documents/DocumentPanel";
import useFetch from "../hooks/useFetch";
import useDebounce from "../hooks/useDebounce";
import { clientsApi } from "../services/clients";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const blank = { name: "", clientType: "Individual", phone: "", email: "", address: "", notes: "" };

export default function Clients() {
  const { can } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // null | "new" | client
  const [form, setForm] = useState(blank);
  const [docsFor, setDocsFor] = useState(null);
  const [inviteFor, setInviteFor] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const q = useDebounce(query);
  const { data, loading, error, reload } = useFetch(() => clientsApi.list({ q, page, page_size: 10 }), [q, page]);

  const openForm = (client) => { setEditing(client || "new"); setForm(client ? { ...blank, ...client } : blank); setFormError(""); };
  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setFormError("Name is required.");
    setBusy(true); setFormError("");
    try {
      const body = { name: form.name.trim(), clientType: form.clientType, phone: form.phone, email: form.email, address: form.address, notes: form.notes };
      editing === "new" ? await clientsApi.create(body) : await clientsApi.update(editing.id, body);
      toast(editing === "new" ? "Client added" : "Client updated"); setEditing(null); reload();
    } catch (err) { setFormError(err.message); } finally { setBusy(false); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Delete client ${c.name}? Linked cases will stay but lose the client link.`)) return;
    try { await clientsApi.remove(c.id); toast("Client deleted"); reload(); } catch (e) { toast(e.message); }
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const openInvite = (c) => { setInviteFor(c); setInviteEmail(c.email || ""); setInviteLink(""); setInviteError(""); };
  const sendInvite = async (e) => {
    e.preventDefault();
    setInviteBusy(true); setInviteError("");
    try {
      const res = await clientsApi.invite(inviteFor.id, inviteEmail.trim());
      setInviteLink(res.message || "Portal invite sent.");
      toast("Portal invite sent");
      reload();
    } catch (err) { setInviteError(err.message); } finally { setInviteBusy(false); }
  };
  const copyInvite = async () => {
    try { await navigator.clipboard?.writeText(inviteLink); toast("Invite link copied"); } catch { toast("Copy from the box above"); }
  };

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / CLIENTS" title="Clients" subtitle="Client records linked to your matters."
        actions={can("clients.write") && <Button variant="primary" icon={Plus} onClick={() => openForm()}>Add client</Button>} />
      <section className="card">
        <div className="toolbar"><SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search name, phone or email" /></div>
        <div className="pad-x"><ErrorBanner message={error} onRetry={reload} /></div>
        {!data ? (loading && <Loader />) : !data.items.length ? <EmptyState icon={Users} title="No clients found" text="Add a client to link them to cases." /> : (
          <div className={`table-scroll ${loading ? "is-loading" : ""}`}>
            <table className="table compact">
              <thead><tr><th>CLIENT</th><th>CONTACT</th><th>CASES</th><th /></tr></thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c.id} className="no-hover">
                    <td><div className="case-no">{c.name}</div><div className="tiny">{c.clientType}</div></td>
                    <td>{c.phone || "-"}<div className="tiny">{c.email}</div></td>
                    <td><button className="link-green plain" onClick={() => navigate(`/cases?clientId=${c.id}`)}>{c.caseCount} cases</button></td>
                    <td className="col-go">
                      {can("clients.write") && <button className="icon-btn" title="Invite to portal" aria-label="Invite to portal" onClick={() => openInvite(c)}><Send size={16} /></button>}
                      <button className="icon-btn" title="Documents" onClick={() => setDocsFor(c)}><FileText size={16} /></button>
                      {can("clients.write") && <button className="icon-btn" title="Edit" onClick={() => openForm(c)}><Pencil size={16} /></button>}
                      {can("clients.delete") && <button className="icon-btn" title="Delete" onClick={() => remove(c)}><Trash2 size={16} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pagination page={page} pageSize={10} total={data.total} onChange={setPage} />}
      </section>
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add client" : "Edit client"}
        footer={<><Button onClick={() => setEditing(null)}>Cancel</Button><Button variant="primary" type="submit" form="client-form" disabled={busy}>{busy ? "Saving..." : "Save"}</Button></>}>
        <form id="client-form" className="form-grid" onSubmit={save}>
          <label className="span-2">Name *<input value={form.name} onChange={set("name")} /></label>
          <label>Type<select value={form.clientType} onChange={set("clientType")}><option>Individual</option><option>Company</option></select></label>
          <label>Phone<input value={form.phone} onChange={set("phone")} /></label>
          <label className="span-2">Email<input type="email" value={form.email} onChange={set("email")} /></label>
          <label className="span-2">Address<textarea rows={2} value={form.address} onChange={set("address")} /></label>
          <label className="span-2">Notes<textarea rows={2} value={form.notes} onChange={set("notes")} /></label>
          {formError && <p className="form-error span-2" role="alert">{formError}</p>}
        </form>
      </Modal>
      <Modal open={!!docsFor} onClose={() => setDocsFor(null)} wide title={`Documents: ${docsFor?.name || ""}`}>
        {docsFor && <DocumentPanel clientId={docsFor.id} />}
      </Modal>
      <Modal open={!!inviteFor} onClose={() => setInviteFor(null)} title={`Invite to portal: ${inviteFor?.name || ""}`}
        footer={inviteLink
          ? <Button variant="primary" onClick={() => setInviteFor(null)}>Done</Button>
          : <><Button onClick={() => setInviteFor(null)}>Cancel</Button><Button variant="primary" type="submit" form="portal-invite-form" disabled={inviteBusy}>{inviteBusy ? "Generating..." : "Generate invite link"}</Button></>}>
        {inviteLink ? (
          <div className="form-grid">
            <p className="span-2 muted">{inviteLink}</p>
          </div>
        ) : (
          <form id="portal-invite-form" className="form-grid" onSubmit={sendInvite}>
            <label className="span-2">Client email *<input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required /></label>
            {inviteError && <p className="form-error span-2" role="alert">{inviteError}</p>}
          </form>
        )}
      </Modal>
    </>
  );
}
