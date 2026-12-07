import { useState } from "react";
import { Download, FileUp } from "lucide-react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import { parseCsv, downloadText } from "../../utils/csv";
import { casesApi } from "../../services/cases";
import { useCounts } from "../../context/CountsContext";
import { useToast } from "../../context/ToastContext";

const HEADERS = ["case_no", "parties", "court", "office_ref", "our_side", "cnr", "next_hearing", "stage", "status"];
const SAMPLE = `${HEADERS.join(",")}\nO.S.215/2025,"R. Kumar v. S. Anand",Madras High Court Principal Seat,LM-201,Petitioner,,2026-12-15,Evidence,Pending\n`;

export default function ImportCsvModal({ open, onClose, onSaved }) {
  const { refreshCounts } = useCounts();
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  const reset = () => { setRows([]); setError(""); setFileName(""); };
  const close = () => { reset(); onClose(); };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const [head, ...body] = parseCsv(await file.text());
    const idx = Object.fromEntries((head || []).map((h, i) => [h.trim().toLowerCase(), i]));
    if (idx.case_no === undefined || idx.parties === undefined) { setRows([]); return setError("CSV must include case_no and parties columns."); }
    const get = (r, k) => (idx[k] === undefined ? "" : (r[idx[k]] || "").trim());
    const parsed = body.map((r) => ({
      caseNo: get(r, "case_no"), parties: get(r, "parties"), court: get(r, "court") || "Not recorded", ref: get(r, "office_ref"),
      role: get(r, "our_side"), cnr: get(r, "cnr"), nextHearing: get(r, "next_hearing") || null, stage: get(r, "stage"),
      status: ["Not verified", "Pending", "Disposed"].includes(get(r, "status")) ? get(r, "status") : "Not verified",
    })).filter((r) => r.caseNo && r.parties);
    setError(parsed.length ? "" : "No valid rows found.");
    setRows(parsed);
  };

  const confirm = async () => {
    setBusy(true); setError("");
    try {
      const r = await casesApi.importRows(rows);
      toast(`${r.imported} cases imported`); refreshCounts(); onSaved?.(); close();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={close} title="Import cases from CSV"
      footer={<><Button onClick={close}>Cancel</Button><Button variant="primary" disabled={!rows.length || busy} onClick={confirm}>{busy ? "Importing..." : `Import ${rows.length || ""} cases`}</Button></>}>
      <ol className="steps">
        <li>Download the template and fill one row per case.</li>
        <li>Upload the CSV and check the preview.</li>
        <li>Confirm to add the cases to the register.</li>
      </ol>
      <div className="row-gap">
        <Button icon={Download} onClick={() => downloadText("case-import-template.csv", SAMPLE)}>Download template</Button>
        <label className="btn btn-outline"><FileUp size={16} /> Choose CSV<input type="file" accept=".csv,text/csv" hidden onChange={onFile} /></label>
        {fileName && <span className="tiny">{fileName}</span>}
      </div>
      {error && <p className="form-error">{error}</p>}
      {!!rows.length && (
        <div className="table-scroll preview">
          <table className="table compact">
            <thead><tr><th>Case no.</th><th>Parties</th><th>Court</th><th>Next hearing</th></tr></thead>
            <tbody>{rows.slice(0, 6).map((r, i) => <tr key={i}><td>{r.caseNo}</td><td>{r.parties}</td><td>{r.court}</td><td>{r.nextHearing || "Not recorded"}</td></tr>)}</tbody>
          </table>
          {rows.length > 6 && <p className="tiny">+ {rows.length - 6} more rows</p>}
        </div>
      )}
    </Modal>
  );
}
