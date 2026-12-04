import Icon from "../common/Icon";

const STYLES = {
  error: { box: "bg-error-container text-on-error-container", icon: "error" },
  success: { box: "bg-secondary-container/60 text-on-secondary-container", icon: "check_circle" },
};

export default function AuthAlert({ type = "error", children }) {
  if (!children) return null;
  const s = STYLES[type];
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-lg px-3.5 py-2.5 text-body-md ${s.box}`}
    >
      <Icon name={s.icon} size={20} filled className="mt-px shrink-0" />
      <p>{children}</p>
    </div>
  );
}
