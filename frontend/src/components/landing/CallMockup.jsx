import Icon from "../common/Icon";

const TILES = [
  {
    name: "Ashish Vankar (Host)",
    initials: "AV",
    gradient: "from-indigo-500 to-violet-700",
    mic: true,
    speaking: true,
  },
  {
    name: "Rutul Arya",
    initials: "RA",
    gradient: "from-sky-500 to-indigo-600",
    mic: true,
  },
  {
    name: "Parth Vaidh",
    initials: "PV",
    gradient: "from-slate-500 to-slate-700",
    mic: false,
  },
  {
    name: "Dhruv Prajapati",
    initials: "DP",
    gradient: "from-emerald-500 to-teal-700",
    mic: true,
    reaction: "👍 +3",
  },
];

function Tile({ tile }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${tile.gradient} shadow-inner ${
        tile.speaking ? "ring-2 ring-secondary-fixed-dim" : ""
      }`}>
      <span className="text-3xl font-semibold tracking-tight text-white/90 sm:text-4xl">
        {tile.initials}
      </span>

      {tile.speaking && (
        <div className="absolute right-2 top-2 flex items-end gap-0.5 rounded bg-black/60 px-1.5 py-1 backdrop-blur-md">
          <span className="h-3 w-0.5 animate-pulse bg-secondary-fixed" />
          <span
            className="h-4 w-0.5 animate-pulse bg-secondary-fixed"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="h-2 w-0.5 animate-pulse bg-secondary-fixed"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      )}

      {tile.reaction && (
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold text-slate-800 shadow">
          {tile.reaction}
        </div>
      )}

      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-black/60 px-2.5 py-1.5 backdrop-blur-md">
        <span className="truncate text-label-sm font-medium text-white">
          {tile.name}
        </span>
        <Icon
          name={tile.mic ? "mic" : "mic_off"}
          size={16}
          className={
            tile.mic ? "text-secondary-fixed" : "text-tertiary-fixed-dim"
          }
        />
      </div>
    </div>
  );
}
function DockButton({ icon, className = "" }) {
  return (
    <span
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-white ${className}`}>
      <Icon name={icon} size={18} />
    </span>
  );
}

// Purely decorative preview of the in-call UI (not interactive).
export default function CallMockup() {
  return (
    <div
      className="relative mt-6 lg:mt-0"
      role="img"
      aria-label="Preview of a Meetly video call with four participants">
      <div className="absolute -left-4 -top-4 z-20 hidden animate-bounce items-center gap-2 rounded-full bg-surface-container-lowest px-3 py-1.5 text-on-surface shadow-md [animation-duration:4s] motion-reduce:animate-none sm:flex">
        <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
        <span className="text-label-sm">⚡ Latency: 18ms (Peer-to-peer)</span>
      </div>

      <div className="absolute -bottom-5 right-6 z-20 hidden items-center gap-2 rounded-xl bg-surface-container-lowest px-3.5 py-2 text-on-surface shadow-lg sm:flex">
        <Icon name="verified_user" size={20} className="text-secondary" />
        <div className="flex flex-col">
          <span className="text-label-sm leading-none">DTLS-SRTP 256-Bit</span>
          <span className="font-mono text-[10px] text-on-surface-variant">
            Encrypted Direct Media
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-2xl bg-inverse-surface p-3 text-inverse-on-surface shadow-2xl sm:p-4">
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-error" />
            <span className="h-3 w-3 rounded-full bg-secondary-container" />
            <span className="h-3 w-3 rounded-full bg-secondary" />
            <span className="ml-2 flex items-center gap-1.5 font-mono text-[12px] text-inverse-on-surface/80">
              <span className="h-2 w-2 animate-ping rounded-full bg-error motion-reduce:animate-none" />
              <span className="font-semibold text-white">Live</span> • Design
              Sync
            </span>
          </div>
          <div className="hidden items-center gap-1.5 rounded bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-inverse-on-surface/90 sm:inline-flex">
            <Icon name="link" size={14} />
            meetly.io/room/sync-402
          </div>
        </div>

        <div className="grid aspect-[4/3] w-full grid-cols-2 gap-2.5 sm:aspect-[16/10]">
          {TILES.map((t) => (
            <Tile key={t.name} tile={t} />
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-800/80 px-4 py-2 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <DockButton icon="mic" />
            <DockButton icon="videocam" />
          </div>
          <div className="flex items-center gap-2">
            <DockButton icon="present_to_all" />
            <DockButton icon="chat_bubble" />
            <DockButton icon="mood" className="hidden sm:flex" />
          </div>
          <span className="flex items-center gap-1.5 rounded-lg bg-tertiary-container px-3.5 py-1.5 text-label-md text-on-tertiary shadow">
            <Icon name="call_end" size={16} />
            <span className="hidden sm:inline">Leave</span>
          </span>
        </div>
      </div>
    </div>
  );
}
