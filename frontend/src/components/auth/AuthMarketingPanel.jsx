import Icon from "../common/Icon";

const POINTS = [
  { icon: "bolt", title: "Join in seconds", body: "Share a room code. No installs, no plugins." },
  { icon: "lock", title: "Peer-to-peer media", body: "Audio and video flow directly between participants over WebRTC." },
  { icon: "groups", title: "Built for small teams", body: "Rooms hold up to 6 people with chat and screen sharing." },
];

export default function AuthMarketingPanel() {
  return (
    <aside className="relative hidden flex-col justify-center overflow-hidden bg-primary-container p-12 text-on-primary lg:flex">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-on-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-primary/50 blur-3xl"
      />
      <div className="relative max-w-md">
        <h2 className="text-display">Meetings that just connect.</h2>
        <p className="mt-4 text-body-lg text-on-primary-container">
          Create a free account to start rooms, rejoin recent calls and keep
          your meeting history in one place.
        </p>
        <ul className="mt-10 space-y-4">
          {POINTS.map((p) => (
            <li
              key={p.title}
              className="flex gap-4 rounded-xl bg-on-primary/10 p-4 backdrop-blur-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-on-primary/15">
                <Icon name={p.icon} size={22} />
              </span>
              <div>
                <p className="text-title-md">{p.title}</p>
                <p className="mt-0.5 text-body-md text-on-primary-container">{p.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
