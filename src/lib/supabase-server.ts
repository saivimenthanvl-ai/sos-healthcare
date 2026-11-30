import { cookies } from "next/headers";
import { createServerClient } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";

/**
 * Create a Supabase server client from the Next.js route handler cookie store.
 * Call this inside every API route handler to access authenticated session.
 */
export async function getSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient({
    getAll: () => cookieStore.getAll(),
    setAll: (cookiesToSet) => {
      cookiesToSet.forEach(({ name, value, options }) => {
        cookieStore.set({ name, value, ...(options || {}) });
      });
    },
  });
}

/**
 * Create a privileged Supabase admin client using the service role key.
 * Only use for authorized administrative backend actions (e.g. deleting an auth.users identity).
 */
export function getSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

