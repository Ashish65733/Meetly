const TABS = [
  { id: "login", label: "Sign in" },
  { id: "register", label: "Sign up" },
];

export default function AuthTabs({ mode, onChange }) {
  function onKeyDown(e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      onChange(mode === "login" ? "register" : "login");
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Account"
      onKeyDown={onKeyDown}
      className="relative grid grid-cols-2 rounded-xl bg-surface-container p-1">
      {/* sliding pill */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-surface-container-lowest shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none ${
          mode === "register" ? "translate-x-full" : ""
        }`}
      />
      {TABS.map((t) => {
        const active = mode === t.id;
        return (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls="auth-panel"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={`relative z-10 h-9 rounded-lg text-label-lg transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 ${
              active
                ? "text-primary"
                : "text-on-surface-variant hover:text-on-surface"
            }`}>
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
