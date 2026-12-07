import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Eye, FileText } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import useFetch from "../hooks/useFetch";
import { casesApi } from "../services/cases";
import { hearingsApi } from "../services/hearings";
import { noticesApi } from "../services/notices";
import { documentsApi } from "../services/documents";
import { formatDate } from "../utils/date";
import NotFound from "./NotFound";

const TABS = ["Overview", "Timeline", "Orders & Notices", "Documents"];
const kb = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);

export default function PortalCaseDetail() {
  const { id } = useParams();
  const [tab, setTab] = useState("Overview");

  const kase = useFetch(() => casesApi.get(id), [id]);
  const hearings = useFetch(() => hearingsApi.list({ case_id: id, page_size: 100 }), [id], { enabled: tab === "Timeline" });
  const history = useFetch(() => casesApi.history(id), [id], { enabled: tab === "Timeline" });
  const notices = useFetch(() => noticesApi.list({ case_id: id, page_size: 50 }), [id], { enabled: tab === "Orders & Notices" });
  const docs = useFetch(() => documentsApi.list({ case_id: id, page_size: 50 }), [id], { enabled: tab === "Documents" });

  if (kase.error && !kase.data) {
    return kase.error.toLowerCase().includes("not found") ? <NotFound /> : <ErrorBanner message={kase.error} onRetry={kase.reload} />;
  }
  if (!kase.data) return <Loader />;
  const c = kase.data;

  return (
    <>
      <Link to="/portal" className="back-link"><ArrowLeft size={15} /> Back to my cases</Link>
      <PageHeader
        eyebrow={c.court.toUpperCase()}
        title={c.caseNo}
        subtitle={c.parties}
        actions={<StatusBadge>{c.status}</StatusBadge>}
      />
      <div className="tabs">
        {TABS.map((t) => <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <section className="card pad">
        {tab === "Overview" && (
          <dl className="facts">
            <div><dt>Court</dt><dd>{c.court}</dd></div>
            <div><dt>Status</dt><dd><StatusBadge>{c.status}</StatusBadge></dd></div>
            <div><dt>Next hearing</dt><dd>{c.nextHearing ? formatDate(c.nextHearing) : "Not recorded"}</dd></div>
            <div><dt>Stage</dt><dd>{c.stage || "Not recorded"}</dd></div>
            <div><dt>Judge</dt><dd>{c.judge || "Not recorded"}</dd></div>
            <div><dt>Our side</dt><dd>{c.role || "Not set"}</dd></div>
            <div><dt>CNR</dt><dd>{c.cnr || "Not recorded"}</dd></div>
            <div><dt>Advocate</dt><dd>{c.advocate || "Unassigned"}</dd></div>
          </dl>
        )}
        {tab === "Timeline" && (
          <>
            <h3>Hearings</h3>
            {hearings.loading && !hearings.data ? <Loader /> : !hearings.data?.items.length ? <p className="muted">No hearings recorded.</p> : (
              <ul className="timeline">
                {hearings.data.items.map((h) => (
                  <li key={h.id}>
                    <b>{formatDate(h.hearingDate)}</b>
                    <span>{h.hearingType}{h.purpose ? ` · ${h.purpose}` : ""}</span>
                    <p>{h.status}{h.outcome ? ` · ${h.outcome}` : ""}</p>
                  </li>
                ))}
              </ul>
            )}
            <h3 style={{ marginTop: 24 }}>Updates</h3>
            {history.loading && !history.data ? <Loader /> : !history.data?.length ? <p className="muted">No updates yet.</p> : (
              <ul className="timeline">
                {history.data.map((e) => (
                  <li key={e.id}><b>{e.action}</b><span>{formatDate(e.createdAt.slice(0, 10))}</span><p>{e.detail}</p></li>
                ))}
              </ul>
            )}
          </>
        )}
        {tab === "Orders & Notices" && (
          notices.loading && !notices.data ? <Loader /> : !notices.data?.items.length ? (
            <EmptyState title="No orders or notices" text="Court notices and orders linked to this case will appear here." />
          ) : (
            <ul className="timeline">
              {notices.data.items.map((n) => (
                <li key={n.id}><b>{n.title}</b><span>{n.noticeType} · {formatDate(n.noticeDate)}</span><p>{n.summary}</p></li>
              ))}
            </ul>
          )
        )}
        {tab === "Documents" && (
          docs.loading && !docs.data ? <Loader /> : !docs.data?.items.length ? (
            <EmptyState icon={FileText} title="No documents yet" text="Documents shared on this case will appear here." />
          ) : (
            <ul className="doc-list">
              {docs.data.items.map((d) => (
                <li key={d.id}>
                  <FileText size={16} />
                  <div className="grow">
                    <strong>{d.filename}</strong>
                    <span className="tiny">{d.docType} · {kb(d.size)} · {formatDate(d.createdAt.slice(0, 10))}</span>
                  </div>
                  <button className="icon-btn" title="View" onClick={() => documentsApi.view(d)}><Eye size={16} /></button>
                  <button className="icon-btn" title="Download" onClick={() => documentsApi.download(d)}><Download size={16} /></button>
                </li>
              ))}
            </ul>
          )
        )}
      </section>
    </>
  );
}
