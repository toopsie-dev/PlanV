import Link from "next/link";
import { LogOut } from "lucide-react";
import { AppNav, MobileNav, UpgradeNote } from "@/components/app-nav";
import { Logo } from "@/components/logo";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside className="hidden w-full min-w-0 max-w-full bg-slate-950 p-5 md:sticky md:top-0 md:flex md:h-screen md:flex-col md:overflow-x-hidden md:overflow-y-auto">
        <div className="shrink-0 px-2 py-3">
          <Link href="/"><Logo /></Link>
        </div>
        <div className="mt-8 flex-1">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">Workspace</p>
          <AppNav />
        </div>
        <div className="mt-6 shrink-0 space-y-4">
          <UpgradeNote />
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 p-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-emerald-400/15 text-sm font-semibold text-emerald-300">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-500">Personal planner</p>
            </div>
            <form action={logout}>
              <button type="submit" aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <MobileNav />

      <div className="min-w-0 pb-24 md:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/80 px-5 py-4 backdrop-blur md:hidden">
          <Link href="/"><Logo tone="light" showTagline={false} /></Link>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-600">{user.name.split(" ")[0]}</span>
            <form action={logout}>
              <button type="submit" aria-label="Sign out" className="rounded-xl border border-slate-200 p-2 text-slate-500">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
