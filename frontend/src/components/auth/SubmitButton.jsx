export default function SubmitButton({ loading, children, loadingText, disabled = false }) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary-container text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/40 border-t-on-primary motion-reduce:animate-none" />
      )}
      {loading ? loadingText : children}
    </button>
  );
}
