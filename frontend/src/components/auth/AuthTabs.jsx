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
      className="grid grid-cols-2 gap-1 rounded-xl bg-surface-container p-1"
    >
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
            className={`h-9 rounded-lg text-label-lg transition-colors ${
              active
                ? "bg-surface-container-lowest text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
