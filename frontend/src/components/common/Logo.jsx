import { Link } from "react-router-dom";
import logo from "../../assets/Meetly-LOGO.svg";

export default function Logo({ size = "h-8", showText = true, to = "/" }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-2.5"
      aria-label="Meetly home">
      <img src={logo} alt="" className={`${size} w-auto object-contain`} />
      {showText && (
        <span className="text-headline-sm text-on-surface tracking-tight">
          Meetly
        </span>
      )}
    </Link>
  );
}
