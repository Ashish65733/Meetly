import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { activityService } from "../api/activityService";
import HistoryFilters from "../components/history/HistoryFilters";
import HistoryHeader from "../components/history/HistoryHeader";
import HistoryList from "../components/history/HistoryList";
import { useActivity } from "../hooks/useActivity";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { downloadCsv } from "../utils/exportCsv";
import { useStartMeeting } from "../hooks/useStartMeeting";
import { getErrorMessage } from "../utils/validators";
import { formatStamp, tzLabel } from "../utils/time";

export default function History() {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const [search, setSearch] = useState("");
  const [range, setRange] = useState("all");
  const [sort, setSort] = useState("newest");
  const [role, setRole] = useState(""); // "" = all
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  // Wait until typing pauses before asking the server.
  const q = useDebouncedValue(search.trim(), 300);
  const filters = { q, role, range, sort };
  const activity = useActivity(filters);

  const hasFilters = Boolean(q || role || range !== "all");

  // Ctrl/Cmd+K focuses the search box.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const clearFilters = () => {
    setSearch("");
    setRange("all");
    setRole("");
  };

  const openRoom = (code) => navigate(`/room/${code}`);
  const newMeeting = useStartMeeting(); // creates the room on the server, then opens it

  // Export fetches EVERY page that matches the current filters, not just what is on screen.
  const exportAll = async () => {
    setExporting(true);
    setExportError("");
    try {
      const rows = [];
      let page = 1;
      let pages = 1;
      do {
        const { data } = await activityService.list({
          q,
          role,
          range,
          sort,
          page,
          limit: 100,
        });
        rows.push(...data.meetings);
        pages = data.pages;
        page += 1;
      } while (page <= pages);

      downloadCsv(
        `meetly-history-${formatStamp(new Date()).slice(0, 10)}.csv`,
        [`Date (${tzLabel()})`, "Room code", "Role", "Link"],
        rows.map((m) => [
          formatStamp(m.date),
          m.meetingCode,
          m.role,
          `${window.location.origin}/room/${m.meetingCode}`,
        ]),
      );
    } catch (err) {
      setExportError(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <HistoryHeader
        onNewMeeting={() => newMeeting.start()}
        onExport={exportAll}
        exporting={exporting}
        canExport={activity.total > 0}
        exportError={exportError || newMeeting.error}
      />

      <HistoryFilters
        searchRef={searchRef}
        search={search}
        onSearch={setSearch}
        range={range}
        onRange={setRange}
        sort={sort}
        onSort={setSort}
        role={role}
        onRole={setRole}
        counts={activity.counts}
        shown={activity.items.length}
        total={activity.total}
        active={hasFilters || Boolean(search)}
        onClear={clearFilters}
      />

      <HistoryList
        activity={activity}
        hasFilters={hasFilters}
        onClearFilters={clearFilters}
        onRejoin={(item) => openRoom(item.meetingCode, item.role)}
      />
    </div>
  );
}
