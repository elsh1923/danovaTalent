// Links the Supabase CLI to the project named in .env.local, so nobody has to
// copy the project id by hand. The CLI asks for the database password itself.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const url = env.match(/^NEXT_PUBLIC_SUPABASE_URL=(.*)$/m)?.[1]?.trim() ?? "";
const ref = url.match(/^https:\/\/([a-z0-9]{20})\.supabase\.co/)?.[1];
if (!ref) {
  console.error("Could not find the project id in NEXT_PUBLIC_SUPABASE_URL (.env.local).");
  process.exit(1);
}
const r = spawnSync("npx", ["supabase", "link", "--project-ref", ref], { stdio: "inherit", shell: true });
process.exit(r.status ?? 1);
