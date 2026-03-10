import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { ROUTES, BRAND_NAME, ADMIN_EMAILS } from '@/lib/constants'
import { createCourse } from './actions'
import Link from 'next/link'

export default async function AdminCoursesPage({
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
        .select('*')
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
                        <Link href="/admin/courses" className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/20 px-3 md:px-4 py-2 rounded-full border border-sageGreen/40">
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
                    <h1 className="text-2xl font-bold tracking-tight">Manage Courses</h1>
                    <p className="text-foreground/60 text-sm mt-1">Add new premium courses to the shop or view existing ones.</p>
                </header>

                {message && (
                    <div className="bg-sageGreen/10 text-sageGreen p-4 rounded-md text-sm font-medium border border-sageGreen/20">
                        {message}
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-8 items-start">
                    {/* Add Course Form */}
                    <form className="bg-card text-card-foreground border border-foreground/10 p-6 rounded-xl flex flex-col gap-4 shadow-sm">
                        <h2 className="text-lg font-semibold border-b border-foreground/10 pb-2 mb-2">Create New Course</h2>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="title" className="text-sm font-semibold">Course Title</label>
                            <input
                                type="text"
                                name="title"
                                required placeholder="e.g. 30 Days of Restorative Yoga"
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="category" className="text-sm font-semibold">Category</label>
                            <select
                                name="category"
                                required
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            >
                                <option value="Beginner Yoga">Beginner Yoga</option>
                                <option value="Intermediate Yoga">Intermediate Yoga</option>
                                <option value="Advanced Yoga">Advanced Yoga</option>
                                <option value="Weight Loss Yoga">Weight Loss Yoga</option>
                                <option value="Therapy Yoga">Therapy Yoga</option>
                                <option value="Meditation & Pranayama">Meditation & Pranayama</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="duration_weeks" className="text-sm font-semibold">Duration (Weeks)</label>
                                <input
                                    type="number"
                                    name="duration_weeks"
                                    min="1"
                                    required placeholder="e.g. 4"
                                    className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="total_sessions" className="text-sm font-semibold">Total Sessions</label>
                                <input
                                    type="number"
                                    name="total_sessions"
                                    min="1"
                                    required placeholder="e.g. 12"
                                    className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="price" className="text-sm font-semibold text-sageGreen drop-shadow-sm">Price (₹)</label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                step="any"
                                required placeholder="e.g. 1999"
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="description" className="text-sm font-semibold">Description</label>
                            <textarea
                                name="description"
                                required placeholder="Describe what the students will learn..."
                                rows={4}
                                className="px-3 py-2.5 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none resize-none"
                            ></textarea>
                        </div>

                        <button
                            formAction={createCourse}
                            className="mt-2 bg-sageGreen hover:bg-sageGreen/90 text-white font-medium py-3 rounded-md transition-colors w-full"
                        >
                            Publish Course to Shop
                        </button>
                    </form>

                    {/* Existing Courses List */}
                    <div className="flex flex-col gap-4">
                        <h2 className="text-lg font-semibold">Active Courses ({courses?.length || 0})</h2>
                        <div className="flex flex-col gap-3">
                            {courses && courses.length > 0 ? (
                                courses.map(course => (
                                    <div key={course.id} className="bg-card text-card-foreground border border-foreground/10 p-4 rounded-xl shadow-sm flex flex-col gap-2">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold">{course.title}</h3>
                                            <span className="bg-sageGreen/10 text-sageGreen text-xs font-bold px-2 py-1 rounded-md">
                                                ₹{course.price}
                                            </span>
                                        </div>
                                        <span className="text-xs bg-foreground/5 text-foreground/70 px-2 py-1 rounded inline-block w-fit mb-1">
                                            {course.category}
                                        </span>
                                        <div className="text-xs text-foreground/60 flex items-center gap-3 font-medium">
                                            <span>{course.duration_weeks} Weeks</span>
                                            <span>•</span>
                                            <span>{course.total_sessions} Sessions</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-foreground/50 italic">No courses created yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
