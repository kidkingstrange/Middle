import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { db, hasDatabase } from "@/lib/config";

/** Keeps the login fresh and guards the pages that need one. Checkout is open to guests. */
export async function middleware(request: NextRequest) {
    let response = NextResponse.next({ request });
    if (!hasDatabase) return response;

    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        db,
        cookies: {
            getAll: () => request.cookies.getAll(),
            setAll(list) {
                list.forEach(({ name, value }) => request.cookies.set(name, value));
                response = NextResponse.next({ request });
                list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
            },
        },
    });
    const { data: { user } } = await supabase.auth.getUser();
    const { pathname } = request.nextUrl;

    const redirectTo = (path: string, next?: string) => {
        const url = new URL(path, request.url);
        if (next) url.searchParams.set("next", next);
        const redirect = NextResponse.redirect(url);
        response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
        return redirect;
    };

    if (!user && (pathname.startsWith("/admin") || pathname === "/orders")) return redirectTo("/login", pathname);
    if (user && pathname.startsWith("/admin")) {
        const { data } = await supabase.from("customers").select("is_admin").eq("id", user.id).maybeSingle();
        if (!data?.is_admin) return redirectTo("/");
    }
    if (user && ["/login", "/register", "/forgot-password"].includes(pathname)) return redirectTo("/");
    return response;
}

export const config = {
    // Shop pages are the same for everyone, so they skip this and stay fast.
    matcher: ["/admin/:path*", "/orders", "/checkout/:path*", "/login", "/register", "/forgot-password", "/reset-password"],
};
