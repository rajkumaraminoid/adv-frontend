import { Routes, Route } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";
import { CountsProvider } from "./context/CountsContext";
import ProtectedRoute, { PortalRoute } from "./routes/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import PortalLayout from "./layouts/PortalLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PortalInvite from "./pages/PortalInvite";
import PortalCases from "./pages/PortalCases";
import PortalCaseDetail from "./pages/PortalCaseDetail";
import PortalPassword from "./pages/PortalPassword";
import Overview from "./pages/Overview";
import CaseRegister from "./pages/CaseRegister";
import CaseDetail from "./pages/CaseDetail";
import Clients from "./pages/Clients";
import Tasks from "./pages/Tasks";
import HearingDiary from "./pages/HearingDiary";
import CourtNotices from "./pages/CourtNotices";
import HighCourtWatch from "./pages/HighCourtWatch";
import CourtMonitoring from "./pages/CourtMonitoring";
import CourtIntelligence from "./pages/CourtIntelligence";
import Connections from "./pages/Connections";
import AccountAccess from "./pages/AccountAccess";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CountsProvider>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="portal/invite/:token" element={<PortalInvite />} />
            <Route path="portal" element={<PortalRoute />}>
              <Route element={<PortalLayout />}>
                <Route index element={<PortalCases />} />
                <Route path="cases/:id" element={<PortalCaseDetail />} />
                <Route path="password" element={<PortalPassword />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route index element={<Overview />} />
                <Route path="cases" element={<CaseRegister />} />
                <Route path="cases/:id" element={<CaseDetail />} />
                <Route path="clients" element={<Clients />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="hearing-diary" element={<HearingDiary />} />
                <Route path="court-notices" element={<CourtNotices />} />
                <Route path="high-court-watch" element={<HighCourtWatch />} />
                <Route path="court-monitoring" element={<CourtMonitoring />} />
                <Route path="court-intelligence" element={<CourtIntelligence />} />
                <Route path="connections" element={<Connections />} />
                <Route path="account-access" element={<AccountAccess />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </CountsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
