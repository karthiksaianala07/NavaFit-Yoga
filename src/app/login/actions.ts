'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, ADMIN_EMAILS } from '@/lib/constants'
import { headers } from 'next/headers'

export async function loginWithOTP(formData: FormData) {
    const email = formData.get('email') as string
    const supabase = await createClient()

    const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
            shouldCreateUser: true,
        },
    })

    if (error) {
        return redirect(`${ROUTES.login}?message=${encodeURIComponent(error.message || 'Could not send verification code')}`)
    }

    return redirect(`${ROUTES.login}?email=${encodeURIComponent(email)}&verify=true`)
}

export async function verifyOTP(formData: FormData) {
    const email = formData.get('email') as string
    const token = formData.get('token') as string
    const supabase = await createClient()

    const { error } = await supabase.auth.verifyOtp({
        email,
        token: token.trim(),
        type: 'email',
    })

    if (error) {
        return redirect(`${ROUTES.login}?email=${encodeURIComponent(email)}&verify=true&message=${encodeURIComponent(error.message || 'Invalid OTP. Please try again.')}`)
    }

    if (ADMIN_EMAILS.includes(email.toLowerCase())) {
        return redirect(ROUTES.admin)
    }

    return redirect(ROUTES.dashboard)
}

export async function loginWithGoogle() {
    const supabase = await createClient()
    // Explicit environment defaults have precedence over potentially faulty proxy headers
    const origin = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || (await headers()).get('origin')

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${origin}/auth/callback`,
        },
    })

    if (error) {
        return redirect(`${ROUTES.login}?message=Could not authenticate user`)
    }

    if (data.url) {
        redirect(data.url)
    }
}
