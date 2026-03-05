'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { ROUTES } from '@/lib/constants'
import { generateAndUploadCertificate } from '@/utils/certificates'

export async function signOut() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    return redirect(ROUTES.login)
}

export async function markVideoAsWatched(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect(ROUTES.login)

    const sessionId = formData.get('session_id') as string
    const courseId = formData.get('course_id') as string

    // 1. Check if already marked
    const { data: existingAttendance } = await supabase
        .from('attendance')
        .select('id')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .eq('session_id', sessionId)
        .single()

    if (!existingAttendance) {
        // 2. Insert Attendance
        await supabase.from('attendance').insert({
            user_id: user.id,
            course_id: courseId,
            session_id: sessionId
        })

        // 3. Recalculate Progress
        // Get total sessions for this course
        const { count: totalSessions } = await supabase
            .from('class_sessions')
            .select('id', { count: 'exact', head: true })
            .eq('course_id', courseId)

        // Get total attended for this course
        const { count: attendedSessions } = await supabase
            .from('attendance')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('course_id', courseId)

        if (totalSessions && attendedSessions) {
            const progress = Math.min(100, Math.floor((attendedSessions / totalSessions) * 100))

            // Update Enrollment Progress
            await supabase.from('enrollments')
                .update({
                    progress_percentage: progress,
                    status: progress === 100 ? 'completed' : 'active',
                    completed_at: progress === 100 ? new Date().toISOString() : null
                })
                .eq('user_id', user.id)
                .eq('course_id', courseId)

            // 4. Generate Certificate if 100%
            if (progress === 100) {
                // Check if certificate already exists
                const { data: existingCert } = await supabase
                    .from('certificates')
                    .select('id')
                    .eq('user_id', user.id)
                    .eq('course_id', courseId)
                    .single()

                if (!existingCert) {
                    // Fetch user and course info for PDF
                    const [profileReq, courseReq] = await Promise.all([
                        supabase.from('profiles').select('full_name').eq('id', user.id).single(),
                        supabase.from('courses').select('title').eq('id', courseId).single()
                    ])

                    const studentName = profileReq.data?.full_name || user.email?.split('@')[0] || 'Student'
                    const courseTitle = courseReq.data?.title || 'Yoga Course'

                    await generateAndUploadCertificate(user.id, courseId, studentName, courseTitle)
                }
            }
        }
    }

    revalidatePath(ROUTES.dashboard)
}

