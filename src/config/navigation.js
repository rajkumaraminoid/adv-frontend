import { LayoutGrid, Briefcase, ClipboardCheck, CalendarDays, Bell, ShieldCheck, RefreshCw, Landmark, Plug, KeyRound, Users } from "lucide-react";

export const navItems = [
  { path: "/", label: "Overview", icon: LayoutGrid },
  { path: "/cases", label: "Case register", icon: Briefcase, badge: true },
  { path: "/clients", label: "Clients", icon: Users },
  { path: "/tasks", label: "Tasks", icon: ClipboardCheck },
  { path: "/hearing-diary", label: "Hearing diary", icon: CalendarDays },
  { path: "/court-notices", label: "Court notices", icon: Bell },
  { path: "/high-court-watch", label: "High Court watch", icon: ShieldCheck },
  { path: "/court-monitoring", label: "Court monitoring", icon: RefreshCw },
  { path: "/court-intelligence", label: "Court intelligence", icon: Landmark },
  { path: "/connections", label: "Connections", icon: Plug },
  { path: "/account-access", label: "Account access", icon: KeyRound },
];
