'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ADMIN_EMAILS } from '@/lib/constants'

export async function enrollUser(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user?.email || !ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        return redirect('/dashboard')
    }

    const email = (formData.get('email') as string).trim().toLowerCase()
    const course_id = formData.get('course_id') as string

    if (!email || !course_id) {
        return redirect('/admin/enrollments?message=Email and Course ID are required.')
    }

    // 1. Get the user UUID via our secure RPC function
    const { data: studentId, error: studentError } = await supabase.rpc('get_user_id_by_email', {
        lookup_email: email
    })

    if (studentError || !studentId) {
        return redirect('/admin/enrollments?message=User not found. Ensure they have signed in at least once.')
    }

    // 2. Perform the enrollment via the secure RPC function
    const { error: enrollError } = await supabase.rpc('admin_enroll_user', {
        p_user_id: studentId,
        p_course_id: course_id
    })

    if (enrollError) {
        return redirect(`/admin/enrollments?message=Failed to enroll: ${encodeURIComponent(enrollError.message)}`)
    }

    return redirect(`/admin/enrollments?message=Successfully enrolled ${email}!`)
}
