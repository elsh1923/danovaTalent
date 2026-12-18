"use client";

import { updateRequest } from "@/app/staff/actions";
import { LeadStatusForm } from "./LeadStatusForm";

export function RequestStatusForm({ id, status, notes, notesAvailable }: { id: string; status: string; notes: string; notesAvailable: boolean }) {
  return (
    <LeadStatusForm
      id={id}
      status={status}
      notes={notes}
      actionFn={updateRequest}
      notesAvailable={notesAvailable}
      placeholder="Calls, agreed terms, next steps… (staff only)"
    />
  );
}
