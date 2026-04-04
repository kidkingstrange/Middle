import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Note: This client uses the SERVICE ROLE key and bypasses all RLS policies.
// NEVER use this client on the browser/client-side or expose it to the user.
export function createAdminClient() {
    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            }
        }
    )
}
