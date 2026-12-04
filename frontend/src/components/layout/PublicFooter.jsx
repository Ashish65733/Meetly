import Logo from "../common/Logo";

const LINKS = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
  { label: "System Status", href: "#" },
  { label: "GitHub", href: "https://github.com/Ashish65733/Meetly" },
];

export default function PublicFooter() {
  return (
    <footer className="mt-auto w-full bg-surface-container-lowest shadow-[0_-1px_8px_rgba(0,0,0,0.02)]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
        <div className="flex items-center gap-4">
          <Logo size="h-6" showText={false} />
          <span className="text-body-md text-on-surface-variant">
            © {new Date().getFullYear()} Meetly Inc. All rights reserved.
          </span>
        </div>
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {LINKS.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                {...(l.href.startsWith("http")
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
                className="text-label-md text-on-surface-variant transition-colors hover:text-on-surface">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
