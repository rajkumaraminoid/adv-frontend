import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import { stages } from "../../data/masters";
import { casesApi } from "../../services/cases";
import { hearingsApi } from "../../services/hearings";
import { useToast } from "../../context/ToastContext";

const TYPES = ["Hearing", "Arguments", "Evidence", "Orders", "Mention", "Final hearing"];

export default function AddHearingModal({ open, onClose, defaultDate = "", defaultCaseId, onSaved }) {
  const toast = useToast();
  const [cases, setCases] = useState([]);
  const [form, setForm] = useState({ caseId: "", hearingDate: "", hearingType: "Hearing", purpose: "", notes: "", reminderDays: 1 });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    casesApi.options().then((list) => {
      setCases(list);
      setForm({ caseId: String(defaultCaseId || list[0]?.id || ""), hearingDate: defaultDate, hearingType: "Hearing", purpose: "", notes: "", reminderDays: 1 });
    }).catch((e) => setError(e.message));
  }, [open, defaultDate, defaultCaseId]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.caseId || !form.hearingDate) return setError("Choose a case and a date.");
    setBusy(true); setError("");
    try {
      await hearingsApi.create({ ...form, caseId: Number(form.caseId), reminderDays: Number(form.reminderDays) });
      toast("Hearing date saved"); onSaved?.(); onClose();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add hearing date"
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" form="hearing-form" disabled={busy}>{busy ? "Saving..." : "Save date"}</Button></>}>
      <form id="hearing-form" className="form-grid" onSubmit={submit}>
        <label className="span-2">Case
          <select value={form.caseId} onChange={set("caseId")}>{cases.map((c) => <option key={c.id} value={c.id}>{c.caseNo}: {c.parties}</option>)}</select>
        </label>
        <label>Hearing date *<input type="date" value={form.hearingDate} onChange={set("hearingDate")} required /></label>
        <label>Hearing type
          <select value={form.hearingType} onChange={set("hearingType")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label>Stage / purpose
          <select value={form.purpose} onChange={set("purpose")}><option value="">Not set</option>{stages.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <label>Remind me (days before)<input type="number" min="0" max="30" value={form.reminderDays} onChange={set("reminderDays")} /></label>
        <label className="span-2">Notes<textarea rows={2} value={form.notes} onChange={set("notes")} /></label>
        {error && <p className="form-error span-2" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
