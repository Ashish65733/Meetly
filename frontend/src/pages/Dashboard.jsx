import { useAuth } from "../hooks/useAuth";
import Logo from "../components/common/Logo";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-surface">
      <header className="flex h-16 items-center justify-between border-b border-outline-variant/40 bg-surface-container-lowest px-4 sm:px-8">
        <Logo />
        <button
          type="button"
          onClick={logout}
          className="rounded-lg px-4 py-2 text-label-md text-tertiary hover:bg-error-container/50"
        >
          Log out
        </button>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
        <h1 className="text-headline-lg text-on-surface">
          Hello, {user?.name}
        </h1>
        <p className="mt-2 text-body-lg text-on-surface-variant">
          Signed in as @{user?.username}. The dashboard is coming next.
        </p>
      </main>
    </div>
  );
}
