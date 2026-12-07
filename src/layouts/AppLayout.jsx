import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

export default function AppLayout() {
  const [isDrawer, setIsDrawer] = useState(() => window.matchMedia("(max-width: 1023px)").matches);
  const [collapsed, setCollapsed] = useState(() => window.matchMedia("(max-width: 1023px)").matches);
  const { pathname } = useLocation();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = (e) => {
      setIsDrawer(e.matches);
      setCollapsed(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isDrawer) setCollapsed(true);
  }, [pathname, isDrawer]);

  useEffect(() => {
    if (!isDrawer || collapsed) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setCollapsed(true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isDrawer, collapsed]);

  return (
    <div className={`app ${collapsed ? "is-collapsed" : ""}`}>
      {isDrawer && !collapsed && <div className="drawer-backdrop" onClick={() => setCollapsed(true)} />}
      <Sidebar onNavigate={() => isDrawer && setCollapsed(true)} />
      <div className="main">
        <Topbar onToggle={() => setCollapsed((v) => !v)} />
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
