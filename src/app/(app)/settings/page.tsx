import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Database, Download, KeyRound, Save, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { saveProfile } from "@/app/actions/planner";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

const timezones = [
  "Asia/Manila",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ success?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <section>
        <p className="text-sm font-medium text-emerald-700">Your planner</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-slate-500">Manage your profile, timezone, reminders, and data backups.</p>
      </section>

      {params.success && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Profile updated successfully.</p>}

      <form action={saveProfile} className="card space-y-5 p-5 sm:p-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-slate-950 text-white"><KeyRound className="size-4.5" /></div>
          <div><h2 className="font-semibold">Profile</h2><p className="text-xs text-slate-500">Your personal planner account details.</p></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="field-label">Name</label>
            <input id="profile-name" name="name" className="field" required maxLength={120} defaultValue={user.name} />
          </div>
          <div>
            <label htmlFor="profile-email" className="field-label">Email</label>
            <input id="profile-email" className="field bg-slate-50" value={user.email} disabled />
          </div>
          <div>
            <label htmlFor="profile-timezone" className="field-label">Timezone</label>
            <select id="profile-timezone" name="timezone" className="field" defaultValue={user.timezone}>
              {timezones.map((timezone) => <option key={timezone} value={timezone}>{timezone.replace("_", " ")}</option>)}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">Used for today’s totals, dates, and recurring reminders.</p>
          </div>
        </div>
        <div className="flex justify-end"><button type="submit" className="btn-primary"><Save className="size-4" /> Save changes</button></div>
      </form>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Download className="size-5" /></div>
          <h2 className="font-semibold">Export your data</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">Download your templates, history, notes, and recurrence rules as JSON.</p>
          <a href="/api/export" download className="btn-secondary mt-4"><Download className="size-4" /> Export JSON</a>
        </div>
        <div className="card p-5">
          <div className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><ShieldCheck className="size-5" /></div>
          <h2 className="font-semibold">Backup recommendation</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">Export your data regularly so you have a recent copy of your planner.</p>
          <Link href="/history" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">Review history →</Link>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold">Connected services</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            { icon: Database, name: "Database", detail: "Neon PostgreSQL" },
            { icon: CalendarClock, name: "Reminders", detail: "Daily scheduled check" },
          ].map(({ icon: Icon, name, detail }) => (
            <div key={name} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
              <Icon className="size-4 text-slate-400" />
              <div><p className="text-xs font-semibold text-slate-700">{name}</p><p className="text-[11px] text-slate-400">{detail}</p></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
