import "server-only";
import { createClient } from "@supabase/supabase-js";
import { db } from "@/lib/config";

/** Uses the service role key, which skips every row-level rule. Server code only. */
export function createAdminClient() {
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
        db,
        auth: { autoRefreshToken: false, persistSession: false },
        global: {
            // While rendering a page, React answers repeated identical reads from memory. An order read
            // again after payment must be fresh; passing a signal is the documented way to opt out.
            fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: init?.signal ?? new AbortController().signal }),
        },
    });
}
