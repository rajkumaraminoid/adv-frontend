import { ChevronRight, Briefcase } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import EmptyState from "../common/EmptyState";
import { formatDate, isPast } from "../../utils/date";

export const caseMeta = (c) => [c.ref, c.role || c.client || (c.cnr ? c.cnr : "CNR not recorded")].filter(Boolean).join(" · ");

export default function CaseTable({ cases, onRowClick }) {
  if (!cases.length) return <EmptyState icon={Briefcase} title="No cases match" text="Try clearing the search or filters." />;
  return (
    <>
      <div className="case-table-wrap">
        <div className="table-scroll">
          <table className="table">
        <thead>
          <tr><th>CASE / PARTIES</th><th>COURT</th><th>NEXT HEARING</th><th>STATUS / COURT CHECK</th><th /></tr>
        </thead>
        <tbody>
          {cases.map((c) => (
            <tr key={c.id} onClick={() => onRowClick(c)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onRowClick(c)}>
              <td className="col-case">
                <div className="case-no">{c.caseNo}</div>
                <div className="case-parties">{c.parties}</div>
                <div className="tiny">{caseMeta(c)}</div>
              </td>
              <td className="col-court">
                <div>{c.court}</div>
                <div className="tiny">{c.source}</div>
              </td>
              <td className="col-hearing">
                {c.nextHearing
                  ? <div className={isPast(c.nextHearing) ? "date-past" : "date-ok"}>{formatDate(c.nextHearing)}</div>
                  : <div>Not recorded</div>}
                <div className="tiny">{c.stage ? c.stage : "Stage not recorded"}</div>
              </td>
              <td className="col-status">
                <StatusBadge>{c.status}</StatusBadge>
                <div className="tiny">{c.officeListDate ? `Office list · ${formatDate(c.officeListDate)}` : c.officeList}</div>
                <div className="tiny">Check: {c.checkDate ? formatDate(c.checkDate) : "Not checked"} · {c.checkResult}</div>
              </td>
              <td className="col-go"><ChevronRight size={16} /></td>
            </tr>
          ))}
        </tbody>
      </table>
        </div>
      </div>
      <div className="case-cards">
        {cases.map((c) => (
          <button key={c.id} type="button" className="case-card-item" onClick={() => onRowClick(c)}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <span className="case-no">{c.caseNo}</span>
              <StatusBadge>{c.status}</StatusBadge>
            </div>
            <div className="case-parties">{c.parties}</div>
            <div className="tiny">{c.court}</div>
            <div className="tiny">{c.nextHearing ? `Next: ${formatDate(c.nextHearing)}` : "Next hearing: Not recorded"}</div>
          </button>
        ))}
      </div>
    </>
  );
}
