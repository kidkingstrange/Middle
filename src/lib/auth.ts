import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { hasDatabase } from "./config";

export async function isAdmin() {
    if (!hasDatabase) return false;
    const db = createClient();
    // getUser checks the token with Supabase; getSession only trusts the cookie.
    const { data: { user } } = await db.auth.getUser();
    if (!user) return false;
    const { data } = await db.from("customers").select("is_admin").eq("id", user.id).maybeSingle();
    return data?.is_admin === true;
}

export async function requireAdmin() {
    if (!(await isAdmin())) redirect("/login?next=/admin");
    return createClient();
}
