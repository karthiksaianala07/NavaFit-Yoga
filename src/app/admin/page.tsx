import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, BRAND_NAME } from '@/lib/constants'
import { ThemeToggle } from '@/components/theme-toggle'

export default async function AdminAnalyticsPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect(ROUTES.login)
    }

    // Fetch admin profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'admin') {
        return redirect(ROUTES.dashboard)
    }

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
        <div className="min-h-screen bg-background text-foreground animate-in flex flex-col items-center">
            <nav className="w-full flex justify-center border-b border-foreground/10 h-16 bg-background/50 backdrop-blur-md sticky top-0 z-10">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
                    <div className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2">
                        <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply flex-shrink-0" />
                        <div className="flex flex-col">
                            <span className="font-extrabold text-xl md:text-2xl text-sageGreen leading-none tracking-tight">NavaFit</span>
                            <span className="font-medium text-[10px] md:text-xs text-foreground/70 leading-none tracking-widest uppercase mt-0.5">Yoga</span>
                        </div>
                        <span className="text-foreground/40 text-sm ml-2 font-normal hidden sm:inline">Analytics Panel</span>
                    </div>
                    <div className="flex gap-4 items-center">
                        <a href="/admin/scheduler" className="text-foreground/70 hover:text-sageGreen text-sm font-medium transition-colors">
                            Class Scheduler
                        </a>
                        <a href={ROUTES.dashboard} className="bg-sageGreen/10 text-sageGreen px-4 py-2 rounded-md hover:bg-sageGreen/20 text-xs font-semibold transition-colors">
                            Exit Admin
                        </a>
                        <ThemeToggle />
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

                <section className="bg-beige/20 border border-foreground/10 rounded-2xl p-8 mt-4 text-center">
                    <h3 className="text-xl font-semibold mb-2">Quick Actions</h3>
                    <p className="text-foreground/60 mb-6">Need to schedule a new live class or upload a recorded video?</p>
                    <a href="/admin/scheduler" className="bg-sageGreen text-white px-6 py-3 rounded-lg font-medium shadow-md hover:bg-sageGreen/90 transition-all inline-block">
                        Go to Class Scheduler
                    </a>
                </section>
            </main>
        </div>
    )
}
