import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({
                        request,
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, {
                            ...options,
                            domain: options?.domain,
                            httpOnly: options?.httpOnly,
                            maxAge: options?.maxAge,
                            path: options?.path,
                            sameSite: options?.sameSite as "lax" | "strict" | "none" | undefined,
                            secure: options?.secure
                        })
                    )
                },
            },
        }
    )

    // Refresh session if expired
    const { data: { user } } = await supabase.auth.getUser()
    const pathname = request.nextUrl.pathname

    // 1. Check Protected Admin Routes
    if (pathname.startsWith('/admin')) {
        if (!user) {
            // Not logged in -> Redirect to login
            const url = request.nextUrl.clone()
            url.pathname = '/login'
            return NextResponse.redirect(url)
        }

        // Check if the user is an admin from the `customers` table
        const { data: customer } = await supabase
            .from('customers')
            .select('is_admin')
            .eq('id', user.id)
            .single()

        if (!customer?.is_admin) {
            // Logged in but not admin -> Redirect to home
            const url = request.nextUrl.clone()
            url.pathname = '/'
            return NextResponse.redirect(url)
        }
    }

    // 2. Check Customer Protected Routes (Orders, Checkout)
    if (pathname.startsWith('/orders') || pathname.startsWith('/checkout')) {
        if (!user) {
            // Must be logged in to checkout or view orders
            const url = request.nextUrl.clone()
            url.pathname = '/login'
            return NextResponse.redirect(url)
        }
    }

    // 3. Prevent logged-in users from seeing Auth pages
    if (user && (pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/forgot-password'))) {
        const url = request.nextUrl.clone()
        url.pathname = '/' // Redirect to home if they try to access login while already logged in
        return NextResponse.redirect(url)
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - images, icons (public assets)
         * - api (API routes, some might need auth, handled internally)
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api).*)',
    ],
}
