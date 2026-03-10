import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, BRAND_NAME, ADMIN_EMAILS } from '@/lib/constants'
import { createClassSession } from './actions'
import Link from 'next/link'

export default async function AdminSchedulerPage({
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

    // Fetch available courses for the dropdown
    const { data: courses } = await supabase
        .from('courses')
        .select('id, title')
        .order('created_at', { ascending: false })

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
                        <Link href="/admin/enrollments" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-3 md:px-4 py-2 rounded-full border border-sageGreen/20 hidden sm:block">
                            Enrollments
                        </Link>
                        <Link href="/admin/courses" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-3 md:px-4 py-2 rounded-full border border-sageGreen/20">
                            Courses
                        </Link>
                        <Link href="/admin/scheduler" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/20 px-3 md:px-4 py-2 rounded-full border border-sageGreen/40">
                            Scheduler
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full flex flex-col gap-6 max-w-3xl p-5 mt-8">
                <header>
                    <h1 className="text-2xl font-bold tracking-tight">Class Scheduler</h1>
                    <p className="text-foreground/60 text-sm mt-1">Schedule live classes or upload recorded sessions.</p>
                </header>

                {message && (
                    <div className="bg-sageGreen/10 text-sageGreen p-4 rounded-md text-sm font-medium border border-sageGreen/20">
                        {message}
                    </div>
                )}

                <form className="bg-card text-card-foreground border border-foreground/10 p-6 rounded-xl flex flex-col gap-5 shadow-sm">

                    <div className="flex flex-col gap-1.5 gap-y-2">
                        <label htmlFor="course_id" className="text-sm font-semibold">Course</label>
                        <select
                            name="course_id"
                            required
                            className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                        >
                            <option value="">Select a course...</option>
                            {courses?.map(course => (
                                <option key={course.id} value={course.id}>{course.title}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5 gap-y-2">
                            <label htmlFor="type" className="text-sm font-semibold">Session Type</label>
                            <select
                                name="type"
                                required
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            >
                                <option value="live">Live Class (Google Meet)</option>
                                <option value="recorded">Recorded Video Library</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-1.5 gap-y-2">
                            <label htmlFor="date_time" className="text-sm font-semibold">Date & Time</label>
                            <input
                                type="datetime-local"
                                name="date_time"
                                required
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5 gap-y-2">
                        <label htmlFor="title" className="text-sm font-semibold">Session Title</label>
                        <input
                            type="text"
                            name="title"
                            required placeholder="e.g. Day 1: Grounding Flow"
                            className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5 gap-y-2">
                        <label htmlFor="description" className="text-sm font-semibold">Description (Optional)</label>
                        <textarea
                            name="description"
                            placeholder="What will students learn in this session?"
                            rows={3}
                            className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none resize-none"
                        ></textarea>
                    </div>

                    <div className="flex flex-col gap-1.5 gap-y-2 pt-2 border-t border-foreground/10">
                        <label htmlFor="meet_link" className="text-sm font-semibold text-lavender drop-shadow-sm flex items-center gap-1">
                            Google Meet Link
                            <span className="text-foreground/40 text-xs font-normal ml-2">(Paste your recurring or generated link here)</span>
                        </label>
                        <input
                            type="url"
                            name="meet_link"
                            placeholder="https://meet.google.com/abc-defg-hij"
                            className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-lavender focus:outline-none"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5 gap-y-2 pb-2">
                        <label htmlFor="video_url" className="text-sm font-semibold flex items-center gap-1">
                            Recorded Video URL
                            <span className="text-foreground/40 text-xs font-normal ml-2">(If session type is recorded)</span>
                        </label>
                        <input
                            type="url"
                            name="video_url"
                            placeholder="https://vimeo.com/... or Supabase Storage URL"
                            className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                        />
                    </div>

                    <button
                        formAction={createClassSession}
                        className="mt-2 bg-sageGreen hover:bg-sageGreen/90 text-white font-medium py-3 rounded-md transition-colors"
                    >
                        Create Session
                    </button>

                </form>
            </main>
        </div>
    )
}
