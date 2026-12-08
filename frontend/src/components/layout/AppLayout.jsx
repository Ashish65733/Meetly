import { Outlet } from "react-router-dom";
import AppHeader from "./AppHeader";

// Shell for every signed-in page: header on top, page content, slim footer.
export default function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-outline-variant/30 px-4 py-4 text-center text-body-sm text-on-surface-variant">
        © {new Date().getFullYear()} Meetly · Peer-to-peer video meetings over
        WebRTC
      </footer>
    </div>
  );
}
