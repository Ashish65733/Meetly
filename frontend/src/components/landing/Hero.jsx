import { Link } from "react-router-dom";
import Icon from "../common/Icon";
import QuickJoinInput from "../deshboard/QuickJoinInput.jsx";
import CallMockup from "./CallMockup";

const TRUST = [
  { icon: "check_circle", text: "No credit card required" },
  { icon: "devices", text: "No downloads needed" },
  { icon: "lock", text: "DTLS-SRTP encrypted media" },
];

export default function Hero() {
  return (
    <section className="mb-24 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="flex flex-col items-start lg:col-span-6">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary-fixed px-3.5 py-1.5 text-on-primary-fixed shadow-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
          <span className="text-label-sm uppercase tracking-wide">
            WebRTC Peer-to-Peer &amp; Socket.IO Powered
          </span>
        </div>

        <h1 className="mb-4 text-balance text-display-mobile tracking-tight text-on-surface sm:text-display">
          Seamless video meetings for modern teams
        </h1>

        <p className="mb-8 max-w-xl text-body-lg leading-relaxed text-on-surface-variant">
          Crystal clear browser-based video conferencing with zero downloads,
          instant room codes, and end-to-end reliability.
        </p>

        <div className="mb-6 flex w-full max-w-lg flex-col gap-4">
          <Link
            to="/auth?mode=register"
            className="group inline-flex items-center justify-center gap-2 self-start rounded-xl bg-primary-container px-8 py-3.5 text-title-md text-on-primary shadow-md transition-all duration-200 hover:bg-primary hover:shadow-lg">
            <span>Get Started</span>
            <Icon
              name="arrow_forward"
              size={20}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>

          <div id="join" className="scroll-mt-24">
            <QuickJoinInput
              hint={
                <span className="font-mono text-[12px] text-on-surface-variant">
                  Instant entry • No login required
                </span>
              }
            />
          </div>
        </div>

        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-on-surface-variant">
          {TRUST.map((t) => (
            <li
              key={t.text}
              className="inline-flex items-center gap-1.5 text-label-md">
              <Icon name={t.icon} size={18} className="text-secondary" />
              <span>{t.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-6">
        <CallMockup />
      </div>
    </section>
  );
}
