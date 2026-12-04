export default function FullPageSpinner() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-surface"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-primary-container border-t-transparent motion-reduce:animate-none" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
