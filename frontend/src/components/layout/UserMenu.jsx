import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Icon from "../common/Icon";

const itemClass =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-body-md text-on-surface transition-colors hover:bg-surface-container-low focus:outline-none focus-visible:bg-surface-container-low";

// Avatar button + dropdown (Profile, Settings, Logout). Click-driven so it works
// with keyboard and touch; closes on outside click and on Escape.
export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const initial = (user?.name || user?.username || "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) =>
      !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition-colors hover:bg-surface-container-low lg:pr-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-label-lg text-on-primary">
          {initial}
        </span>
        <span className="hidden min-w-0 flex-col text-left leading-tight lg:flex">
          <span className="max-w-40 truncate text-label-md text-on-surface">
            {user?.name}
          </span>
          <span className="max-w-40 truncate text-label-sm font-medium text-on-surface-variant">
            @{user?.username}
          </span>
        </span>
        <Icon
          name="expand_more"
          size={18}
          className="hidden text-on-surface-variant lg:block"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl bg-surface-container-lowest p-1.5 shadow-lg ring-1 ring-outline-variant/40">
          <p className="truncate px-3 pb-1.5 pt-1 text-label-sm text-on-surface-variant lg:hidden">
            @{user?.username}
          </p>
          <Link
            role="menuitem"
            to="/profile"
            onClick={() => setOpen(false)}
            className={itemClass}>
            <Icon name="person" size={20} className="text-on-surface-variant" />
            Profile
          </Link>
          <Link
            role="menuitem"
            to="/settings"
            onClick={() => setOpen(false)}
            className={itemClass}>
            <Icon
              name="settings"
              size={20}
              className="text-on-surface-variant"
            />
            Settings
          </Link>
          <div className="my-1 border-t border-outline-variant/40" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className={`${itemClass} text-error hover:bg-error-container/40`}>
            <Icon name="logout" size={20} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
