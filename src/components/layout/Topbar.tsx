import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { TopbarSearch } from "./TopbarSearch";

export function Topbar({ user }: { user: string }) {
  const initial = user.charAt(0).toUpperCase();

  return (
    <header className="bg-topbar sticky top-0 z-40 flex h-12 items-stretch text-white shadow-card">
      <Link href="/board" className="flex items-center gap-2 px-3 sm:px-4">
        <span className="bg-appcena grid size-7 place-items-center rounded-lg ring-1 ring-white/50">
          <BriefcaseBusiness size={15} strokeWidth={2.4} />
        </span>
        <span className="hidden text-base font-bold tracking-tight sm:block">
          ProMove
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 items-center px-3">
        <TopbarSearch />
      </div>

      <div className="flex items-center gap-2 pr-3 sm:pr-4">
        <ThemeToggle />
        <span className="hidden text-sm font-semibold md:block">{user}</span>
        <div className="grid size-8 place-items-center rounded-full bg-white/25 text-sm font-bold">
          {initial}
        </div>
      </div>
    </header>
  );
}
