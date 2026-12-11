/**
 * The Supabase project this app talks to. Both values are public by design:
 * the publishable key only grants what row level security allows.
 * Next.js inlines NEXT_PUBLIC_ values at build time, so each one is read by
 * its full name here.
 */
const required = (name: string, value: string | undefined): string => {
  if (!value) {
    throw new Error(
      `${name} is missing. Copy .env.example to .env.local and fill it in.`,
    );
  }
  return value;
};

export const supabaseEnv = () => ({
  url: required(
    "NEXT_PUBLIC_SUPABASE_URL",
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  ),
  publishableKey: required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
});
