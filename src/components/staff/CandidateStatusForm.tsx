"use client";

import { updateCandidate } from "@/app/staff/actions";
import { LeadStatusForm } from "./LeadStatusForm";

export function CandidateStatusForm({ id, status, notes }: { id: string; status: string; notes: string }) {
  return (
    <LeadStatusForm
      id={id}
      status={status}
      notes={notes}
      actionFn={updateCandidate}
      placeholder="Screening notes, suitable roles, follow-up… (staff only)"
    />
  );
}
