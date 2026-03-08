import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { signOut } from './actions'
import { ROUTES, BRAND_NAME } from '@/lib/constants'

export default async function DashboardPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect(ROUTES.login)
    }

    // Fetch user profile for navbar
    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, avatar_url')
        .eq('id', user.id)
        .single()

    // Fetch active enrollments
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select(`
            course_id,
            progress_percentage,
            courses ( title, category )
        `)
        .eq('user_id', user.id)

    // Fetch user attendance
    const { data: userAttendance } = await supabase
        .from('attendance')
        .select('session_id')
        .eq('user_id', user.id)

    const watchedSessionIds = new Set(userAttendance?.map(a => a.session_id) || [])

    // Fetch user certificates
    const { data: certificates } = await supabase
        .from('certificates')
        .select(`
            id,
            certificate_url,
            issued_at,
            courses ( title )
        `)
        .eq('user_id', user.id)

    // Fetch class sessions for enrolled courses
    const courseIds = enrollments?.map(e => e.course_id) || []

    let upcomingLiveClasses: any[] = []
    let recordedVideos: any[] = []

    if (courseIds.length > 0) {
        const { data: sessions } = await supabase
            .from('class_sessions')
            .select('*')
            .in('course_id', courseIds)
            .order('date_time', { ascending: true })

        const now = new Date()

        upcomingLiveClasses = sessions?.filter(s =>
            s.type === 'live' && new Date(s.date_time) >= new Date(now.getTime() - 60 * 60 * 1000)
        ) || []

        recordedVideos = sessions?.filter(s => s.type === 'recorded') || []
    }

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

            <nav className="w-full flex justify-center border-b border-foreground/10 h-16 bg-background/50 backdrop-blur-md sticky top-0 z-10 space-x-4">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
                    <div className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2">
                        <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply flex-shrink-0" />
                        <div className="flex flex-col">
                            <span className="font-extrabold text-xl md:text-2xl text-sageGreen leading-none tracking-tight">NavaFit</span>
                            <span className="font-medium text-[10px] md:text-xs text-foreground/70 leading-none tracking-widest uppercase mt-0.5">Yoga</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <a href="/dashboard/settings" className="hidden sm:flex items-center gap-2 text-foreground/70 hover:text-sageGreen transition-colors group">
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt="Avatar" className="w-8 h-8 rounded-full object-cover border border-foreground/10 group-hover:border-sageGreen" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-sageGreen/10 flex items-center justify-center text-sageGreen group-hover:bg-sageGreen/20">
                                    {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <span className="text-xs font-medium">{profile?.full_name || user.email?.split('@')[0]}</span>
                        </a>
                        <form action={signOut}>
                            <button className="bg-foreground/5 hover:bg-foreground/10 px-4 py-2 rounded-md transition-colors font-medium">
                                Log out
                            </button>
                        </form>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full flex flex-col gap-10 max-w-5xl p-5 mt-6 mb-12">
                <header className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
                    <p className="text-foreground/60 text-lg">Pick up where you left off in your practice.</p>
                </header>

                {/* My Programs Section */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <svg className="w-5 h-5 text-sageGreen" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        My Enrolled Programs
                    </h2>

                    {enrollments && enrollments.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {enrollments.map((enr, idx) => (
                                <div key={idx} className="group border border-foreground/10 rounded-xl overflow-hidden hover:border-sageGreen/50 hover:shadow-lg transition-all bg-card text-card-foreground flex flex-col cursor-pointer">
                                    <div className="h-32 bg-white/30 flex items-center justify-center border-b border-foreground/5 relative overflow-hidden">
                                        <span className="text-4xl font-bold text-sageGreen/20 group-hover:scale-110 transition-transform duration-500">{(enr.courses as any)?.title?.substring(0, 2).toUpperCase()}</span>
                                    </div>
                                    <div className="p-5 flex flex-col gap-4 flex-1">
                                        <div>
                                            <h3 className="font-semibold text-lg line-clamp-1">{(enr.courses as any)?.title}</h3>
                                            <span className="text-xs bg-foreground/5 px-2 py-1 rounded inline-block mt-2">{(enr.courses as any)?.category}</span>
                                        </div>
                                        <div className="mt-auto">
                                            <div className="flex justify-between text-xs text-foreground/60 mb-2 font-medium">
                                                <span>Progress</span>
                                                <span>{enr.progress_percentage}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-foreground/10 rounded-full overflow-hidden">
                                                <div className="h-full bg-sageGreen rounded-full transition-all duration-1000 ease-in-out" style={{ width: `${enr.progress_percentage}%` }} />
                                            </div>
                                        </div>
                                        <button className="w-full rounded-md bg-sageGreen/10 hover:bg-sageGreen/20 text-sageGreen py-2.5 text-sm font-semibold transition-colors mt-2">Continue Practice</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="border border-dashed border-foreground/20 rounded-xl p-8 text-center bg-foreground/5">
                            <p className="text-foreground/60 mb-4">You haven't enrolled in any courses yet.</p>
                            <a href="/shop" className="bg-sageGreen text-white px-6 py-2.5 rounded-md font-medium text-sm hover:bg-sageGreen/90 transition-colors inline-block">
                                Browse Courses
                            </a>
                        </div>
                    )}
                </section>

                {/* Certificates Section */}
                {certificates && certificates.length > 0 && (
                    <section className="flex flex-col gap-4 pt-6 border-t border-foreground/10">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                            </svg>
                            My Certificates
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {certificates.map(cert => (
                                <div key={cert.id} className="border border-foreground/10 p-5 rounded-xl bg-card text-card-foreground shadow-sm flex flex-col gap-4 border-l-4 border-l-yellow-500">
                                    <div>
                                        <h3 className="font-semibold text-lg">{(cert.courses as any)?.title}</h3>
                                        <p className="text-xs text-foreground/60 mt-1">Issued: {new Date(cert.issued_at).toLocaleDateString()}</p>
                                    </div>
                                    <a
                                        href={cert.certificate_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200 px-4 py-2 rounded-md font-medium text-sm transition-colors text-center w-full"
                                    >
                                        Download PDF
                                    </a>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Live Classes Section */}
                <section className="flex flex-col gap-4 pt-6 border-t border-foreground/10">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <span className="relative flex h-3 w-3 mr-1">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                        Upcoming Live Classes
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {upcomingLiveClasses.length > 0 ? (
                            upcomingLiveClasses.map(session => (
                                <div key={session.id} className="border border-foreground/10 p-5 rounded-xl bg-card text-card-foreground shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                                    <div>
                                        <h3 className="font-semibold">{session.title}</h3>
                                        <p className="text-sm text-foreground/60 mt-1">
                                            {new Date(session.date_time).toLocaleString(undefined, {
                                                weekday: 'short', month: 'short', day: 'numeric',
                                                hour: 'numeric', minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                    <a
                                        href={session.meet_link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="bg-lavender/90 hover:bg-lavender text-white px-6 py-2.5 rounded-md font-medium text-sm transition-colors whitespace-nowrap text-center"
                                    >
                                        Join via Meet
                                    </a>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-foreground/50 italic col-span-2">No upcoming live classes scheduled for your courses.</p>
                        )}
                    </div>
                </section>

                {/* Recorded Library Section */}
                <section className="flex flex-col gap-4 pt-6 border-t border-foreground/10">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <svg className="w-5 h-5 text-foreground/50" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M4 6h16v12H4z" opacity=".3" /><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12zM8 15l8-5-8-5z" />
                        </svg>
                        Recorded Library
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {recordedVideos.length > 0 ? (
                            recordedVideos.map(session => {
                                const isWatched = watchedSessionIds.has(session.id)

                                return (
                                    <div key={session.id} className="group flex flex-col">
                                        <a href={session.video_url} target="_blank" rel="noreferrer" className="block relative">
                                            <div className="bg-foreground/5 aspect-video rounded-lg relative overflow-hidden mb-3 group-hover:ring-2 ring-sageGreen transition-all flex items-center justify-center">
                                                <div className="w-12 h-12 rounded-full bg-background/80 flex items-center justify-center text-sageGreen backdrop-blur-sm group-hover:scale-110 transition-transform">
                                                    <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                                </div>
                                            </div>
                                        </a>
                                        <div className="flex-1">
                                            <h3 className="font-medium text-sm group-hover:text-sageGreen transition-colors line-clamp-2">{session.title}</h3>
                                            <p className="text-xs text-foreground/50 mt-1">{new Date(session.date_time).toLocaleDateString()}</p>
                                        </div>
                                        <div className="mt-3">
                                            {isWatched ? (
                                                <div className="flex items-center gap-1 text-xs text-sageGreen font-medium px-2 py-1.5 bg-sageGreen/10 rounded-md w-fit">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" /></svg>
                                                    Watched
                                                </div>
                                            ) : (
                                                <form action={async (formData) => {
                                                    'use server';
                                                    const { markVideoAsWatched } = await import('./actions');
                                                    await markVideoAsWatched(formData);
                                                }}>
                                                    <input type="hidden" name="session_id" value={session.id} />
                                                    <input type="hidden" name="course_id" value={session.course_id} />
                                                    <button className="text-xs border border-foreground/20 hover:border-sageGreen hover:text-sageGreen text-foreground/70 font-medium px-3 py-1.5 rounded-md transition-all w-full text-center">
                                                        Mark as Complete
                                                    </button>
                                                </form>
                                            )}
                                        </div>
                                    </div>
                                )
                            })
                        ) : (
                            <p className="text-sm text-foreground/50 italic col-span-full">No recorded sessions available yet.</p>
                        )}
                    </div>
                </section>

            </main>
        </div>
    )
}
