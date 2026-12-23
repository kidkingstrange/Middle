"use client";

import { createClient } from "@/lib/supabase/client";

export function SignOut() {
    return <button type="button" className="link min-h-11 text-ink" onClick={async () => { await createClient().auth.signOut(); window.location.assign("/"); }}>Log out</button>;
}
