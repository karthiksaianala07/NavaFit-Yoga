import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { ROUTES, ADMIN_EMAILS } from '@/lib/constants'

export async function updateSession(request: NextRequest) {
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
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({
                        request,
                    })
                    cookiesToSet.forEach(({ name, value, options }) => {
                        // Enforce Session cookies
                        const sessionOptions = { ...options }
                        delete sessionOptions.maxAge
                        delete sessionOptions.expires
                        supabaseResponse.cookies.set(name, value, sessionOptions)
                    })
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user && (request.nextUrl.pathname.startsWith(ROUTES.dashboard) || request.nextUrl.pathname.startsWith(ROUTES.admin))) {
        // no user, potentially respond by redirecting the user to the login page
        const url = request.nextUrl.clone()
        url.pathname = ROUTES.login
        return NextResponse.redirect(url)
    }

    let isAdmin = user?.email ? ADMIN_EMAILS.includes(user.email.toLowerCase()) : false;

    // Hardened Fallback: Check database if whitelist fails
    if (!isAdmin && user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single()
        if (profile?.role === 'admin') {
            isAdmin = true
        }
    }

    // Redirect admins away from user dashboard into admin panel
    if (isAdmin && request.nextUrl.pathname.startsWith(ROUTES.dashboard)) {
        const url = request.nextUrl.clone()
        url.pathname = ROUTES.admin
        return NextResponse.redirect(url)
    }

    // Redirect standard users away from admin panel into user dashboard
    if (!isAdmin && user && request.nextUrl.pathname.startsWith(ROUTES.admin)) {
        const url = request.nextUrl.clone()
        url.pathname = ROUTES.dashboard
        return NextResponse.redirect(url)
    }

    // Redirect to proper destination if logged in and trying to access login
    if (user && request.nextUrl.pathname === ROUTES.login) {
        const url = request.nextUrl.clone()
        url.pathname = isAdmin ? ROUTES.admin : ROUTES.dashboard
        return NextResponse.redirect(url)
    }

    return supabaseResponse
}
