import Icon from "../common/Icon";

const FEATURES = [
  {
    icon: "videocam",
    title: "HD Video & Audio",
    body: "Ultra low-latency WebRTC peer-to-peer streaming with dynamic bitrate scaling for stutter-free conversations.",
    tag: "Opus 48kHz Codec",
    tagIcon: "bolt",
    tagColor: "text-primary",
  },
  {
    icon: "shield",
    title: "Secure Meeting Rooms",
    body: "Unique room codes with Socket.IO signaling, token authentication, and strict private peer connections.",
    tag: "Token Protected",
    tagIcon: "lock_clock",
    tagColor: "text-secondary",
  },
  {
    icon: "devices",
    title: "Zero Downloads Needed",
    body: "Runs 100% directly inside Chrome, Safari, Firefox, and Edge across desktop, tablet, and mobile devices.",
    tag: "Pure Web Standards",
    tagIcon: "check",
    tagColor: "text-primary",
  },
  {
    icon: "history",
    title: "Persistent Meeting History",
    body: "Full logging of past sessions, attendee lists, call duration timestamps, and instant one-click rejoin access.",
    tag: "Automated Logs",
    tagIcon: "list_alt",
    tagColor: "text-primary",
  },
];

export default function FeatureGrid() {
  return (
    <section id="features" className="mb-24 scroll-mt-24">
      <div className="mb-8 flex flex-col justify-between md:flex-row md:items-end">
        <div>
          <span className="font-mono text-[12px] font-bold uppercase tracking-wider text-primary">
            Engineered for Reliability
          </span>
          <h2 className="mt-1 text-headline-lg-mobile text-on-surface sm:text-headline-lg">
            Everything you need for fluid remote collaboration
          </h2>
        </div>
        <p className="mt-2 max-w-md text-body-md text-on-surface-variant md:mt-0">
          Powered by modern web standards and peer networks to provide
          sub-second latency without bloated native clients.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <article
            key={f.title}
            className="group flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-6 shadow-sm transition-shadow duration-200 hover:shadow-md">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-primary transition-transform duration-200 group-hover:scale-105">
                <Icon name={f.icon} size={28} />
              </div>
              <h3 className="mb-1 text-title-md text-on-surface">{f.title}</h3>
              <p className="text-body-md leading-relaxed text-on-surface-variant">
                {f.body}
              </p>
            </div>
            <div
              className={`mt-6 flex items-center gap-1 pt-2 text-label-md ${f.tagColor}`}>
              <span>{f.tag}</span>
              <Icon name={f.tagIcon} size={16} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
