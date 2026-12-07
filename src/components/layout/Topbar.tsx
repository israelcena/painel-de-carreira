import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";
import { TopbarSearch } from "./TopbarSearch";

export function Topbar({ user }: { user: string }) {
  const initial = user.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 flex h-12 items-stretch border-b border-line bg-white/85 backdrop-blur-md">
      <Link href="/board" className="flex items-center gap-2 px-3 text-ink sm:px-4">
        <span className="bg-appcena grid size-7 place-items-center rounded-lg text-white">
          <BriefcaseBusiness size={15} strokeWidth={2.4} />
        </span>
        <span className="hidden text-base font-bold tracking-tight sm:block">
          Pro<span className="gradient-text">Move</span>
        </span>
      </Link>

      <div className="flex min-w-0 flex-1 items-center px-3">
        <TopbarSearch />
      </div>

      <div className="flex items-center gap-2 pr-3 text-ink-soft sm:pr-4">
        <span className="hidden text-sm font-semibold md:block">{user}</span>
        <div className="bg-appcena grid size-8 place-items-center rounded-full text-sm font-bold text-white">
          {initial}
        </div>
      </div>
    </header>
  );
}
