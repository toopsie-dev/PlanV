import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="card max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><Compass className="size-6" /></div>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500">The checklist or page you’re looking for doesn’t exist.</p>
        <Link href="/" className="btn-primary mt-6">Back to dashboard</Link>
      </div>
    </main>
  );
}
