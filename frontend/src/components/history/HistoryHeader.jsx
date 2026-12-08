import Icon from "../common/Icon";

export default function HistoryHeader({
  onNewMeeting,
  onExport,
  exporting,
  canExport,
  exportError,
}) {
  return (
    <div className="rounded-xl bg-surface-container-lowest p-5 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-headline-md text-on-surface">Meeting history</h1>
          <p className="mt-0.5 text-body-md text-on-surface-variant">
            Every room you started or joined while signed in. Rejoin with one
            click.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            disabled={!canExport || exporting}
            className="flex items-center gap-1.5 rounded-lg bg-surface-container px-4 py-2 text-label-md text-on-surface shadow-sm transition-colors hover:bg-surface-container-high disabled:opacity-50">
            <Icon name={exporting ? "hourglass_empty" : "download"} size={18} />
            {exporting ? "Exporting…" : "Export CSV"}
          </button>
          <button
            type="button"
            onClick={onNewMeeting}
            className="flex items-center gap-2 rounded-full bg-primary-container px-5 py-2 text-label-md font-semibold text-on-primary shadow-md transition-all hover:bg-primary active:scale-95">
            <Icon name="add_circle" size={18} />
            New meeting
          </button>
        </div>
      </div>
      {exportError && (
        <p role="alert" className="mt-3 text-body-sm text-error">
          {exportError}
        </p>
      )}
    </div>
  );
}
