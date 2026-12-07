import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, ChevronRight } from "lucide-react";
import Button from "../common/Button";
import { formatDate, todayISO } from "../../utils/date";

export default function HearingDiaryPanel({ upcoming }) {
  const navigate = useNavigate();
  return (
    <section className="card diary-card">
      <div className="eyebrow with-icon"><CalendarDays size={14} /> HEARING DIARY</div>
      <h2>Coming up next</h2>
      <p className="muted">{formatDate(todayISO())}</p>
      {upcoming.length ? (
        <ul className="mini-list">
          {upcoming.slice(0, 3).map((c) => (
            <li key={c.id}><Link to={`/cases/${c.id}`}><strong>{c.caseNo}</strong><span>{formatDate(c.nextHearing)}</span></Link></li>
          ))}
        </ul>
      ) : (
        <div className="empty small">
          <CalendarDays size={38} strokeWidth={1.3} />
          <p>No upcoming hearings recorded.</p>
          <p className="tiny">Add the next date to a pending case to see it here.</p>
        </div>
      )}
      <Button className="btn-block" onClick={() => navigate("/hearing-diary")}>Open hearing diary <ChevronRight size={14} /></Button>
    </section>
  );
}
