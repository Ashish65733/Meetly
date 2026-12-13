import Logo from "../common/Logo";
import PillNav from "./PillNav";
import UserMenu from "./UserMenu";

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo to="/dashboard" />

        <PillNav className="hidden md:flex" />

        <UserMenu />
      </div>

      {/* phones: the pill nav moves to its own row and scrolls sideways if needed */}
      <div className="overflow-x-auto px-4 pb-3 md:hidden">
        <PillNav className="flex w-max" />
      </div>
    </header>
  );
}
