/** Staff-console constants safe to use in client components. */
export type LeadStatus = "new" | "contacted" | "in_progress" | "closed";
export type PublishStatus = "draft" | "published" | "closed";

export const LEAD_STATUSES: { key: LeadStatus; label: string }[] = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "in_progress", label: "In progress" },
  { key: "closed", label: "Closed" },
];
export type ApplicationStatus = "submitted" | "reviewing" | "shortlisted" | "interview" | "offered" | "deployed" | "not_selected";
export const APPLICATION_STATUSES: { key: ApplicationStatus; label: string }[] = [
  { key: "submitted", label: "New" },
  { key: "reviewing", label: "Reviewing" },
  { key: "shortlisted", label: "Shortlisted" },
  { key: "interview", label: "Interview" },
  { key: "offered", label: "Offered" },
  { key: "deployed", label: "Deployed" },
  { key: "not_selected", label: "Not selected" },
];
export const appRef = (id: string) => `APP-${id.slice(0, 8).toUpperCase()}`;
export const EXPERIENCE_LABEL: Record<string, string> = { lt1: "Under 1 year", "1to2": "1–2 years", "3to5": "3–5 years", "6plus": "6+ years" };
export const PASSPORT_LABEL: Record<string, string> = { yes: "Yes", in_progress: "Applied for it", no: "No" };

export const PUBLISH_STATUSES: { key: PublishStatus; label: string }[] = [
  { key: "draft", label: "Draft" },
  { key: "published", label: "Published" },
  { key: "closed", label: "Closed" },
];
export const INDUSTRY_OPTIONS = [
  { key: "hospitality", label: "Hospitality" },
  { key: "caregiving", label: "Caregiving / Healthcare" },
  { key: "construction", label: "Construction / Technical" },
  { key: "corporate", label: "Corporate / IT" },
  { key: "domestic", label: "Domestic Services" },
] as const;
export const DESTINATION_OPTIONS = [
  { key: "ethiopia", label: "Ethiopia" },
  { key: "uae", label: "UAE" },
  { key: "saudi", label: "Saudi Arabia" },
  { key: "qatar", label: "Qatar" },
  { key: "other", label: "Other international" },
] as const;

/** Country text from the Hire Talent form → destination key. */
export function destinationFromCountry(country: string | null | undefined) {
  const c = (country ?? "").toLowerCase();
  if (c.includes("ethiopia")) return "ethiopia";
  if (c.includes("uae") || c.includes("emirates")) return "uae";
  if (c.includes("saudi")) return "saudi";
  if (c.includes("qatar")) return "qatar";
  return "other";
}


const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Addis_Ababa" });
const fmtDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Addis_Ababa" });
export const formatDateTime = (iso: string | null) => (iso ? fmt.format(new Date(iso)) : "—");
export const formatDate = (iso: string | null) => (iso ? fmtDay.format(new Date(iso)) : "—");

/** Same reference the employer saw on the success screen. */
export const requestRef = (id: string) => `DNV-${id.slice(0, 8).toUpperCase()}`;
export const candidateRef = (id: string) => `REG-${id.slice(0, 8).toUpperCase()}`;

export const industryLabel = (k: string | null) => INDUSTRY_OPTIONS.find((o) => o.key === k)?.label ?? "—";
export const destinationLabel = (k: string | null) => DESTINATION_OPTIONS.find((o) => o.key === k)?.label ?? "—";

/** Column missing → the 0002 migration hasn't been run yet. */
export const isMissingColumn = (e: { code?: string } | null) => !!e && (e.code === "42703" || e.code === "PGRST204");
export const MIGRATION_HINT = "Run supabase/migrations/0002_staff_workflow.sql in the Supabase SQL Editor first.";
