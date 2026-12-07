import { useEffect, useState } from "react";
import { RefreshCw, History } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import FilterSelect from "../components/common/FilterSelect";
import StatusBadge from "../components/common/StatusBadge";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import { monitoringApi } from "../services/monitoring";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const label = { ok: "Checked", captcha: "CAPTCHA needed", failed: "Failed", not_started: "Not started" };
const time = (iso) => (iso ? new Date(iso).toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Never");

export default function CourtMonitoring() {
  const { can } = useAuth();
  const toast = useToast();
  const [running, setRunning] = useState(false);
  const [freq, setFreq] = useState("hourly");
  const [captcha, setCaptcha] = useState(null);
  const [code, setCode] = useState("");
  const [logFor, setLogFor] = useState(null);
  const sources = useFetch(() => monitoringApi.list(), []);
  const logs = useFetch(() => monitoringApi.logs(logFor.id), [logFor?.id], { enabled: !!logFor });

  useEffect(() => { monitoringApi.getSettings().then((s) => setFreq(s.frequency)).catch(() => {}); }, []);

  const act = async (fn, msg) => { try { await fn(); if (msg) toast(msg); sources.reload(); return true; } catch (e) { toast(e.message); return false; } };
  const runAll = async () => { setRunning(true); await act(() => monitoringApi.runAll(), "Check cycle recorded"); setRunning(false); };
  const solve = async (e) => {
    e.preventDefault();
    if (code.trim().length < 4) return;
    if (await act(() => monitoringApi.solveCaptcha(captcha.id, code.trim()), "CAPTCHA recorded as solved")) { setCaptcha(null); setCode(""); }
  };
  const needs = (sources.data || []).filter((c) => c.status !== "ok").length;

  return (
    <>
      <PageHeader eyebrow="LEX & MARX / COURT MONITORING" title="Court monitoring" subtitle={sources.data ? (needs ? `${needs} sources need attention.` : "All sources are up to date.") : "Loading sources..."}
        actions={can("monitoring.write") && <Button variant="primary" icon={RefreshCw} onClick={runAll} disabled={running}>{running ? "Running checks..." : "Run checks now"}</Button>} />
      <ErrorBanner message={sources.error} onRetry={sources.reload} />
      <section className="card">
        <div className="toolbar">
          <FilterSelect label="Check frequency" value={freq} onChange={async (v) => { if (await act(() => monitoringApi.setSettings(v), `Frequency set to ${v}`)) setFreq(v); }}
            options={[{ value: "hourly", label: "Every hour" }, { value: "3h", label: "Every 3 hours" }, { value: "daily", label: "Daily" }]} />
        </div>
        {!sources.data ? <Loader /> : (
          <div className="table-scroll">
            <table className="table compact">
              <thead><tr><th>SOURCE</th><th>SCOPE</th><th>LAST RUN</th><th>STATUS</th><th /></tr></thead>
              <tbody>
                {sources.data.map((c) => (
                  <tr key={c.id} className="no-hover">
                    <td>{c.source}</td><td>{c.scope}</td><td>{time(c.lastRun)}</td>
                    <td><StatusBadge status={c.status}>{label[c.status]}</StatusBadge></td>
                    <td className="col-go">
                      <button className="icon-btn" title="History" onClick={() => setLogFor(c)}><History size={16} /></button>
                      {can("monitoring.write") && c.status === "captcha" && <Button onClick={() => setCaptcha(c)}>Solve CAPTCHA</Button>}
                      {can("monitoring.write") && c.status === "failed" && <Button onClick={() => act(() => monitoringApi.retry(c.id), "Check recorded")}>Retry</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Modal open={!!captcha} onClose={() => setCaptcha(null)} title="Solve CAPTCHA"
        footer={<><Button onClick={() => setCaptcha(null)}>Cancel</Button><Button variant="primary" type="submit" form="captcha-form">Submit</Button></>}>
        <form id="captcha-form" onSubmit={solve} className="form-grid">
          <p className="span-2 muted">{captcha?.source}. Enter the characters you solved on the court website (at least 4).</p>
          <label className="span-2">Characters<input value={code} onChange={(e) => setCode(e.target.value)} autoFocus /></label>
        </form>
      </Modal>
      <Modal open={!!logFor} onClose={() => setLogFor(null)} title={`History: ${logFor?.source || ""}`}>
        {logs.loading && !logs.data ? <Loader /> : !logs.data?.length ? <p className="muted">No history yet.</p> : (
          <ul className="timeline">{logs.data.map((l) => <li key={l.id}><b>{label[l.status] || l.status}</b><span>{time(l.createdAt)}</span><p>{l.message}</p></li>)}</ul>
        )}
      </Modal>
    </>
  );
}
