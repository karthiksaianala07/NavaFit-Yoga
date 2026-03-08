import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BRAND_NAME, ROUTES } from '@/lib/constants'
import { updateProfile, removeAvatar } from './actions'

export default async function SettingsPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect(ROUTES.login)
    }

    // Fetch user profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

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
                <div className="w-full max-w-3xl flex justify-between items-center p-3 px-5 text-sm">
                    <div className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2">
                        <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply" />
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href={ROUTES.dashboard} className="text-sm font-medium text-sageGreen hover:text-sageGreen/80 transition-colors bg-sageGreen/10 px-4 py-2 rounded-full border border-sageGreen/20">
                            Dashboard Home
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full flex flex-col gap-8 max-w-3xl p-5 mt-8 mb-12">
                <header className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
                    <p className="text-foreground/60 text-lg">Manage your NavaFit profile and personal details.</p>
                </header>

                <div className="bg-card text-card-foreground border border-foreground/10 rounded-2xl p-8 shadow-sm">
                    <form action={updateProfile} className="flex flex-col gap-8">

                        <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                            <div className="relative h-24 w-24 rounded-full bg-sageGreen/10 border-2 border-sageGreen/20 overflow-hidden flex-shrink-0 flex items-center justify-center">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
                                ) : (
                                    <svg className="w-10 h-10 text-sageGreen opacity-50" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                    </svg>
                                )}
                            </div>
                            <div className="flex flex-col gap-2 flex-1 w-full">
                                <label htmlFor="avatar" className="text-sm font-semibold text-foreground/80">Profile Picture</label>
                                <input
                                    type="file"
                                    name="avatar"
                                    accept="image/*"
                                    className="text-sm text-foreground/60 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sageGreen/10 file:text-sageGreen hover:file:bg-sageGreen/20 transition-all cursor-pointer border border-foreground/10 rounded-lg p-2 w-full"
                                />
                                <div className="flex justify-between items-start mt-1">
                                    <p className="text-xs text-foreground/40">Recommended size: 256x256px. Formats: JPG, PNG, WEBP.</p>
                                    {profile?.avatar_url && (
                                        <button
                                            formAction={removeAvatar}
                                            className="text-xs font-bold text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors border border-red-100"
                                        >
                                            Remove Picture
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-foreground/10 pt-8 flex flex-col gap-6">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="email" className="text-sm font-semibold text-foreground/80">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    defaultValue={user.email}
                                    disabled
                                    className="px-4 py-3 rounded-md border border-foreground/10 bg-foreground/5 text-foreground/60 text-sm focus:outline-none cursor-not-allowed"
                                />
                                <p className="text-xs text-foreground/40">Your email address cannot be changed natively.</p>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="full_name" className="text-sm font-semibold text-foreground/80">Display Name</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    defaultValue={profile?.full_name || ''}
                                    placeholder="Jane Doe"
                                    className="px-4 py-3 rounded-md border border-foreground/20 bg-background text-sm focus:ring-2 focus:ring-sageGreen focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="border-t border-foreground/10 pt-6 flex justify-end">
                            <button
                                type="submit"
                                className="bg-sageGreen hover:bg-sageGreen/90 text-white font-medium py-2.5 px-6 rounded-md transition-colors shadow-sm"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    )
}
