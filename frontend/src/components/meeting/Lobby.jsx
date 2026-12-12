import Icon from "../common/Icon";
import VideoTile from "./VideoTile";

// Before entering: check yourself in the preview, then press the button.
//   host           -> "Start meeting"   (the meeting goes live)
//   guest          -> "Ask to join"     (the host has to admit you)
//   logged-in user -> "Join now"
export default function Lobby({
  code,
  username,
  onUsernameChange,
  nameLocked,
  isHost,
  needsApproval,
  joining,
  error,
  stream,
  ready,
  camOn,
  micOn,
  onToggleCamera,
  onToggleMic,
  onJoin,
}) {
  const canJoin = ready && !joining && username.trim().length > 0;
  const action = isHost
    ? "Start meeting"
    : needsApproval
      ? "Ask to join"
      : "Join now";

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-4 py-8">
      <div>
        <h1 className="text-headline-md text-on-surface">
          {isHost ? "Ready to start?" : "Ready to join?"}
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Room <span className="font-mono">{code}</span>
          {!isHost && needsApproval && " · The host will need to let you in."}
        </p>
      </div>

      <VideoTile stream={stream} label="Preview" muted mirrored />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onToggleCamera}
          className="rounded-lg border border-outline-variant px-4 py-2 text-label-lg">
          Camera: {camOn ? "On" : "Off"}
        </button>
        <button
          type="button"
          onClick={onToggleMic}
          className="rounded-lg border border-outline-variant px-4 py-2 text-label-lg">
          Mic: {micOn ? "On" : "Off"}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-error-container px-3 py-2 text-body-sm text-error">
          <Icon name="error" size={16} />
          {error}
        </p>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (canJoin) onJoin();
        }}>
        <input
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
          readOnly={nameLocked}
          maxLength={40}
          placeholder="Your name"
          aria-label="Your name"
          className="h-10 flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md read-only:bg-surface-container read-only:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary-container/30"
        />
        <button
          type="submit"
          disabled={!canJoin}
          className="rounded-lg bg-primary-container px-5 text-label-lg text-on-primary hover:bg-primary disabled:opacity-60">
          {!ready ? "Starting camera…" : joining ? "Connecting…" : action}
        </button>
      </form>
    </div>
  );
}
