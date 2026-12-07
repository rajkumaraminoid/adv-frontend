import { useRef, useState } from "react";
import { Download, Eye, FileText, Trash2, Upload } from "lucide-react";
import Button from "../common/Button";
import EmptyState from "../common/EmptyState";
import ErrorBanner from "../common/ErrorBanner";
import Loader from "../common/Loader";
import useFetch from "../../hooks/useFetch";
import { documentsApi } from "../../services/documents";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatDate } from "../../utils/date";

const DOC_TYPES = ["Petition", "Affidavit", "Order", "Vakalatnama", "Annexure", "Correspondence", "ID proof", "Other"];
const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Upload / list / view / download / delete documents for one case or one client. */
export default function DocumentPanel({ caseId, clientId }) {
  const { can } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const [docType, setDocType] = useState("Petition");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const { data, loading, error, reload } = useFetch(() => documentsApi.list({ case_id: caseId, client_id: clientId, page_size: 100 }), [caseId, clientId]);

  const act = async (fn, okMsg) => {
    setActionError("");
    try { await fn(); if (okMsg) toast(okMsg); } catch (e) { setActionError(e.message); }
  };
  const upload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return setActionError("Choose a file first.");
    setBusy(true);
    await act(() => documentsApi.upload({ file, caseId, clientId, docType }), "Document uploaded");
    fileRef.current.value = ""; setBusy(false); reload();
  };

  return (
    <div>
      {can("documents.write") && (
        <div className="doc-upload">
          <label className="select-wrap"><span>Type</span><select value={docType} onChange={(e) => setDocType(e.target.value)}>{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.csv" />
          <Button icon={Upload} variant="primary" onClick={upload} disabled={busy}>{busy ? "Uploading..." : "Upload"}</Button>
        </div>
      )}
      <ErrorBanner message={actionError || error} onRetry={error ? reload : undefined} />
      {loading && !data ? <Loader /> : !data?.items.length ? <EmptyState icon={FileText} title="No documents yet" text="Petitions, affidavits and annexures will be listed here." /> : (
        <ul className="doc-list">
          {data.items.map((d) => (
            <li key={d.id}>
              <FileText size={18} />
              <div className="grow"><strong>{d.filename}</strong><span className="tiny">{d.docType} · {size(d.size)} · {d.uploadedBy || "Unknown"} · {formatDate(d.createdAt.slice(0, 10))}</span></div>
              <button className="icon-btn" title="View" onClick={() => act(() => documentsApi.view(d))}><Eye size={16} /></button>
              <button className="icon-btn" title="Download" onClick={() => act(() => documentsApi.download(d))}><Download size={16} /></button>
              {can("documents.delete") && <button className="icon-btn" title="Delete" onClick={() => window.confirm(`Delete ${d.filename}?`) && act(async () => { await documentsApi.remove(d.id); reload(); }, "Document deleted")}><Trash2 size={16} /></button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
