/** Supabase project settings from .env.local. Both values are public by design. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until .env.local is filled in; callers fall back to demo behaviour. */
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
