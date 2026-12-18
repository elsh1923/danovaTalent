"use client";

import { useActionState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { FormState } from "@/app/staff/actions";
import { LEAD_STATUSES } from "@/lib/staff-shared";
import { staffInput, staffLabel } from "./ui";

/** Shared status + internal-notes form for lead-backed staff detail pages. */
export function LeadStatusForm({
  id,
  status,
  notes,
  actionFn,
  notesAvailable = true,
  placeholder,
}: {
  id: string;
  status: string;
  notes: string;
  actionFn: (prev: FormState, form: FormData) => Promise<FormState>;
  notesAvailable?: boolean;
  placeholder: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(actionFn, undefined);
  return (
    <form action={action} className="mt-4 grid gap-4">
      <input type="hidden" name="id" value={id} />
      <fieldset>
        <legend className={staffLabel}>Status</legend>
        <div className="grid grid-cols-2 gap-2">
          {LEAD_STATUSES.map((s) => (
            <label key={s.key} className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold">
              <input type="radio" name="status" value={s.key} defaultChecked={s.key === status} className="sr-only" />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="staff_notes" className={staffLabel}>Internal notes</label>
        <textarea id="staff_notes" name="staff_notes" defaultValue={notes} rows={5} maxLength={4000} disabled={!notesAvailable}
          placeholder={notesAvailable ? placeholder : "Available after the database update"}
          className={`${staffInput} min-h-[120px] py-3 disabled:bg-slate-50`} />
      </div>
      {state?.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-navy btn-press min-h-11 rounded-xl px-5 disabled:opacity-70">
          {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save
        </button>
        <p role="status" aria-live="polite" className="inline-flex items-center gap-1.5 text-sm text-emerald-700">{state?.ok && !pending && <><Check size={16} aria-hidden /> {state.ok}</>}</p>
      </div>
    </form>
  );
}
