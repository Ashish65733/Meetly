import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import FullPageSpinner from "../components/common/FullPageSpinner.jsx";
import GateScreen, {
  ghostBtn,
  primaryBtn,
} from "../components/meeting/GateScreen.jsx";
import MeetingRoom from "../components/meeting/MeetingRoom.jsx";
import { useAuth } from "../hooks/useAuth";
import { useRoomStatus } from "../hooks/useRoomStatus";
import { formatDateTime, isPast } from "../utils/time";

// What to show for each way a meeting can be unavailable / over.
const OUTCOMES = {
  unavailable: { icon: "event_busy", title: "Meeting unavailable" },
  ended: { icon: "call_end", title: "Meeting ended" },
  declined: { icon: "block", title: "Request declined", tone: "danger" },
  disconnected: { icon: "wifi_off", title: "Connection lost", tone: "danger" },
};

// ─────────────────────────────────────────────────────────────────────────────
// The door of a meeting. A code is NOT enough to get in: first we ask the
// server if the meeting is live, and only then do we open camera/socket
// (MeetingRoom). When the meeting is over we swap back to a plain message.
// ─────────────────────────────────────────────────────────────────────────────
export default function VideoMeet() {
  const { code: rawCode } = useParams(); // /room/:code
  const code = rawCode.toLowerCase();
  const { isAuthenticated } = useAuth();
  const { status, info, retry } = useRoomStatus(code);
  const [outcome, setOutcome] = useState(null); // set by MeetingRoom when the meeting is over

  const home = (
    <Link to={isAuthenticated ? "/dashboard" : "/"} className={primaryBtn}>
      {isAuthenticated ? "Back to dashboard" : "Back to home"}
    </Link>
  );

  // The meeting ended / you were declined / you got disconnected.
  if (outcome) {
    const view = OUTCOMES[outcome.kind];
    return (
      <GateScreen
        icon={view.icon}
        tone={view.tone}
        title={view.title}
        message={outcome.message}>
        {home}
        {outcome.kind === "disconnected" && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={ghostBtn}>
            Try again
          </button>
        )}
      </GateScreen>
    );
  }

  if (status === "checking") return <FullPageSpinner />;

  if (status === "error") {
    return (
      <GateScreen
        icon="cloud_off"
        tone="danger"
        title="Can't reach Meetly"
        message="Check your connection and try again.">
        <button type="button" onClick={retry} className={primaryBtn}>
          Retry
        </button>
        {home}
      </GateScreen>
    );
  }

  if (status === "unavailable") {
    const waiting = info.state === "not_started";
    // A scheduled meeting visited early: say when it's planned (in the viewer's own time zone).
    const early = waiting && info.scheduledFor && !isPast(info.scheduledFor);
    const name = info.title ? `${info.title}. ` : "";
    return (
      <GateScreen
        spinner={waiting && !early}
        tone={waiting ? "info" : "neutral"}
        icon={
          early ? "event" : info.state === "ended" ? "call_end" : "search_off"
        }
        title={
          early
            ? "This meeting is scheduled"
            : waiting
              ? "Waiting for the host"
              : info.state === "ended"
                ? "Meeting ended"
                : "Meeting not found"
        }
        message={
          early
            ? `${name}It starts ${formatDateTime(info.scheduledFor)}. Keep this page open and we'll let you in once the host starts it.`
            : waiting
              ? `${info.message} We'll let you in the moment it starts.`
              : info.message
        }>
        {home}
      </GateScreen>
    );
  }

  // key={code}: opening a different room always starts from a clean slate.
  return (
    <MeetingRoom key={code} code={code} info={info} onOutcome={setOutcome} />
  );
}
