import { useNavigate } from "react-router-dom";
import Icon from "../common/Icon";
import { generateRoomCode } from "../../utils/roomCode";

const STEPS = [
  {
    title: "Create or enter a code",
    body: "Generate a secure room code or receive an invite link from your team leader or peer.",
  },
  {
    title: "Connect in one click",
    body: "Grant browser camera and microphone permissions with our instant green-room preview check.",
  },
  {
    title: "Collaborate in realtime",
    body: "Enjoy high-definition screensharing, live text chat, reactions, and seamless audio clarity.",
  },
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <section
      id="how-it-works"
      className="mb-16 scroll-mt-24 rounded-3xl bg-surface-container-low p-6 sm:p-12">
      <div className="mb-8 max-w-3xl">
        <span className="font-mono text-[12px] font-bold uppercase tracking-wider text-primary">
          Frictionless Experience
        </span>
        <h2 className="mt-1 text-headline-lg-mobile text-on-surface sm:text-headline-lg">
          Start or join a room in 3 effortless steps
        </h2>
        <p className="mt-2 text-body-lg text-on-surface-variant">
          No complex installers, no background services, no calendar sync
          delays.
        </p>
      </div>

      <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li
            key={s.title}
            className="flex flex-col rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-title-md text-on-primary-fixed">
              {i + 1}
            </span>
            <h3 className="mb-1 text-headline-sm text-on-surface">{s.title}</h3>
            <p className="text-body-md text-on-surface-variant">{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl bg-primary p-6 text-on-primary shadow-md sm:flex-row">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10">
            <Icon name="rocket_launch" size={28} />
          </div>
          <div>
            <h3 className="text-title-md">
              Ready to test the quality right now?
            </h3>
            <p className="text-body-md text-on-primary-container">
              Create a free account to host. Guests can join with just a code.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate("/auth?mode=register")}
          className="w-full whitespace-nowrap rounded-xl bg-surface-container-lowest px-6 py-3 text-center text-title-md text-primary shadow transition-colors hover:bg-surface-container-low sm:w-auto">
          Sign up to host a meeting
        </button>
      </div>
    </section>
  );
}
