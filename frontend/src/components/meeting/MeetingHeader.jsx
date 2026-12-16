import { useElapsed } from "../../hooks/useElapsed";
import Icon from "../common/Icon";

// "Weekly Sync • LIVE 00:14:23 • 3 Participants". The title is the scheduled meeting's
// title when it has one, otherwise the meeting code.
export default function MeetingHeader({ title, count }) {
  const elapsed = useElapsed();
  const people = `${count} ${count === 1 ? "Participant" : "Participants"}`;

  return (
    <header className="flex items-center justify-center gap-2 text-body-md text-white/90 sm:gap-3">
      <span className="max-w-[40vw] truncate font-medium text-white sm:max-w-xs">
        {title}
      </span>
      <span aria-hidden="true" className="text-white/40">
        •
      </span>
      <span className="hidden items-center gap-1.5 rounded bg-tertiary-container px-2 py-0.5 text-label-sm font-bold uppercase text-white sm:inline-flex">
        <span className="h-1.5 w-1.5 rounded-full bg-white" />
        Live
      </span>
      <span className="tabular-nums text-white/70">{elapsed}</span>
      <span aria-hidden="true" className="text-white/40">
        •
      </span>
      <span className="flex items-center gap-1.5 text-white/70">
        <Icon name="group" size={18} className="hidden sm:block" />
        {people}
      </span>
    </header>
  );
}
