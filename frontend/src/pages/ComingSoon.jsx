import { Link } from "react-router-dom";
import Icon from "../components/common/Icon";

export default function ComingSoon({ title }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-primary">
        <Icon name="construction" size={28} />
      </span>
      <h1 className="text-headline-md text-on-surface">{title}</h1>
      <p className="text-body-lg text-on-surface-variant">
        This page is coming soon.
      </p>
      <Link
        to="/dashboard"
        className="mt-2 rounded-lg bg-primary-container px-5 py-2 text-label-lg text-on-primary hover:bg-primary">
        Back to dashboard
      </Link>
    </div>
  );
}
