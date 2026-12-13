"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><AlertTriangle className="size-6" /></div>
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">The planner could not load this page. Check your database configuration or try again.</p>
        <button onClick={reset} className="btn-primary mt-6"><RotateCcw className="size-4" /> Try again</button>
      </div>
    </main>
  );
}
