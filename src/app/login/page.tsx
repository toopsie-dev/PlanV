import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  const userCount = await prisma.user.count();
  const isSetup = userCount === 0;

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 size-96 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-96 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">Plan it. Own it. Win it.</p>
          <h1 className="text-5xl font-semibold leading-tight tracking-tight">
            Your plans, one place.
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-400">
            PlanV is a smart planning system that helps you organize tasks, schedules, and goals in one place.
          </p>
          <div className="mt-8 space-y-3 text-sm text-slate-300">
            {["Reusable checklists for work and home", "Progress you can see at a glance", "Maintenance reminders and complete history"].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 text-emerald-400" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-slate-500">Built for focused personal use.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo tone="light" />
          </div>
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
              {isSetup ? "One-time setup" : "Welcome back"}
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
              {isSetup ? "Create your PlanV account" : "Sign in to PlanV"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {isSetup
                ? "Create your account to start building your own checklists from scratch."
                : "Pick up where you left off and keep your progress moving."}
            </p>
          </div>
          <AuthForm mode={isSetup ? "setup" : "login"} />
          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Your data is private to this planner account.
          </p>
        </div>
      </section>
    </main>
  );
}
