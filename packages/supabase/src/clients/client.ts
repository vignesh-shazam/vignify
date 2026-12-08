"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "../types/database";

/**
 * Browser-side Supabase client.
 * Safe to use in Client Components only.
 * Never passes service-role credentials.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
