import AboutCta from "../components/about/AboutCta";
import DeveloperCard from "../components/about/DeveloperCard";
import Icon from "../components/common/Icon";

const FEATURES = [
  {
    icon: "videocam",
    title: "HD video calls",
    text: "Up to 6 people in one meeting, with camera and mic controls.",
  },
  {
    icon: "screen_share",
    title: "Screen sharing",
    text: "Swap your camera for your screen without restarting the call.",
  },
  {
    icon: "chat",
    title: "In-call chat",
    text: "Messages go through the server, and latecomers see the history.",
  },
  {
    icon: "meeting_room",
    title: "Waiting room",
    text: "Guests wait outside until the host lets them in.",
  },
  {
    icon: "event",
    title: "Schedule ahead",
    text: "Plan a meeting with a title and time, then edit or cancel it before it starts.",
  },
  {
    icon: "calendar_add_on",
    title: "Add to calendar",
    text: "Send a scheduled meeting to Google Calendar or download it as an .ics file.",
  },
  {
    icon: "schedule",
    title: "Your own time zone",
    text: "Times show in your browser's time zone, so everyone sees their local time.",
  },
  {
    icon: "history",
    title: "Meeting history",
    text: "Every meeting you hosted or joined, searchable and exportable.",
  },
  {
    icon: "manage_accounts",
    title: "Profile and settings",
    text: "Change your name or password, and choose whether camera and mic start on.",
  },
];

const STEPS = [
  {
    n: 1,
    title: "Host creates",
    text: "A logged-in user creates a meeting and becomes its host.",
  },
  {
    n: 2,
    title: "Server signals",
    text: "Socket.IO only passes small handshake messages between browsers.",
  },
  {
    n: 3,
    title: "Browsers connect",
    text: "WebRTC links every pair of browsers directly, so video never goes through our server.",
  },
];

const STACK = [
  "React",
  "Vite",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "MongoDB",
  "Socket.IO",
  "WebRTC",
];

export default function About() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="space-y-3 text-center">
        <h1 className="text-headline-lg-mobile text-on-surface sm:text-headline-lg">
          About Meetly
        </h1>
        <p className="mx-auto max-w-2xl text-body-lg text-on-surface-variant">
          Meetly is a Zoom-style video meeting app built from scratch with the
          MERN stack and WebRTC. It's a learning project that works end to end:
          sign up, host, invite, wait, admit, talk.
        </p>
      </header>

      <section aria-labelledby="features-title" className="space-y-4">
        <h2 id="features-title" className="text-headline-sm text-on-surface">
          What it does
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-high text-primary">
                <Icon name={f.icon} size={22} />
              </span>
              <h3 className="mt-3 text-title-md text-on-surface">{f.title}</h3>
              <p className="mt-1 text-body-md text-on-surface-variant">
                {f.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-title" className="space-y-4">
        <h2 id="how-title" className="text-headline-sm text-on-surface">
          How it works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-xl bg-surface-container-low p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-container text-label-lg text-on-primary">
                {s.n}
              </span>
              <h3 className="mt-3 text-title-md text-on-surface">{s.title}</h3>
              <p className="mt-1 text-body-md text-on-surface-variant">
                {s.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="stack-title" className="space-y-3">
        <h2 id="stack-title" className="text-headline-sm text-on-surface">
          Built with
        </h2>
        <ul className="flex flex-wrap gap-2">
          {STACK.map((t) => (
            <li
              key={t}
              className="rounded-full bg-surface-container-high px-3.5 py-1.5 text-label-md text-on-surface">
              {t}
            </li>
          ))}
        </ul>
      </section>

      <DeveloperCard />
      <AboutCta />
    </div>
  );
}
