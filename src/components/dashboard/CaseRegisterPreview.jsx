import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import CaseTable from "../cases/CaseTable";

export default function CaseRegisterPreview({ cases }) {
  const navigate = useNavigate();
  return (
    <section className="card register-card">
      <div className="card-head">
        <div>
          <h2>Case register</h2>
          <p>Your most recently updated matters</p>
        </div>
        <Link to="/cases" className="link-green">View all <ArrowUpRight size={14} /></Link>
      </div>
      <CaseTable cases={cases} onRowClick={(c) => navigate(`/cases/${c.id}`)} />
    </section>
  );
}
