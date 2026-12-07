import { Link } from "react-router-dom";
import { Plug, ArrowUpRight } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

export default function CourtConnectionsPanel({ status = "Not connected", lastError = "" }) {
  return (
    <section className="card connections-card">
      <Plug size={18} />
      <h2>Court connections</h2>
      <p className="muted">{lastError ? lastError : "Live eCourts status."}</p>
      <StatusBadge>{status}</StatusBadge>
      <Link to="/connections" className="link-green">See what's next <ArrowUpRight size={14} /></Link>
    </section>
  );
}
