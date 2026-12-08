import { useAuth } from "../../hooks/useAuth";
import Icon from "../common/Icon";
import Logo from "../common/Logo";
import PillNav from "./PillNav";

export default function AppHeader() {
  const { user, logout } = useAuth();
  const initial = (user?.name || user?.username || "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo to="/dashboard" />

        <PillNav className="hidden md:flex" />

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 lg:pr-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-label-lg text-on-primary">
              {initial}
            </span>
            <span className="hidden min-w-0 flex-col leading-tight lg:flex">
              <span className="max-w-40 truncate text-label-md text-on-surface">
                {user?.name}
              </span>
              <span className="max-w-40 truncate text-label-sm font-medium text-on-surface-variant">
                @{user?.username}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-label-md text-on-surface-variant transition-colors hover:bg-error-container/40 hover:text-error">
            <Icon name="logout" size={18} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* phones: the pill nav moves to its own row and scrolls sideways if needed */}
      <div className="overflow-x-auto px-4 pb-3 md:hidden">
        <PillNav className="flex w-max" />
      </div>
    </header>
  );
}
