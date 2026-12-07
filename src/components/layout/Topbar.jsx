import { useEffect, useState } from "react";
import { Link, useLocation, matchPath } from "react-router-dom";
import { PanelLeft, ShieldCheck } from "lucide-react";
import { navItems } from "../../config/navigation";
import { casesApi } from "../../services/cases";

export default function Topbar({ onToggle }) {
  const { pathname } = useLocation();
  const detail = matchPath("/cases/:id", pathname);
  const caseId = detail?.params.id;
  const [caseNo, setCaseNo] = useState("");
  useEffect(() => {
    setCaseNo("");
    if (caseId) casesApi.get(caseId).then((c) => setCaseNo(c.caseNo)).catch(() => {});
  }, [caseId]);

  const current = navItems.find((n) => n.path === pathname);
  const crumbs = detail ? [{ label: "Case register", to: "/cases" }, { label: caseNo || "Case" }] : [{ label: current?.label || "Not found" }];
  return (
    <div className="topbar">
      <div className="crumbs">
        <button className="icon-btn" onClick={onToggle} aria-label="Toggle sidebar"><PanelLeft size={17} /></button>
        <Link to="/">Workspace</Link>
        {crumbs.map((c, i) => (
          <span key={i}><i>›</i>{c.to ? <Link to={c.to}>{c.label}</Link> : <b>{c.label}</b>}</span>
        ))}
      </div>
      <div className="private-tag"><ShieldCheck size={14} /> Private workspace</div>
    </div>
  );
}
