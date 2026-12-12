import { useState } from "react";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";
import { useStartMeeting } from "../../hooks/useStartMeeting";
import { generateRoomCode } from "../../utils/roomCode";
import Icon from "../common/Icon";

export default function CreateMeetingCard() {
  const [code, setCode] = useState(() => generateRoomCode());
  const { copiedKey, copy } = useCopyToClipboard();
  const { start, busy, error } = useStartMeeting();
  const link = `${window.location.origin}/room/${code}`;

  // The meeting is created on the server first (you become the host); the link
  // only works once you have entered the room.
  const onStart = async () => {
    const result = await start(code);
    if (result.conflict) setCode(generateRoomCode()); // code was taken: show a fresh one
  };

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 lg:col-span-7">
      <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary shadow-md">
            <Icon name="video_call" size={26} />
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1 text-label-sm text-on-surface-variant">
            <Icon name="lock" size={14} className="text-secondary" />
            WebRTC peer-to-peer
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-headline-sm text-on-surface">
            Create a new meeting
          </h2>
          <p className="text-body-md text-on-surface-variant">
            Get a fresh room instantly and share the link. Up to 6 people can
            join.
          </p>
        </div>

        <div className="space-y-3 rounded-lg bg-surface-container-low p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <Icon name="link" size={20} className="shrink-0 text-primary" />
              <div className="flex min-w-0 flex-col">
                <span className="text-label-sm uppercase text-on-surface-variant">
                  Your room link
                </span>
                <span className="truncate font-mono text-body-md font-semibold text-on-surface">
                  {link.replace(/^https?:\/\//, "")}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => copy(link, "link")}
                className="flex items-center gap-1.5 rounded-lg bg-surface-container-lowest px-3.5 py-1.5 text-label-md text-on-surface shadow-sm transition-colors hover:bg-surface-container">
                <Icon
                  name={copiedKey === "link" ? "check" : "content_copy"}
                  size={16}
                  className={copiedKey === "link" ? "text-secondary" : ""}
                />
                <span aria-live="polite">
                  {copiedKey === "link" ? "Copied!" : "Copy link"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCode(generateRoomCode())}
                aria-label="Generate a different room code"
                title="New code"
                className="flex h-8.5 w-9 items-center justify-center rounded-lg bg-surface-container-lowest text-on-surface-variant shadow-sm transition-colors hover:bg-surface-container hover:text-on-surface">
                <Icon name="refresh" size={18} />
              </button>
            </div>
          </div>

          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-on-surface-variant">
            <span className="flex items-center gap-1">
              <Icon name="meeting_room" size={14} className="text-secondary" />
              Code{" "}
              <span className="font-mono font-semibold text-on-surface">
                {code}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Icon name="tune" size={14} className="text-secondary" />
              Set camera and mic in the lobby
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 pt-6">
        {error && (
          <p
            role="alert"
            className="mb-3 flex items-center gap-1.5 text-body-sm text-error">
            <Icon name="error" size={14} />
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={onStart}
          disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-title-md text-on-primary shadow transition-all hover:bg-primary-container active:scale-[0.99] disabled:opacity-70">
          <Icon name="bolt" size={20} />
          {busy ? "Creating meeting…" : "Start instant meeting"}
        </button>
      </div>
    </div>
  );
}
