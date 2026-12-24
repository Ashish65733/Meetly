import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Icon from "./Icon";

const primaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-label-lg text-on-primary transition-colors hover:bg-primary-container";
const ghostBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-outline-variant px-6 text-label-lg text-on-surface transition-colors hover:bg-surface-container";

// Shared look for the 401 and 404 pages: a big status code, a title, a short
// message and the way out. `children` are extra buttons shown before "Go back".
export default function ErrorPage({ status, icon, title, message, children }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { key } = useLocation();
  const canGoBack = key !== "default"; // "default" = this page was the first one opened

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12 sm:py-20">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon name={icon} size={32} />
        </span>
        <p className="mt-6 text-display-mobile text-primary sm:text-display">
          {status}
        </p>
        <h1 className="mt-2 text-headline-sm text-on-surface">{title}</h1>
        <p className="mt-2 text-body-lg text-on-surface-variant">{message}</p>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
          {children}
          <Link
            to={isAuthenticated ? "/dashboard" : "/"}
            className={children ? ghostBtn : primaryBtn}>
            <Icon name={isAuthenticated ? "dashboard" : "home"} size={20} />
            {isAuthenticated ? "Go to dashboard" : "Back to home"}
          </Link>
          {canGoBack && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={ghostBtn}>
              <Icon name="arrow_back" size={20} />
              Go back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export { primaryBtn as errorPrimaryBtn };
