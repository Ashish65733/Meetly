import { Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FullPageSpinner from "../common/FullPageSpinner";
import AppLayout from "./AppLayout";
import PublicFooter from "./PublicFooter";
import PublicHeader from "./PublicHeader";

// For pages anyone can open (About): signed-in users get the app header and
// pill nav, visitors get the public header and footer.
export default function AdaptiveLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (isAuthenticated) return <AppLayout />;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <PublicHeader />
      <main className="w-full flex-1 pt-16">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
