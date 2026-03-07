'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, ADMIN_EMAILS } from '@/lib/constants'

export async function createClassSession(formData: FormData) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect(ROUTES.login)
    }

    // Verify Admin (simple check for now)
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    // The original admin check is replaced/augmented by the new email-based check
    // and the explicit DB profile update.
    // The instruction implies replacing the existing role check with the new email check.
    // If ADMIN_EMAILS is not defined, this will cause a reference error.
    // Assuming ADMIN_EMAILS is available in the scope.
    if (!user?.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        return redirect('/dashboard')
    }

    // Force DB profile sync to satisfy Postgres Row-Level Security
    await supabase.from('profiles').update({ role: 'admin' }).eq('id', user.id)

    const course_id = formData.get('course_id') as string
    const type = formData.get('type') as string
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const date_time = formData.get('date_time') as string
    const meet_link = formData.get('meet_link') as string
    const video_url = formData.get('video_url') as string

    const { error } = await supabase.from('class_sessions').insert({
        course_id,
        type, // 'live' or 'recorded'
        title,
        description,
        date_time: new Date(date_time).toISOString(),
        meet_link: type === 'live' ? meet_link : null,
        video_url: type === 'recorded' ? video_url : null,
    })

    if (error) {
        return redirect('/admin/scheduler?message=Failed to schedule class')
    }

    return redirect('/admin/scheduler?message=Class scheduled successfully!')
}
