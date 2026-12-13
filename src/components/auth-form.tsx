"use client";

import { useActionState } from "react";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { login, setupAccount, type AuthState } from "@/app/actions/auth";

const initialState: AuthState = {};

export function AuthForm({ mode }: { mode: "login" | "setup" }) {
  const [state, formAction, pending] = useActionState(
    mode === "login" ? login : setupAccount,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {mode === "setup" && (
        <div>
          <label className="field-label" htmlFor="name">Your name</label>
          <input className="field" id="name" name="name" autoComplete="name" required maxLength={120} placeholder="Melvin" />
        </div>
      )}
      <div>
        <label className="field-label" htmlFor="email">Email</label>
        <input className="field" id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </div>
      <div>
        <label className="field-label" htmlFor="password">Password</label>
        <input className="field" id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required placeholder="At least 8 characters" />
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
          {state.error}
        </p>
      )}
      <button className="btn-primary w-full py-3" disabled={pending} type="submit">
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
        {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create my planner"}
      </button>
    </form>
  );
}
