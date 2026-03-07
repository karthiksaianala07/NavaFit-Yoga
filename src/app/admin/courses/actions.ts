'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ADMIN_EMAILS } from '@/lib/constants'

export async function createCourse(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user?.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        return redirect('/dashboard')
    }

    // Force DB profile sync to satisfy Postgres Row-Level Security
    await supabase.from('profiles').update({ role: 'admin' }).eq('id', user.id)

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const category = formData.get('category') as string
    const duration_weeks = parseInt(formData.get('duration_weeks') as string || '4')
    const total_sessions = parseInt(formData.get('total_sessions') as string || '12')
    const price = parseFloat(formData.get('price') as string || '0')

    const { error } = await supabase
        .from('courses')
        .insert([{
            title,
            description,
            category,
            duration_weeks,
            total_sessions,
            price
        }])

    if (error) {
        return redirect(`/admin/courses?message=${encodeURIComponent(error.message)}`)
    }

    return redirect(`/admin/courses?message=${encodeURIComponent('Course created successfully!')}`)
}
