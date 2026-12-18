"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { signIn, type FormState } from "@/app/staff/actions";
import { staffInput, staffLabel } from "./ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, undefined);
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-8 grid gap-5">
      <div>
        <label htmlFor="email" className={staffLabel}>Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={staffInput} />
      </div>
      <div>
        <label htmlFor="password" className={staffLabel}>Password</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${staffInput} pe-12`} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute end-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:text-navy">
            {show ? <EyeOff size={18} strokeWidth={1.75} aria-hidden /> : <Eye size={18} strokeWidth={1.75} aria-hidden />}
          </button>
        </div>
      </div>
      {state?.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-navy btn-press min-h-[52px] w-full rounded-xl disabled:opacity-70">
        {pending ? <Loader2 size={17} className="animate-spin" aria-hidden /> : <LogIn size={17} strokeWidth={2} aria-hidden className="text-gold-300" />}
        Sign in
      </button>
    </form>
  );
}
