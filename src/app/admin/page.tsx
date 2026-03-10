import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BRAND_NAME, ROUTES, ADMIN_EMAILS } from '@/lib/constants'

export default async function AdminAnalyticsPage() {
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

    // Self-heal the database: Ensure the admin has the correct Postgres 'role'
    // to satisfy all Row-Level Security (RLS) constraints for courses and class_sessions.
    await supabase.from('profiles').upsert({ id: user.id, role: 'admin' })

    // --- Analytics Fetching ---

    // 1. Total Students
    const { count: studentCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

    // 2. Total Enrollments
    const { count: enrollmentCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true });

    // 3. Total Certificates Issued
    const { count: certificateCount } = await supabase
        .from('certificates')
        .select('*', { count: 'exact', head: true });

    // 4. Total Hosted Sessions
    const { count: sessionCount } = await supabase
        .from('class_sessions')
        .select('*', { count: 'exact', head: true });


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
                        <Link href="/admin/enrollments" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-3 md:px-4 py-2 rounded-full border border-sageGreen/20 hidden sm:block">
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

            <main className="flex-1 w-full flex flex-col gap-10 max-w-5xl p-5 mt-8">
                <header>
                    <h1 className="text-3xl font-bold tracking-tight">Platform Analytics</h1>
                    <p className="text-foreground/60 text-base mt-2">Overview of NavaFit Yoga's growth and engagement.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Card 1 */}
                    <div className="bg-card text-card-foreground border border-foreground/10 rounded-2xl p-6 shadow-sm flex flex-col gap-2">
                        <div className="text-foreground/50 text-sm font-medium uppercase tracking-wider">Total Students</div>
                        <div className="text-4xl font-extrabold text-sageGreen">{studentCount || 0}</div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-card text-card-foreground border border-foreground/10 rounded-2xl p-6 shadow-sm flex flex-col gap-2">
                        <div className="text-foreground/50 text-sm font-medium uppercase tracking-wider">Active Enrollments</div>
                        <div className="text-4xl font-extrabold text-foreground">{enrollmentCount || 0}</div>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-card text-card-foreground border border-foreground/10 rounded-2xl p-6 shadow-sm flex flex-col gap-2">
                        <div className="text-foreground/50 text-sm font-medium uppercase tracking-wider">Certificates Issued</div>
                        <div className="text-4xl font-extrabold text-yellow-600">{certificateCount || 0}</div>
                    </div>

                    {/* Card 4 */}
                    <div className="bg-card text-card-foreground border border-foreground/10 rounded-2xl p-6 shadow-sm flex flex-col gap-2">
                        <div className="text-foreground/50 text-sm font-medium uppercase tracking-wider">Sessions Hosted</div>
                        <div className="text-4xl font-extrabold text-lavender drop-shadow-sm">{sessionCount || 0}</div>
                    </div>
                </div>

                <section className="bg-white/20 border border-foreground/10 rounded-2xl p-8 mt-4 text-center">
                    <h3 className="text-xl font-semibold mb-2">Quick Actions</h3>
                    <p className="text-foreground/60 mb-6">Need to schedule a new class, publish a course, or grant a user access?</p>
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                        <a href="/admin/enrollments" className="bg-lavender/10 text-lavender border border-lavender/30 px-6 py-3 rounded-lg font-medium shadow-sm hover:bg-lavender/20 transition-all w-full sm:w-auto">
                            Manage Enrollments
                        </a>
                        <a href="/admin/courses" className="bg-background text-sageGreen border-2 border-sageGreen px-6 py-3 rounded-lg font-medium shadow-sm hover:bg-sageGreen/5 transition-all w-full sm:w-auto">
                            Add New Course
                        </a>
                        <a href="/admin/scheduler" className="bg-sageGreen text-white px-6 py-3 rounded-lg font-medium shadow-md hover:bg-sageGreen/90 transition-all w-full sm:w-auto">
                            Class Scheduler
                        </a>
                    </div>
                </section>
            </main>
        </div>
    )
}
