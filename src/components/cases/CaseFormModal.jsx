import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import { caseTypes, stages, statuses, roles } from "../../data/masters";
import { casesApi } from "../../services/cases";
import { clientsApi } from "../../services/clients";
import { useToast } from "../../context/ToastContext";
import { useCounts } from "../../context/CountsContext";

const empty = { caseType: "O.S.", number: "", parties: "", court: "", ref: "", role: "", cnr: "", nextHearing: "", stage: "", status: "Pending", clientId: "" };

export default function CaseFormModal({ open, onClose, caseData, onSaved }) {
  const toast = useToast();
  const { refreshCounts } = useCounts();
  const [form, setForm] = useState(empty);
  const [clients, setClients] = useState([]);
  const [courts, setCourts] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(caseData ? { ...empty, ...caseData, caseType: caseData.caseType || "", number: caseData.caseNo, nextHearing: caseData.nextHearing || "", clientId: caseData.clientId || "" } : empty);
    clientsApi.options().then(setClients).catch(() => setClients([]));
    casesApi.courts().then((list) => {
      setCourts(list);
      if (!caseData && list.length) setForm((f) => (f.court ? f : { ...f, court: list[0] }));
    }).catch(() => setCourts([]));
  }, [open, caseData]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.number.trim() || !form.parties.trim()) return setError("Case number and parties are required.");
    const payload = {
      caseNo: caseData ? form.number.trim() : `${form.caseType}${form.number.trim()}`,
      caseType: caseData ? form.caseType : form.caseType,
      parties: form.parties.trim(), court: form.court, ref: form.ref.trim(), role: form.role, cnr: form.cnr.trim(),
      nextHearing: form.nextHearing || null, stage: form.stage, status: form.status, clientId: form.clientId ? Number(form.clientId) : null,
    };
    setBusy(true); setError("");
    try {
      if (caseData) { await casesApi.update(caseData.id, payload); toast("Case updated"); }
      else { await casesApi.create(payload); toast("Case added to the register"); }
      refreshCounts(); onSaved?.(); onClose();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} wide title={caseData ? "Edit case" : "Add case"}
      footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" form="case-form" type="submit" disabled={busy}>{busy ? "Saving..." : caseData ? "Save changes" : "Add case"}</Button></>}>
      <form id="case-form" className="form-grid" onSubmit={submit}>
        {!caseData && (
          <label>Case type
            <select value={form.caseType} onChange={set("caseType")}>{caseTypes.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
        )}
        <label>Case number / year *<input value={form.number} onChange={set("number")} placeholder="e.g. 108/2024" /></label>
        <label className="span-2">Parties *<input value={form.parties} onChange={set("parties")} placeholder="Petitioner v. Respondent" /></label>
        <label className="span-2">Court
          <select value={form.court} onChange={set("court")}>{[...new Set([form.court, ...courts])].map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label>Client
          <select value={form.clientId} onChange={set("clientId")}><option value="">No client linked</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <label>Office reference<input value={form.ref} onChange={set("ref")} placeholder="LM-025" /></label>
        <label>Our side
          <select value={form.role} onChange={set("role")}><option value="">Not set</option>{roles.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label>CNR number<input value={form.cnr} onChange={set("cnr")} placeholder="TNCH010012342024" /></label>
        <label>Next hearing<input type="date" value={form.nextHearing} onChange={set("nextHearing")} /></label>
        <label>Stage
          <select value={form.stage} onChange={set("stage")}><option value="">Not recorded</option>{stages.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        <label>Status
          <select value={form.status} onChange={set("status")}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
        </label>
        {error && <p className="form-error span-2" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
