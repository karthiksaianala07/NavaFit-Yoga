import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { BRAND_NAME, ROUTES, ADMIN_WHATSAPP_NUMBER } from '@/lib/constants'

export default async function ShopPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    let profile = null
    if (user) {
        const { data } = await supabase.from('profiles').select('full_name, role').eq('id', user.id).single()
        profile = data
    }

    const isAdmin = profile?.role === 'admin'

    // Fetch all courses that have a price > 0
    const { data: courses } = await supabase
        .from('courses')
        .select('*')
        .gt('price', 0)
        .order('created_at', { ascending: false })

    return (
        <div className="min-h-screen bg-background text-foreground animate-in flex flex-col items-center relative">
            {/* Back to Home Button */}
            <a
                href="/"
                className="absolute top-4 left-4 z-50 flex items-center gap-2 text-xs font-medium text-foreground/70 hover:text-foreground transition-all bg-background/60 hover:bg-background/90 px-3 py-1.5 rounded-full backdrop-blur-md border border-foreground/10 shadow-sm"
            >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Home
            </a>

            {/* Navbar */}
            <nav className="w-full flex justify-center border-b border-foreground/10 h-16 bg-background/50 backdrop-blur-md sticky top-0 z-10">
                <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
                    <a href="/" className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2">
                        <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply flex-shrink-0" />
                        <div className="flex flex-col">
                            <span className="font-extrabold text-xl md:text-2xl text-sageGreen leading-none tracking-tight">NavaFit</span>
                            <span className="font-medium text-[10px] md:text-xs text-foreground/70 leading-none tracking-widest uppercase mt-0.5">Yoga</span>
                        </div>
                    </a>
                    <div className="flex items-center gap-4">
                        <Link href={ROUTES.dashboard} className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-4 py-2 rounded-full border border-sageGreen/20">
                            Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full flex flex-col gap-10 max-w-5xl p-5 mt-8 mb-16">
                <header className="flex flex-col gap-3 text-center items-center">
                    <h1 className="text-4xl font-extrabold tracking-tight text-sageGreen">NavaFit Shop</h1>
                    <p className="text-foreground/70 text-lg max-w-xl">
                        Deepen your practice with our premium digital courses. Unlock exclusive masterclasses, challenges, and guided pathways.
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
                    {courses && courses.length > 0 ? (
                        courses.map(course => (
                            <div key={course.id} className="group border border-foreground/10 rounded-2xl overflow-hidden hover:border-sageGreen/50 hover:shadow-xl transition-all duration-300 bg-card text-card-foreground flex flex-col cursor-pointer relative">
                                <div className="h-48 bg-beige/40 flex items-center justify-center border-b border-foreground/5 relative overflow-hidden">
                                    <span className="text-6xl font-bold text-sageGreen/20 group-hover:scale-110 transition-transform duration-500">
                                        {course.title.substring(0, 2).toUpperCase()}
                                    </span>
                                    <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm text-sageGreen px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                                        ₹{course.price}
                                    </div>
                                </div>
                                <div className="p-6 flex flex-col gap-4 flex-1">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-xl leading-tight text-foreground">{course.title}</h3>
                                        </div>
                                        <span className="text-xs font-semibold bg-lavender/10 text-lavender uppercase tracking-wider px-2 py-1 rounded inline-block mb-3">
                                            {course.category}
                                        </span>
                                        <p className="text-foreground/70 text-sm line-clamp-3">
                                            {course.description}
                                        </p>
                                    </div>
                                    <div className="mt-auto pt-4">
                                        {(() => {
                                            let message = `Hi NavaFit Yoga Studio! 🙏\n\nI am interested in enrolling in your digital course:\n\n*Course:* ${course.title}\n*Price:* ₹${course.price}\n\nPlease let me know how to proceed with the payment.`
                                            if (user) {
                                                const nameToUse = profile?.full_name || user.email?.split('@')[0] || 'a student'
                                                message = `Hi NavaFit Yoga Studio! 🙏\n\nThis is *${nameToUse}* (${user.email}). I would like to enroll in your digital course:\n\n*Course:* ${course.title}\n*Price:* ₹${course.price}\n\nPlease let me know how to proceed with the payment.`
                                            }

                                            const waLink = `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

                                            return (
                                                <div className="flex flex-col gap-2">
                                                    {isAdmin ? (
                                                        <a
                                                            href={`/admin/courses/${course.id}/preview`}
                                                            className="w-full flex justify-center items-center gap-2 rounded-lg bg-background border-2 border-sageGreen text-sageGreen hover:bg-sageGreen/10 py-2.5 text-sm font-bold transition-all"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                            Preview Course
                                                        </a>
                                                    ) : (
                                                        <a
                                                            href={waLink}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="w-full flex justify-center items-center gap-2 rounded-lg bg-sageGreen hover:bg-sageGreen/90 text-white py-2.5 text-sm font-semibold shadow-md hover:shadow-lg transition-all"
                                                        >
                                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                                            </svg>
                                                            Purchase via WhatsApp
                                                        </a>
                                                    )}
                                                </div>
                                            )
                                        })()}
                                    </div >
                                </div >
                            </div >
                        ))
                    ) : (
                        <div className="col-span-full border border-dashed border-foreground/20 rounded-2xl p-12 text-center bg-foreground/5 flex flex-col items-center gap-4">
                            <svg className="w-12 h-12 text-foreground/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                            <div>
                                <h3 className="text-lg font-semibold mb-1">No Premium Courses Yet</h3>
                                <p className="text-foreground/60">New premium content is being carefully curated and will be available soon.</p>
                            </div>
                        </div>
                    )}
                </div >
            </main >
        </div >
    )
}
