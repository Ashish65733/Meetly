import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { extractRoomCode, isValidRoomCode } from "../../utils/roomCode";
import Icon from "../common/Icon";

// Closing banner. Signed in -> go to the Dashboard to launch a meeting.
// Visitor -> sign up, or join straight away with a meeting code.
export default function AboutCta() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const join = (e) => {
    e.preventDefault();
    const code = extractRoomCode(value);
    if (!isValidRoomCode(code))
      return setError("Enter a valid meeting code or invite link.");
    navigate(`/room/${code}`);
  };

  return (
    <section className="rounded-2xl bg-primary p-6 text-on-primary shadow-md sm:p-10">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
          <Icon name="rocket_launch" size={28} />
        </span>

        {isAuthenticated ? (
          <>
            <h2 className="text-headline-md">Ready to meet?</h2>
            <p className="text-body-lg text-on-primary-container">
              Launch a meeting from your Dashboard in one click.
            </p>
            <Link
              to="/dashboard"
              className="inline-flex h-11 items-center rounded-xl bg-surface-container-lowest px-6 text-title-md text-primary shadow transition-colors hover:bg-surface-container-low">
              Go to Dashboard
            </Link>
          </>
        ) : (
          <>
            <h2 className="text-headline-md">Start your first meeting</h2>
            <p className="text-body-lg text-on-primary-container">
              Create a free account to host, or join a call right now with a
              meeting code.
            </p>
            <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
              <Link
                to="/auth?mode=register"
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest px-6 text-title-md text-primary shadow transition-colors hover:bg-surface-container-low">
                Sign up free
              </Link>
              <form onSubmit={join} noValidate className="flex flex-1 gap-2">
                <label htmlFor="about-code" className="sr-only">
                  Meeting code
                </label>
                <input
                  id="about-code"
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    setError("");
                  }}
                  placeholder="Meeting code"
                  autoComplete="off"
                  className="h-11 min-w-0 flex-1 rounded-xl bg-white/10 px-4 text-body-md text-on-primary placeholder:text-on-primary/60 focus:outline-none focus:ring-2 focus:ring-white/60"
                />
                <button
                  type="submit"
                  className="h-11 rounded-xl border border-white/40 px-5 text-label-lg text-on-primary hover:bg-white/10">
                  Join
                </button>
              </form>
            </div>
            {error && (
              <p role="alert" className="text-body-sm text-on-primary">
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
