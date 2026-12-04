import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Logo from "../components/common/Logo";
import AuthMarketingPanel from "../components/auth/AuthMarketingPanel";
import AuthTabs from "../components/auth/AuthTabs";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";

export default function Authentication() {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "register" ? "register" : "login";
  // Set after a successful sign-up so the sign-in form opens ready to use.
  const [registered, setRegistered] = useState({ username: "", message: "" });

  const setMode = (next) => {
    setRegistered({ username: "", message: "" });
    setParams(next === "register" ? { mode: "register" } : {}, {
      replace: true,
    });
  };

  const handleRegistered = (username) => {
    setRegistered({
      username,
      message: "Account created. Sign in to continue.",
    });
    setParams({}, { replace: true });
  };

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-2">
      <AuthMarketingPanel />

      <main className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Logo />
          <Link
            to="/"
            className="text-label-md text-on-surface-variant hover:text-on-surface">
            Back to home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-6 shadow-sm sm:p-8">
            <h1 className="text-headline-md text-on-surface">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mb-6 mt-1 text-body-md text-on-surface-variant">
              {mode === "login"
                ? "Sign in to start or rejoin a meeting."
                : "It takes less than a minute."}
            </p>

            <AuthTabs mode={mode} onChange={setMode} />

            <div
              id="auth-panel"
              role="tabpanel"
              aria-labelledby={`tab-${mode}`}
              className="mt-6">
              {mode === "login" ? (
                <LoginForm
                  key={registered.username || "login"}
                  defaultUsername={registered.username}
                  notice={registered.message}
                />
              ) : (
                <RegisterForm onRegistered={handleRegistered} />
              )}
            </div>

            <p className="mt-6 text-center text-body-md text-on-surface-variant">
              Just have a room code?{" "}
              <Link
                to="/#join"
                className="text-label-lg text-primary hover:underline">
                Join as guest
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
