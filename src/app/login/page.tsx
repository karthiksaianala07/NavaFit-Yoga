import { loginWithGoogle, loginWithOTP, verifyOTP } from './actions'
import { BRAND_NAME } from '@/lib/constants'

export default async function LoginPage(props: {
    searchParams: Promise<{ message?: string; verify?: string; email?: string }>
}) {
    const searchParams = await props.searchParams;
    const message = searchParams.message;
    const isVerifying = searchParams.verify === 'true';
    const emailParam = searchParams.email || '';
    return (
        <div className="flex-1 flex flex-col w-full h-screen justify-center items-center relative overflow-hidden bg-background">
            {/* Background Image Container */}
            <div
                className="absolute inset-0 z-0 opacity-40 mix-blend-multiply bg-cover bg-center"
                style={{ backgroundImage: 'url("/background.jpeg")' }}
            />

            {/* Back to Home Button */}
            <a
                href="/"
                className="absolute top-6 left-6 md:top-8 md:left-8 z-20 flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-all bg-background/40 hover:bg-background/80 px-4 py-2 rounded-full backdrop-blur-md border border-foreground/10"
            >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Home
            </a>

            <div className="z-10 w-full px-8 sm:max-w-md flex flex-col gap-2 bg-background/80 p-10 rounded-2xl shadow-xl backdrop-blur-sm border border-foreground/20">
                <div className="flex flex-col text-center mb-8 items-center">
                    <img src="/logo.jpeg" alt={BRAND_NAME} className="h-28 w-auto mix-blend-multiply mb-2" />
                    <div className="flex flex-col mb-4">
                        <span className="font-extrabold text-3xl text-sageGreen leading-none tracking-tight">NavaFit</span>
                        <span className="font-medium text-sm text-foreground/70 leading-none tracking-widest uppercase mt-1">Yoga</span>
                    </div>
                    <p className="text-foreground/80 font-medium mt-2">Sign in to your learning dashboard</p>
                </div>

                <form className="animate-in flex-1 flex flex-col w-full justify-center gap-2 text-foreground">
                    {!isVerifying ? (
                        <>
                            <button
                                formAction={loginWithGoogle}
                                formNoValidate
                                className="border border-foreground/20 bg-background text-foreground hover:bg-white/30 transition-colors rounded-md px-4 py-3 mb-6 font-medium text-sm w-full flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Continue with Google
                            </button>

                            <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-foreground/10" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-foreground/50">
                                        Or continue with email
                                    </span>
                                </div>
                            </div>

                            <label className="text-sm font-medium" htmlFor="email">
                                Email
                            </label>
                            <input
                                className="rounded-md px-4 py-3 bg-inherit border border-foreground/20 mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-sageGreen focus:border-transparent transition-all"
                                name="email"
                                placeholder="you@example.com"
                                required
                            />

                            <button
                                formAction={loginWithOTP}
                                className="bg-sageGreen hover:bg-sageGreen/90 text-white rounded-md px-4 py-3 text-sm font-medium transition-colors"
                            >
                                Send Login Code
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="mb-4 text-center text-sm text-foreground/80">
                                We sent a secure code to <strong>{emailParam}</strong>
                            </div>

                            <input type="hidden" name="email" value={emailParam} />

                            <label className="text-sm font-medium" htmlFor="token">
                                Verification Code
                            </label>
                            <input
                                className="rounded-md px-4 py-3 bg-inherit border border-foreground/20 mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-sageGreen focus:border-transparent transition-all tracking-[0.5em] text-center font-bold text-lg"
                                name="token"
                                placeholder="--------"
                                maxLength={8}
                                required
                            />

                            <button
                                formAction={verifyOTP}
                                className="bg-sageGreen hover:bg-sageGreen/90 text-white rounded-md px-4 py-3 text-sm font-medium transition-colors mb-4"
                            >
                                Verify & Sign In
                            </button>

                            <div className="flex flex-col gap-2">
                                <button
                                    formAction={loginWithOTP}
                                    className="text-center text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
                                >
                                    Resend Code
                                </button>
                                <a
                                    href="/login"
                                    className="text-center text-sm text-sageGreen hover:text-sageGreen/80 transition-colors"
                                >
                                    Use a different email
                                </a>
                            </div>
                        </>
                    )}

                    {message && (
                        <p className="mt-4 p-4 bg-foreground/5 text-foreground text-center text-sm rounded-md border border-foreground/10">
                            {message}
                        </p>
                    )}
                </form>
            </div>
        </div>
    )
}
