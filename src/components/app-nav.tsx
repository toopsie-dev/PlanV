"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, History, LayoutDashboard, Settings, Sparkles } from "lucide-react";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/templates", label: "Templates", icon: ClipboardList },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden space-y-1.5 md:flex md:flex-col" aria-label="Main navigation">
      {links.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              active
                ? "bg-emerald-400/10 text-emerald-300 ring-1 ring-inset ring-emerald-400/20"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className={`size-4.5 shrink-0 transition ${active ? "text-emerald-300" : "text-slate-500 group-hover:text-white"}`} />
            <span>{label}</span>
            {active && <span className="ml-auto size-1.5 rounded-full bg-emerald-400" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      aria-label="Mobile navigation"
    >
      {links.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-medium transition ${
              active ? "text-emerald-700" : "text-slate-500"
            }`}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function UpgradeNote() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <Sparkles className="mb-2 size-4 text-emerald-300" />
      <p className="text-sm font-medium text-white">Small steps, real progress.</p>
      <p className="mt-1 text-xs leading-5 text-slate-400">
        Complete one item at a time. Your history is saved automatically.
      </p>
    </div>
  );
}
