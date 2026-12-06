import VideoTile from "./VideoTile";

// Before joining: pick a name, check yourself in the preview, press Join.
export default function Lobby({
  code,
  username,
  onUsernameChange,
  stream,
  ready,
  camOn,
  micOn,
  onToggleCamera,
  onToggleMic,
  onJoin,
}) {
  const canJoin = ready && username.trim().length > 0;

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-5 px-4 py-8">
      <div>
        <h1 className="text-headline-md text-on-surface">Ready to join?</h1>
        <p className="text-body-md text-on-surface-variant">
          Room <span className="font-mono">{code}</span>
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

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (canJoin) onJoin();
        }}>
        <input
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
          placeholder="Your name"
          aria-label="Your name"
          className="h-10 flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container/30"
        />
        <button
          type="submit"
          disabled={!canJoin}
          className="rounded-lg bg-primary-container px-5 text-label-lg text-on-primary hover:bg-primary disabled:opacity-60">
          {ready ? "Join" : "Starting camera…"}
        </button>
      </form>
    </div>
  );
}
