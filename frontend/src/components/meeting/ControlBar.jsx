import Icon from "../common/Icon";

function RoundButton({
  icon,
  label,
  onClick,
  active = true,
  danger = false,
  badge = 0,
  disabled = false,
}) {
  const colors = danger
    ? "bg-tertiary-container text-white hover:bg-tertiary"
    : active
      ? "bg-white/15 text-white hover:bg-white/25"
      : "bg-tertiary-container text-white hover:bg-tertiary"; // off = red, like the design
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors disabled:opacity-40 ${colors}`}>
      <Icon name={icon} size={22} />
      {badge > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-fixed-dim px-1 text-label-sm text-on-surface">
          {badge}
        </span>
      )}
    </button>
  );
}

export default function ControlBar({ media, screen, chat, onLeave, leaveLabel = "Leave" }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-full bg-slate-900/80 px-4 py-2 backdrop-blur">
      <RoundButton
        icon={media.micOn ? "mic" : "mic_off"}
        label={media.micOn ? "Mute" : "Unmute"}
        active={media.micOn}
        disabled={!media.hasMic}
        onClick={media.toggleMic}
      />
      <RoundButton
        icon={media.camOn ? "videocam" : "videocam_off"}
        label={media.camOn ? "Turn camera off" : "Turn camera on"}
        active={media.camOn}
        disabled={!media.hasCamera}
        onClick={media.toggleCamera}
      />
      {screen.canShare && (
        <RoundButton
          icon={screen.isSharing ? "stop_screen_share" : "screen_share"}
          label={screen.isSharing ? "Stop sharing" : "Share screen"}
          onClick={screen.toggleScreenShare}
        />
      )}
      <RoundButton
        icon="chat"
        label="Chat"
        badge={chat.unread}
        onClick={chat.toggleChat}
      />
      <RoundButton icon="call_end" label={leaveLabel} danger onClick={onLeave} />
    </div>
  );
}
