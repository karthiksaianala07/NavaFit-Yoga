import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, BRAND_NAME, ADMIN_EMAILS } from '@/lib/constants'
import { enrollUser } from './actions'
import Link from 'next/link'

export default async function AdminEnrollmentsPage({
    searchParams,
}: {
    searchParams: Promise<{ message: string }>
}) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect(ROUTES.login)
    }

    let isAdmin = user.email ? ADMIN_EMAILS.includes(user.email.toLowerCase()) : false;
    if (!isAdmin) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (profile?.role === 'admin') isAdmin = true;
    }

    if (!isAdmin) {
        return redirect(ROUTES.dashboard)
    }

    // Fetch existing courses
    const { data: courses } = await supabase
        .from('courses')
        .select('id, title, price')
        .order('created_at', { ascending: false })

    // Fetch recent active enrollments for the list
    const { data: recentEnrollments } = await supabase
        .from('enrollments')
        .select(`
            id,
            enrolled_at,
            course_id,
            profiles(full_name),
            courses(title)
        `)
        .eq('status', 'active')
        .order('enrolled_at', { ascending: false })
        .limit(15)

    const message = (await searchParams).message

    return (
        <div className="min-h-screen bg-background text-foreground animate-in flex flex-col items-center relative">
            {/* Back to Home Button */}
            <a
                href="/"
                className="absolute top-4 left-4 z-50 flex items-center gap-2 text-xs font-medium text-foreground/70 hover:text-foreground transition-all bg-background/60 hover:bg-background/90 px-3 py-1.5 rounded-full backdrop-blur-md border border-foreground/10 shadow-sm md:hidden lg:flex"
            >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Home
            </a>

            <nav className="w-full flex justify-center border-b border-foreground/10 h-16 bg-background/50 backdrop-blur-md sticky top-0 z-10">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
                    <Link href="/admin" className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2">
                        <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply flex-shrink-0" />
                        <div className="flex flex-col text-left">
                            <span className="font-extrabold text-xl md:text-2xl text-sageGreen leading-none tracking-tight">NavaFit</span>
                            <span className="font-medium text-[10px] md:text-xs text-foreground/70 leading-none tracking-widest uppercase mt-0.5">Yoga</span>
                        </div>
                    </Link>
                    <div className="flex gap-2 md:gap-4 items-center">
                        <Link href="/admin/certificates" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-3 md:px-4 py-2 rounded-full border border-sageGreen/20">
                            Certificates
                        </Link>
                        <Link href="/admin/enrollments" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/20 px-3 md:px-4 py-2 rounded-full border border-sageGreen/40">
                            Enrollments
                        </Link>
                        <Link href="/admin/courses" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-3 md:px-4 py-2 rounded-full border border-sageGreen/20">
                            Courses
                        </Link>
                        <Link href="/admin/scheduler" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-3 md:px-4 py-2 rounded-full border border-sageGreen/20 hidden md:block">
                            Scheduler
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full flex flex-col gap-8 max-w-4xl p-5 mt-8">
                <header>
                    <h1 className="text-2xl font-bold tracking-tight">Manage Enrollments</h1>
                    <p className="text-foreground/60 text-sm mt-1">Grant users access to courses after validating their WhatsApp payments.</p>
                </header>

                {message && (
                    <div className="bg-sageGreen/10 text-sageGreen p-4 rounded-md text-sm font-medium border border-sageGreen/20">
                        {message}
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-8 items-start">
                    {/* Enroll User Form */}
                    <form className="bg-card text-card-foreground border border-foreground/10 p-6 rounded-xl flex flex-col gap-4 shadow-sm">
                        <h2 className="text-lg font-semibold border-b border-foreground/10 pb-2 mb-2">Manually Enroll User</h2>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email" className="text-sm font-semibold">User Email Account</label>
                            <input
                                type="email"
                                name="email"
                                required placeholder="e.g. participant@example.com"
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            />
                            <span className="text-xs text-foreground/40 mt-1">
                                The user must have signed into NavaFit at least once to create their account.
                            </span>
                        </div>

                        <div className="flex flex-col gap-1.5 mt-2">
                            <label htmlFor="course_id" className="text-sm font-semibold">Select Target Course</label>
                            <select
                                name="course_id"
                                required
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            >
                                <option value="">Choose a course...</option>
                                {courses?.map(course => (
                                    <option key={course.id} value={course.id}>
                                        {course.title} (₹{course.price})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            formAction={enrollUser}
                            className="mt-6 bg-sageGreen hover:bg-sageGreen/90 text-white font-medium py-3 rounded-md transition-colors w-full"
                        >
                            Grant Course Access
                        </button>
                    </form>

                    {/* Recent Enrollments List */}
                    <div className="flex flex-col gap-4">
                        <h2 className="text-lg font-semibold">Recent Enrollments</h2>
                        <div className="flex flex-col gap-3">
                            {recentEnrollments && recentEnrollments.length > 0 ? (
                                recentEnrollments.map(enrollment => {
                                    const studentName = (enrollment.profiles as any)?.full_name || 'Anonymous User';
                                    const courseName = (enrollment.courses as any)?.title || 'Unknown Course';
                                    const dateStr = new Date(enrollment.enrolled_at).toLocaleDateString();

                                    return (
                                        <div key={enrollment.id} className="bg-card text-card-foreground border border-foreground/10 p-4 rounded-xl shadow-sm flex flex-col gap-1.5">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold text-sm text-foreground/90 flex-1 pr-2 line-clamp-1">{studentName}</h3>
                                                <span className="bg-sageGreen/10 text-sageGreen text-[10px] font-bold px-2 py-0.5 rounded-md self-start">
                                                    ACTIVE
                                                </span>
                                            </div>
                                            <p className="text-xs text-lavender font-medium line-clamp-1">
                                                {courseName}
                                            </p>
                                            <div className="text-[10px] text-foreground/40 mt-1 uppercase tracking-wider">
                                                Enrolled on {dateStr}
                                            </div>
                                        </div>
                                    )
                                })
                            ) : (
                                <p className="text-sm text-foreground/50 italic">No recent enrollments found.</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
