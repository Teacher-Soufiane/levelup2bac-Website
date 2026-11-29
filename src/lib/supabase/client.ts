import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Supabase client for the browser (used for direct file uploads by admins). */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
