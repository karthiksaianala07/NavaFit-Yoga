import { BRAND_NAME, ROUTES } from '@/lib/constants'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen text-foreground animate-in flex flex-col relative">

      {/* Fixed Background Image for entire landing page */}
      <div
        className="fixed inset-0 z-[-1] opacity-60 mix-blend-multiply bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url("/background.jpeg")' }}
      />
      <div className="fixed inset-0 z-[-2] bg-beige/30" /> {/* Slight tint behind */}

      {/* Navbar */}
      <nav className="w-full flex justify-center border-b border-foreground/10 h-16 bg-background/70 backdrop-blur-md fixed top-0 z-50 shadow-sm">
        <div className="w-full max-w-6xl flex justify-between items-center p-3 px-5 text-sm">
          <a href="/" className="font-bold text-lg text-sageGreen tracking-tight flex items-center gap-2">
            <img src="/logo.jpeg" alt={BRAND_NAME} className="h-10 w-auto mix-blend-multiply flex-shrink-0" />
            <div className="flex flex-col">
              <span className="font-extrabold text-xl md:text-2xl text-sageGreen leading-none tracking-tight">NavaFit</span>
              <span className="font-medium text-[10px] md:text-xs text-foreground/70 leading-none tracking-widest uppercase mt-0.5">Yoga</span>
            </div>
          </a>
          <div className="flex items-center gap-4">
            <Link href={ROUTES.shop} className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors mr-2">
              Pricing
            </Link>
            {user ? (
              <a href={ROUTES.dashboard} className="bg-sageGreen hover:bg-sageGreen/90 text-white px-5 py-2 rounded-md transition-colors font-semibold shadow-sm">
                Dashboard
              </a>
            ) : (
              <a href={ROUTES.login} className="bg-sageGreen hover:bg-sageGreen/90 text-white px-5 py-2 rounded-md transition-colors font-semibold shadow-sm">
                Sign In
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="z-10 text-center px-4 max-w-4xl flex flex-col items-center bg-background/50 backdrop-blur-sm p-12 rounded-3xl border border-foreground/20 shadow-xl mx-4 my-8">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-sageGreen drop-shadow-sm mb-6">
            Find Your Balance.<br />Transform Your Life.
          </h1>
          <p className="text-lg md:text-2xl text-foreground mb-10 max-w-2xl font-semibold drop-shadow-sm">
            Join NavaFit Yoga and discover a sanctuary for your mind, body, and soul. Stream premium classes anywhere, anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            {user ? (
              <a href={ROUTES.dashboard} className="bg-sageGreen hover:bg-sageGreen/90 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                Continue Practice
              </a>
            ) : (
              <a href={ROUTES.login} className="bg-sageGreen hover:bg-sageGreen/90 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
                Start Your Practice
              </a>
            )}
            <a href={ROUTES.shop} className="bg-background/90 hover:bg-background text-sageGreen border-2 border-sageGreen px-8 py-4 rounded-full font-bold text-lg transition-all shadow-md">
              Explore Courses
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-beige/80 backdrop-blur-md px-4 border-t border-b border-white/20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-sageGreen mb-6">Our Philosophy</h2>
            <p className="text-lg text-foreground/80 font-medium leading-relaxed mb-6">
              At NavaFit Yoga, we believe that yoga is for everybody. Whether you are stepping onto the mat for the very first time or deepening an advanced practice, our platform is designed to meet you exactly where you are.
            </p>
            <p className="text-lg text-foreground/80 font-medium leading-relaxed mb-6">
              Our expertly crafted digital courses blend traditional wisdom with modern convenience, allowing you to cultivate mindfulness, build strength, and foster inner peace from the comfort of your own home.
            </p>
            <ul className="space-y-4 text-foreground/90 font-bold">
              <li className="flex items-center gap-3">
                <span className="bg-lavender text-white p-1 rounded-full"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></span>
                Expert-led instructional videos
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-lavender text-white p-1 rounded-full"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></span>
                Live virtual classroom sessions
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-lavender text-white p-1 rounded-full"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg></span>
                Progress tracking and automated certificates
              </li>
            </ul>
          </div>
          <div className="relative aspect-square md:aspect-auto md:h-[600px] rounded-3xl overflow-hidden bg-background/60 backdrop-blur-sm p-8 flex items-center justify-center border-4 border-foreground/10 shadow-xl">
            {/* Abstract placeholder graphic if no image is provided */}
            <div className="absolute inset-0 bg-sageGreen/10 animate-pulse"></div>
            <img src="/logo.jpeg" alt={BRAND_NAME} className="relative z-10 w-full max-w-sm mix-blend-multiply opacity-80" />
          </div>
        </div>
      </section>

      {/* Featured Benefits */}
      <section className="py-24 bg-background/90 backdrop-blur-md px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold text-sageGreen mb-16">Why Choose NavaFit</h2>
          <div className="grid md:grid-cols-3 gap-10">
            <div className="flex flex-col items-center bg-card text-card-foreground p-8 rounded-3xl border border-foreground/10 shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 group">
              <div className="w-20 h-20 bg-lavender/20 text-lavender rounded-3xl flex items-center justify-center mb-6 group-hover:bg-lavender group-hover:text-white transition-colors">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">On-Demand Library</h3>
              <p className="text-foreground/70 leading-relaxed font-medium">Access over a hundred premium recorded classes ranging from quick 15-minute flows to deep 60-minute holds.</p>
            </div>
            <div className="flex flex-col items-center bg-card text-card-foreground p-8 rounded-3xl border border-foreground/10 shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 group">
              <div className="w-20 h-20 bg-sageGreen/20 text-sageGreen rounded-3xl flex items-center justify-center mb-6 group-hover:bg-sageGreen group-hover:text-white transition-colors">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">Live Instruction</h3>
              <p className="text-foreground/70 leading-relaxed font-medium">Join our vibrant community for weekly live sessions on Google Meet to receive real-time customized guidance.</p>
            </div>
            <div className="flex flex-col items-center bg-card text-card-foreground p-8 rounded-3xl border border-foreground/10 shadow-lg hover:shadow-xl transition-all hover:-translate-y-2 group">
              <div className="w-20 h-20 bg-amber-500/20 text-amber-600 rounded-3xl flex items-center justify-center mb-6 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <h3 className="text-2xl font-bold mb-3 text-foreground">Earn Certificates</h3>
              <p className="text-foreground/70 leading-relaxed font-medium">Track your journey automatically through our curriculum and earn beautifully designed PDF certificates.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-24 bg-sageGreen/10 backdrop-blur-md px-4 border-t border-white/20">
        <div className="max-w-4xl mx-auto text-center bg-background/70 p-12 rounded-3xl shadow-xl border border-foreground/20">
          <div className="text-sageGreen mb-6">
            <svg className="w-16 h-16 mx-auto opacity-80" fill="currentColor" viewBox="0 0 32 32"><path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.8 3.456-8.256 9.12-8.256 15.36 0 5.088 3.072 8.064 6.624 8.064 3.264 0 5.856-2.688 5.856-5.856 0-3.168-2.304-5.472-5.184-5.472-.576 0-1.248.096-1.44.192.48-3.264 3.456-7.104 6.528-9.024L25.864 4z" /></svg>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-foreground/80 leading-relaxed mb-10 italic">
            "Since joining NavaFit Yoga, my flexibility and mental clarity have improved tremendously. The platform is so vivid and easy to use, and taking classes from my living room feels incredibly personal."
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-full bg-sageGreen/30 border-2 border-sageGreen flex items-center justify-center text-xl font-bold text-sageGreen">
              S
            </div>
            <div className="text-left">
              <h4 className="font-bold text-xl text-foreground">Sarah Jenkins</h4>
              <p className="text-sm font-semibold text-foreground/60 tracking-wider uppercase mt-1">Dedicated Student</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16 px-4 border-t-4 border-sageGreen shadow-2xl z-10 relative">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">

          <div className="flex flex-col gap-1 text-background/80 text-sm">
            <span className="text-sageGreen font-semibold tracking-wider text-xs uppercase mb-1">Developed By</span>
            <span className="font-medium text-base text-background">Karthik Sai Anala</span>
            <span className="flex items-center gap-2"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg> +91 9290835180</span>
            <a href="mailto:karthiksaianala@gmail.com" className="flex items-center gap-2 hover:text-sageGreen transition-colors"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> karthiksaianala@gmail.com</a>
          </div>

          <div className="text-background/50 font-medium tracking-wide text-sm border-t md:border-t-0 md:border-l border-background/20 pt-6 md:pt-0 md:pl-8 md:text-right">
            &copy; {new Date().getFullYear()} {BRAND_NAME}.<br className="hidden md:block" /> All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
