'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES } from '@/lib/constants'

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

    if (profile?.role !== 'admin') {
        return redirect(ROUTES.dashboard) // unauthorized
    }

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
