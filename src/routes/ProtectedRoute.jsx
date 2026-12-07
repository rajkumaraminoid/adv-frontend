import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/common/Loader";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="boot"><Loader label="Checking your session..." /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (user.role === "Client") return <Navigate to="/portal" replace />;
  return <Outlet />;
}

export function PortalRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="boot"><Loader label="Checking your session..." /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (user.role !== "Client") return <Navigate to="/" replace />;
  return <Outlet />;
}
