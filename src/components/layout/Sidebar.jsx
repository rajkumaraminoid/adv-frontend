import { NavLink } from "react-router-dom";
import { Scale, ShieldCheck, LogOut } from "lucide-react";
import { navItems } from "../../config/navigation";
import { useCounts } from "../../context/CountsContext";
import { useAuth } from "../../context/AuthContext";

const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();

export default function Sidebar({ onNavigate }) {
  const { casesTotal } = useCounts();
  const { user, logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Scale size={20} /></div>
        <div>
          <div className="brand-name">LEX &amp; MARX</div>
          <div className="brand-sub">ADVOCATES &amp; LEGAL<br />CONSULTANTS</div>
        </div>
      </div>
      <div className="nav-label">OFFICE WORKSPACE</div>
      <nav className="nav">
        {navItems.map(({ path, label, icon: Icon, badge }) => (
          <NavLink key={path} to={path} end={path === "/"} onClick={onNavigate} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <Icon size={17} />
            <span>{label}</span>
            {badge && <em className="nav-badge">{casesTotal}</em>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-note">
        <ShieldCheck size={20} />
        <strong>Your private case desk</strong>
        <p>Office records, documents and hearing dates in one place.</p>
      </div>
      <div className="sidebar-user">
        <div className="avatar">{initials(user?.name) || "LM"}</div>
        <div className="grow"><strong>{user?.name}</strong><span>{user?.role} · Chennai</span></div>
        <button className="icon-btn light" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={16} /></button>
      </div>
    </aside>
  );
}
