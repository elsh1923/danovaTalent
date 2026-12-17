import type { L } from "./homepage";
import type { DestinationKey, IndustryKey } from "./sections";

/**
 * Published vacancies. Intentionally empty: the homepage must never show invented openings.
 * Populate from the ATS (or add verified listings here); the industry explorer reads them
 * through /api/vacancies and shows its empty state until then.
 */
export interface Vacancy {
  id: string;
  title: L;
  industry: IndustryKey;
  destination: Exclude<DestinationKey, "all">;
  location: L;
  contract: L;
  href: string;
}

export const vacancies: Vacancy[] = [];
