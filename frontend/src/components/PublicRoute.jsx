import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import FullPageSpinner from "./common/FullPageSpinner";

export default function PublicRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (!isAuthenticated) return <Outlet />;

  const from = location.state?.from;
  const target = from ? `${from.pathname}${from.search ?? ""}` : "/dashboard";
  return <Navigate to={target} replace />;
}
