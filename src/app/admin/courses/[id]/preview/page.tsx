import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, BRAND_NAME } from '@/lib/constants'

export default async function AdminCoursePreviewPage({ params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect(ROUTES.login)
    }

    // Verify Admin Role
    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, avatar_url, role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'admin') {
        return redirect(ROUTES.dashboard)
    }

    const { id: courseId } = await params

    // Fetch Course Details
    const { data: course } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single()

    if (!course) {
        return redirect('/shop')
    }

    // Fetch class sessions for this specific course
    const { data: sessions } = await supabase
        .from('class_sessions')
        .select('*')
        .eq('course_id', courseId)
        .order('date_time', { ascending: true })

    const now = new Date()

    const upcomingLiveClasses = sessions?.filter(s =>
        s.type === 'live' && new Date(s.date_time) >= new Date(now.getTime() - 60 * 60 * 1000)
    ) || []

    const recordedVideos = sessions?.filter(s => s.type === 'recorded') || []

    return (
        <div className="min-h-screen bg-background text-foreground animate-in flex flex-col items-center relative">
            {/* Top Back Navigation */}
            <a
                href="/shop"
                className="absolute top-4 left-4 z-50 flex items-center gap-2 text-xs font-medium text-sageGreen hover:text-white transition-all bg-sageGreen/10 hover:bg-sageGreen px-4 py-2 rounded-full backdrop-blur-md border border-sageGreen/20 shadow-sm"
            >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Shop
            </a>

            <nav className="w-full flex justify-center border-b border-foreground/10 h-16 bg-background/50 backdrop-blur-md sticky top-0 z-10 space-x-4">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm md:pl-32">
                    <div className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2 lg:-ml-12">
                        <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply flex-shrink-0" />
                        <div className="flex flex-col">
                            <span className="font-extrabold text-xl md:text-2xl text-sageGreen leading-none tracking-tight">NavaFit</span>
                            <span className="font-medium text-[10px] md:text-xs text-foreground/70 leading-none tracking-widest uppercase mt-0.5">Admin Preview</span>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full flex flex-col gap-10 max-w-5xl p-5 mt-6 mb-12 relative">

                {/* Simulated Warning Banner */}
                <div className="bg-amber-500/10 border-l-4 border-amber-500 p-4 rounded-r-lg flex items-start gap-4 mb-2">
                    <svg className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                        <h3 className="font-bold text-amber-600">Admin Preview Mode</h3>
                        <p className="text-sm text-foreground/70 mt-1">
                            You are viewing exactly what an enrolled student sees on their dashboard for <strong>{course.title}</strong>. This enrollment is a simulation and no data will be written to your account.
                        </p>
                    </div>
                </div>

                <header className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
                    <p className="text-foreground/60 text-lg">Pick up where you left off in your practice.</p>
                </header>

                {/* My Programs Section - Simulated */}
                <section className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold flex items-center gap-2">
                        <svg className="w-5 h-5 text-sageGreen" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        My Enrolled Programs
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="group border border-foreground/10 rounded-xl overflow-hidden hover:border-sageGreen/50 hover:shadow-lg transition-all bg-card text-card-foreground flex flex-col cursor-not-allowed opacity-90">
                            <div className="h-32 bg-white/30 flex items-center justify-center border-b border-foreground/5 relative overflow-hidden">
                                <span className="text-4xl font-bold text-sageGreen/20 group-hover:scale-110 transition-transform duration-500">{course.title.substring(0, 2).toUpperCase()}</span>
                                <div className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm opacity-90 uppercase tracking-widest">
                                    Preview
                                </div>
                            </div>
                            <div className="p-5 flex flex-col gap-4 flex-1">
                                <div>
                                    <h3 className="font-semibold text-lg line-clamp-1">{course.title}</h3>
                                    <span className="text-xs bg-foreground/5 px-2 py-1 rounded inline-block mt-2">{course.category}</span>
                                </div>
                                <div className="mt-auto">
                                    <div className="flex justify-between text-xs text-foreground/60 mb-2 font-medium">
                                        <span>Progress (Simulated)</span>
                                        <span>35%</span>
                                    </div>
                                    <div className="h-2 w-full bg-foreground/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-sageGreen rounded-full transition-all duration-1000 ease-in-out w-[35%]" />
                                    </div>
                                </div>
                                <button disabled className="w-full rounded-md bg-sageGreen/10 text-sageGreen py-2.5 text-sm font-semibold mt-2 opacity-50 cursor-not-allowed">Continue Practice (Disabled)</button>
                            </div>
                        </div>
                    </div>
                </section>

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
                                <div key={session.id} className="border border-foreground/10 p-5 rounded-xl bg-card text-card-foreground shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-12 h-12 bg-gradient-to-bl from-amber-500/20 to-transparent flex items-start justify-end p-1 pointer-events-none">
                                        <svg className="w-3 h-3 text-amber-600/50" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" /></svg>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold px-2">{session.title}</h3>
                                        <p className="text-sm text-foreground/60 mt-1 px-2">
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
                                        className="bg-lavender/90 hover:bg-lavender text-white px-6 py-2.5 rounded-md font-medium text-sm transition-colors whitespace-nowrap text-center z-10"
                                    >
                                        Join via Meet
                                    </a>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-foreground/50 italic col-span-2">No upcoming live classes scheduled for this course.</p>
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
                            recordedVideos.map(session => (
                                <div key={session.id} className="group flex flex-col relative">
                                    <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-md text-amber-600 px-2 py-1 rounded text-[10px] font-bold shadow-sm z-10 pointer-events-none uppercase tracking-wider flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" /></svg>
                                        Preview
                                    </div>
                                    <a href={session.video_url} target="_blank" rel="noreferrer" className="block relative">
                                        <div className="bg-foreground/5 border-2 border-transparent group-hover:border-sageGreen aspect-video rounded-lg relative overflow-hidden mb-3 transition-all flex items-center justify-center">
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
                                        <button disabled className="text-xs border border-foreground/10 bg-foreground/5 text-foreground/40 font-medium px-3 py-1.5 rounded-md w-full text-center cursor-not-allowed">
                                            Tracking Disabled In Preview
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-foreground/50 italic col-span-full">No recorded sessions available yet.</p>
                        )}
                    </div>
                </section>

            </main>
        </div>
    )
}
