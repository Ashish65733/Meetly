import Icon from "../common/Icon";

const RANGES = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Past 7 days" },
  { value: "30d", label: "Past 30 days" },
];
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

function Select({ label, value, onChange, options }) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none rounded-lg bg-surface-container-low py-2 pl-3 pr-8 text-label-md text-on-surface shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-container/30">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        name="expand_more"
        size={16}
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant"
      />
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-label-sm transition-colors ${
        active
          ? "bg-primary-container text-on-primary shadow-xs"
          : "bg-surface-container text-on-surface-variant hover:text-on-surface"
      }`}>
      {children}
    </button>
  );
}

export default function HistoryFilters({
  searchRef,
  search,
  onSearch,
  range,
  onRange,
  sort,
  onSort,
  role,
  onRole,
  counts,
  shown,
  total,
  active,
  onClear,
}) {
  return (
    <div className="space-y-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Icon
            name="search"
            size={20}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
          />
          <input
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search by room code (e.g. sync-402)"
            aria-label="Search meetings by room code"
            autoComplete="off"
            spellCheck="false"
            className="w-full rounded-lg bg-surface-container-low py-2 pl-10 pr-16 text-body-md text-on-surface shadow-sm transition-all placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container/30"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-outline-variant px-1.5 py-0.5 font-mono text-label-sm text-on-surface-variant sm:block">
            Ctrl K
          </kbd>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            label="Time range"
            value={range}
            onChange={onRange}
            options={RANGES}
          />
          <Select
            label="Sort order"
            value={sort}
            onChange={onSort}
            options={SORTS}
          />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip active={role === ""} onClick={() => onRole("")}>
            All meetings ({counts.all})
          </Chip>
          <Chip active={role === "hosted"} onClick={() => onRole("hosted")}>
            Hosted by me ({counts.hosted})
          </Chip>
          <Chip active={role === "joined"} onClick={() => onRole("joined")}>
            Joined ({counts.joined})
          </Chip>
        </div>

        <div
          className="flex items-center gap-3 text-label-sm text-on-surface-variant"
          aria-live="polite">
          <span>
            Showing{" "}
            <strong className="font-semibold text-on-surface">{shown}</strong>{" "}
            of {total}
          </span>
          {active && (
            <button
              type="button"
              onClick={onClear}
              className="font-semibold text-primary hover:underline">
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
