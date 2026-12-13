import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import Icon from "../common/Icon";

const NAV = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Join a room", href: "/#join" },
  { label: "About", href: "/about" },
];

export default function PublicHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Logo />
          <span className="hidden rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm uppercase text-primary sm:inline-block">
            WebRTC
          </span>
        </div>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-label-md text-on-surface-variant transition-colors hover:text-on-surface">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/auth?mode=register"
            className="hidden items-center justify-center rounded-lg px-4 py-2 text-label-md text-on-surface transition-colors hover:bg-surface-container-low sm:inline-flex">
            Register
          </Link>
          <Link
            to="/auth"
            className="inline-flex items-center justify-center rounded-lg bg-primary-container px-5 py-2 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary">
            Login
          </Link>
          <button
            type="button"
            className="ml-1 rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-high md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-outline-variant/30 bg-surface px-4 pb-4 pt-2 md:hidden"
          aria-label="Mobile">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-label-lg text-on-surface hover:bg-surface-container-low">
              {item.label}
            </a>
          ))}
          <Link
            to="/auth?mode=register"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-3 text-label-lg text-on-surface hover:bg-surface-container-low">
            Register
          </Link>
        </nav>
      )}
    </header>
  );
}
