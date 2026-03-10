import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { ROUTES, ADMIN_EMAILS } from '@/lib/constants'

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    // if "next" is in param, use it as the redirect URL
    const next = searchParams.get('next') ?? ROUTES.dashboard

    if (code) {
        const supabase = await createClient()
        const { error, data } = await supabase.auth.exchangeCodeForSession(code)

        if (!error) {
            let redirectTarget = next;

            // Check if user is an admin (Whitelist OR Database Role)
            let isAdmin = false
            if (data?.user?.email && ADMIN_EMAILS.includes(data.user.email.toLowerCase())) {
                isAdmin = true
            } else if (data?.user?.id) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', data.user.id)
                    .single()
                if (profile?.role === 'admin') {
                    isAdmin = true
                }
            }

            if (isAdmin) {
                redirectTarget = ROUTES.admin;
            }

            const isLocalEnv = process.env.NODE_ENV === 'development'
            const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL
            const forwardedHost = request.headers.get('x-forwarded-host')

            // Priority: Local Dev -> Explicit Site URL -> Forwarded Host -> Request Origin
            if (isLocalEnv) {
                return NextResponse.redirect(`${origin}${redirectTarget}`)
            } else if (siteUrl) {
                return NextResponse.redirect(`${siteUrl}${redirectTarget}`)
            } else if (forwardedHost) {
                return NextResponse.redirect(`https://${forwardedHost}${redirectTarget}`)
            } else {
                return NextResponse.redirect(`${origin}${redirectTarget}`)
            }
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${origin}${ROUTES.login}?error=Could not authenticate`)
}
