import Link from "next/link";
import Script from "next/script";

export default function Home() {
  return (
    <main className="bg-main text-main">
      <style dangerouslySetInnerHTML={{ __html: `
        /* ─── HUD ANIMATIONS ────────────────────────────────────────────────────── */
        @keyframes scanning {
            0% { transform: translateY(-100%); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(400%); opacity: 0; }
        }

        .hud-scanner {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 2px;
            background: linear-gradient(to right, transparent, #3b82f6, transparent);
            box-shadow: 0 0 15px #3b82f6;
            animation: scanning 3s linear infinite;
            z-index: 20;
        }

        .hud-bracket {
            position: absolute;
            width: 15px;
            height: 15px;
            border: 2px solid rgba(59, 130, 246, 0.5);
            z-index: 30;
        }
        .hud-tl { top: 10px; left: 10px; border-right: none; border-bottom: none; }
        .hud-tr { top: 10px; right: 10px; border-left: none; border-bottom: none; }
        .hud-bl { bottom: 10px; left: 10px; border-right: none; border-top: none; }
        .hud-br { bottom: 10px; right: 10px; border-left: none; border-top: none; }

        .hud-data-tag {
            position: absolute;
            font-family: 'JetBrains Mono', monospace;
            font-size: 8px;
            color: rgba(59, 130, 246, 0.7);
            font-weight: bold;
            letter-spacing: 0.1em;
            z-index: 30;
        }

        @keyframes dash {
            to {
                stroke-dashoffset: -20;
            }
        }
        .animate-svg-dash {
            stroke-dasharray: 6;
            animation: dash 1.5s linear infinite;
        }

        @keyframes spin-slow {
            to {
                transform: rotate(360deg);
            }
        }
        .animate-spin-slow {
            animation: spin-slow 25s linear infinite;
        }
      `}} />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-slate-900/10 backdrop-blur-sm border-b border-white/10 shadow-sm px-6 py-4 flex justify-between items-center transition-all duration-300" id="mainNav">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
            <span className="text-xl font-black text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
            <Link href="/login" className="text-sm font-semibold text-slate-200 hover:text-white transition drop-shadow-sm">Login</Link>
            <Link href="/register?role=volunteer" className="btn-premium bg-blue-600 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50">
                Get Started
            </Link>
        </div>

        {/* Mobile Menu Button */}
        <button id="mobileMenuBtn" className="md:hidden text-white p-2 hover:bg-white/10 rounded-full transition z-50 relative">
            <i data-lucide="menu" className="w-6 h-6"></i>
        </button>

        {/* Mobile Menu Overlay */}
        <div id="mobileMenu" className="fixed inset-0 bg-slate-900/95 backdrop-blur-xl z-40 hidden flex-col items-center justify-center gap-8 transition-all duration-300 opacity-0 pointer-events-none">
            <Link href="/login" className="text-2xl font-bold text-white hover:text-blue-400 transition">Login</Link>
            <Link href="/register?role=volunteer" className="btn-premium bg-blue-600 text-white px-8 py-3 rounded-full text-xl font-bold shadow-xl shadow-blue-500/30">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section (Manifesto) */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-24 pb-12 bg-slate-950" id="hero-section">
          {/* Interactive Canvas Background */}
          <canvas id="heroNetworkCanvas" className="absolute inset-0 w-full h-full z-0 opacity-80 pointer-events-auto"></canvas>

          {/* Deep Ambient Glows */}
          <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none z-0"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none z-0"></div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
              {/* Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center perspective-[2000px]">
                  
                  {/* Left Column: Content */}
                  <div className="text-center lg:text-left">
                      {/* Premium Magnetic Badge */}
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/50 backdrop-blur-xl border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.15)] text-blue-300 font-bold text-[10px] uppercase tracking-widest mb-4 animate-fade-in-up hover:scale-105 transition-transform cursor-default select-none">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                          New Era of Volunteering
                      </div>

                      {/* Headline */}
                      <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white mb-4 leading-tight animate-fade-in-up delay-100" style={{ color: 'white' }}>
                          Impact <br className="hidden lg:block" />
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 drop-shadow-2xl">Redefined.</span>
                      </h1>

                      {/* Subtext */}
                      <p className="text-base text-slate-300/90 max-w-xl mx-auto lg:mx-0 mb-6 leading-relaxed font-normal animate-fade-in-up delay-200">
                          Join the world's most advanced volunteer network. Match with opportunities using our intelligent S.A.F.E. Match engine.
                      </p>

                      {/* CTA Buttons */}
                      <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start items-center animate-fade-in-up delay-300">
                          <Link href="/register?role=volunteer" className="m-btn btn-premium bg-blue-600 text-white px-6 py-3 rounded-full text-base font-bold shadow-[0_0_20px_rgba(37,99,235,0.3)] w-full sm:w-auto flex items-center justify-center gap-2 group hover:bg-blue-500 transition-colors border border-blue-400/50">
                              Explore Opportunities 
                              <i data-lucide="arrow-right" className="w-4 h-4 group-hover:translate-x-1 transition-transform"></i>
                              <span className="m-glow"></span>
                          </Link>
                          <Link href="/register?role=organization" className="m-btn btn-premium bg-slate-900/40 backdrop-blur-xl text-white px-6 py-3 rounded-full text-base font-bold border border-white/10 hover:border-white/30 transition-all w-full sm:w-auto hover:bg-slate-800/60 text-center">
                              Post an Event
                              <span className="m-glow"></span>
                          </Link>
                      </div>
                  </div>

                  {/* Right Column: 3D Parallax Glass Display */}
                  <div className="relative h-[400px] lg:h-[500px] w-full hidden md:flex items-center justify-center animate-fade-in-up delay-500 preserve-3d" id="parallax-container">
                      
                      {/* Main Core Card: Smart Event Match */}
                      <div className="absolute card-3d w-[280px] rounded-2xl bg-slate-900/40 backdrop-blur-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden" data-depth="0.1">
                          {/* Shimmer Top */}
                          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50 z-20"></div>
                          
                          {/* Event Image Container */}
                          <div className="h-40 w-full relative bg-slate-900/60 overflow-hidden">
                              <img src="/images/beach_cleanup_hero.png" alt="City Beach Cleanup" className="absolute inset-0 w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
                              
                              {/* Repositioned Badge: Top Right Tag */}
                              <div className="absolute top-3 right-3 z-30">
                                  <div className="px-2.5 py-1 rounded-lg bg-blue-500/80 border border-blue-400/30 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider shadow-[0_8px_20px_rgba(59,130,246,0.4)] flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-white inline-block animate-pulse"></span> 98% Match
                                  </div>
                              </div>
                          </div>

                          <div className="p-5 flex-1 flex flex-col">
                              <div className="flex justify-between items-start mb-2">
                                  <h3 className="text-base font-bold text-white leading-tight" style={{ color: 'white' }}>City Beach Cleanup</h3>
                                  <button className="text-slate-400 hover:text-white transition"><i data-lucide="bookmark" className="w-4 h-4"></i></button>
                              </div>
                              <p className="text-xs text-slate-400 mb-4 line-clamp-2">Help us clean up the city beach and protect marine life.</p>

                              <div className="space-y-1.5 mb-5 mt-auto">
                                  <div className="flex items-center text-[10px] text-slate-300 gap-1.5">
                                      <i data-lucide="calendar" className="w-3.5 h-3.5 text-blue-400"></i> Sat, Oct 14 • 8:00 AM
                                  </div>
                                  <div className="flex items-center text-[10px] text-slate-300 gap-1.5">
                                      <i data-lucide="map-pin" className="w-3.5 h-3.5 text-rose-400"></i> Northside Public Beach
                                  </div>
                                  <div className="flex items-center text-[10px] text-slate-300 gap-1.5">
                                      <i data-lucide="users" className="w-3.5 h-3.5 text-emerald-400"></i> 12/20 Volunteers joined
                                  </div>
                              </div>

                              {/* Apply Button */}
                              <button className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-[0_4px_14px_0_rgba(37,99,235,0.39)]">
                                  Apply Now
                              </button>
                          </div>
                      </div>

                      {/* Floating Card 1: AI Chatbot (Top Left) */}
                      <div className="absolute card-3d w-[220px] rounded-xl bg-slate-900/60 backdrop-blur-3xl border border-slate-700/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col p-3 gap-2 z-0" style={{top: '15%', left: '10%'}} data-depth="0.3">
                          <div className="flex items-center gap-2 border-b border-slate-700/50 pb-2">
                              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_10px_rgba(59,130,246,0.5)]">
                                  <i data-lucide="bot" className="w-3.5 h-3.5 text-white"></i>
                              </div>
                              <div>
                                  <div className="text-[10px] font-bold text-white tracking-wide leading-tight">AI Assistant</div>
                                  <div className="text-[8px] text-emerald-400 flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse"></span> Online</div>
                              </div>
                          </div>
                          <div className="bg-blue-600/10 border border-blue-500/20 rounded-lg p-2.5 relative">
                              <div className="absolute -top-1 left-3 w-2 h-2 bg-slate-800 border-l border-t border-blue-500/20 rotate-45 transform origin-center"></div>
                              <p className="text-[10px] text-blue-100/90 leading-relaxed font-medium relative z-10">
                                  I found 3 new environmental events matching your profile near your location.
                              </p>
                          </div>
                      </div>

                      <div className="absolute card-3d w-[200px] rounded-xl bg-indigo-900/40 backdrop-blur-2xl border border-indigo-400/30 shadow-[-15px_-15px_40px_rgba(0,0,0,0.6)] flex flex-col p-3 z-0" style={{bottom: '10%', right: '5%'}} data-depth="0.15">
                           <div className="text-[8px] font-bold text-indigo-300 uppercase tracking-widest mb-2 flex items-center gap-1 border-b border-indigo-500/30 pb-1.5">
                              <i data-lucide="award" className="w-2.5 h-2.5 text-emerald-400"></i> Volunteer Impact
                          </div>
                          
                          <div className="flex items-center gap-3 mb-3">
                              {/* CSS Circular Progress */}
                              <div className="relative w-10 h-10 shrink-0">
                                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                      <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-800" strokeWidth="4"></circle>
                                      <circle cx="18" cy="18" r="16" fill="none" className="stroke-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" strokeWidth="4" strokeDasharray="100 100" strokeDashoffset="1" strokeLinecap="round"></circle>
                                  </svg>
                                  <div className="absolute inset-0 flex items-center justify-center">
                                      <span className="text-[10px] font-black text-white">99%</span>
                                  </div>
                              </div>
                              <div>
                                  <div className="text-xs font-bold text-white leading-tight">Reliability Score</div>
                                  <div className="text-[8px] text-emerald-400 font-medium">Top 1% Contributor</div>
                              </div>
                          </div>
                          
                          <div className="bg-slate-900/50 rounded-lg p-2 border border-white/5 flex justify-between items-center">
                              <div className="flex items-center gap-1.5">
                                  <div className="w-4 h-4 rounded m bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                                      <i data-lucide="check-circle-2" className="w-2.5 h-2.5 text-blue-400"></i>
                                  </div>
                                  <span className="text-[10px] font-medium text-slate-300">Events Attended</span>
                              </div>
                              <span className="text-sm font-black text-white">42</span>
                          </div>
                      </div>

                  </div>

              </div>
          </div>
      </section>

      {/* How It Works Section: Hero-Style 3D Layout */}
      <section className="py-28 bg-white relative overflow-hidden z-10" id="how-it-works">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-50/50 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-50/50 rounded-full blur-[120px] pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 relative">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-32 items-center">
                  
                  {/* Left Column: Connected Pipeline Roadmap */}
                  <div className="relative w-full flex items-center justify-center animate-fade-in-up" id="how-it-works-cards">
                      <div className="relative w-full max-w-lg mx-auto pl-8 py-2">
                          {/* The Glowing Connecting Line */}
                          <div className="absolute left-[19px] top-6 bottom-6 w-[2px] bg-gradient-to-b from-blue-500 via-emerald-500 to-indigo-500 opacity-60"></div>

                          <div className="space-y-6">
                              {/* Step 1 */}
                              <div className="relative flex gap-6 items-start group">
                                  {/* Node */}
                                  <div className="absolute -left-[27px] w-[20px] h-[20px] rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                  </div>
                                  
                                  {/* Card */}
                                  <div className="flex-1 bg-white/70 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-blue-500/30 transition-all duration-300">
                                      <div className="flex items-center justify-between mb-1.5">
                                          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                              <span className="text-[9px] font-black text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900">Step 1</span>
                                              Add Skills & Schedule
                                          </h4>
                                          <i data-lucide="sparkles" className="w-4 h-4 text-blue-500"></i>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                          Configure your expertise tags (like IT or Environment) and select your weekly availability days inside your Profile.
                                      </p>
                                  </div>
                              </div>

                              {/* Step 2 */}
                              <div className="relative flex gap-6 items-start group">
                                  {/* Node */}
                                  <div className="absolute -left-[27px] w-[20px] h-[20px] rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                  </div>
                                  
                                  {/* Card */}
                                  <div className="flex-1 bg-white/70 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all duration-300">
                                      <div className="flex items-center justify-between mb-1.5">
                                          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                              <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900">Step 2</span>
                                              Find Matching Events
                                          </h4>
                                          <i data-lucide="search" className="w-4 h-4 text-emerald-500"></i>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                          Instantly view opportunities with a dynamic, personalized match percentage calculated instantly in real time.
                                      </p>
                                  </div>
                              </div>

                              {/* Step 3 */}
                              <div className="relative flex gap-6 items-start group">
                                  {/* Node */}
                                  <div className="absolute -left-[27px] w-[20px] h-[20px] rounded-full bg-white dark:bg-slate-900 border-2 border-amber-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                  </div>
                                  
                                  {/* Card */}
                                  <div className="flex-1 bg-white/70 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-amber-500/30 transition-all duration-300">
                                      <div className="flex items-center justify-between mb-1.5">
                                          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                              <span className="text-[9px] font-black text-amber-600 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded border border-amber-100 dark:border-amber-900">Step 3</span>
                                              One-Click Apply
                                          </h4>
                                          <i data-lucide="zap" className="w-4 h-4 text-amber-500"></i>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                          Apply to events instantly from your dashboard or detail cards in the background with zero page redirects.
                                      </p>
                                  </div>
                              </div>

                              {/* Step 4 */}
                              <div className="relative flex gap-6 items-start group">
                                  {/* Node */}
                                  <div className="absolute -left-[27px] w-[20px] h-[20px] rounded-full bg-white dark:bg-slate-900 border-2 border-indigo-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                  </div>
                                  
                                  {/* Card */}
                                  <div className="flex-1 bg-white/70 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all duration-300">
                                      <div className="flex items-center justify-between mb-1.5">
                                          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                                              <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-900">Step 4</span>
                                              Track Applications
                                          </h4>
                                          <i data-lucide="list" className="w-4 h-4 text-indigo-500"></i>
                                      </div>
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                          Review registry status (Pending, Approved, Completed) and rate organization hosts in My Applications.
                                      </p>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Right Column: Content */}
                  <div>
                      <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tighter leading-tight">
                          How it <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 italic">Actually Works.</span>
                      </h2>
                      
                      <div className="space-y-12">
                          <div>
                              <div className="flex items-baseline gap-4 mb-2">
                                  <span className="text-xs font-black text-slate-300 italic">01 /</span>
                                  <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">Register & Create Profile</h3>
                              </div>
                              <p className="text-slate-500 text-sm leading-relaxed max-w-sm font-medium">
                                  Tell us about your skills and availability.
                              </p>
                          </div>

                          <div>
                              <div className="flex items-baseline gap-4 mb-2">
                                  <span className="text-xs font-black text-slate-300 italic">02 /</span>
                                  <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">Smart Matching</h3>
                              </div>
                              <p className="text-slate-500 text-sm leading-relaxed max-w-sm font-medium">
                                  Our S.A.F.E. Match engine finds the best events for you.
                              </p>
                          </div>

                          <div>
                              <div className="flex items-baseline gap-4 mb-2">
                                  <span className="text-xs font-black text-slate-300 italic">03 /</span>
                                  <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">Make an Impact</h3>
                              </div>
                              <p className="text-slate-500 text-sm leading-relaxed max-w-sm font-medium">
                                  Attend events, build your reputation, and make a difference.
                              </p>
                          </div>
                      </div>

                      <div className="mt-12 pt-12 border-t border-slate-100">
                          <Link href="/register" className="inline-flex items-center gap-3 text-slate-900 font-black text-sm group">
                              Start your journey <i data-lucide="arrow-right" className="w-4 h-4 group-hover:translate-x-2 transition-transform"></i>
                          </Link>
                      </div>
                  </div>
              </div>
          </div>
      </section>


      {/* S.A.F.E. Intelligence Section (Redesigned) */}
      <section className="py-32 relative overflow-hidden bg-slate-950" id="safe-intelligence">
          <div className="absolute top-1/2 left-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none z-0"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none z-0"></div>

          <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
              {/* Premium Magnetic Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-600/10 border border-blue-500/30 text-blue-400 font-bold text-[10px] uppercase tracking-widest mb-4 animate-fade-in-up hover:scale-105 transition-transform cursor-default select-none animate-delay-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                  Verified Trust
              </div>
              
              <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter leading-tight" style={{ color: 'white' }}>
                  S.A.F.E. Intelligence
              </h2>
              
              <p className="text-sm text-slate-400 mb-16 leading-relaxed max-w-2xl mx-auto">
                  S.A.F.E. is our proprietary composite matching engine. It evaluates four real-world alignment factors to verify compatibility and calculate accurate match scores for every volunteer.
              </p>

              {/* 4 Direct Factors Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
                  {/* Factor 1: S */}
                  <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-slate-900/40 border border-white/5 group hover:border-blue-500/30 transition-all duration-500 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-blue-500/10 transition-colors"></div>
                      <span className="text-8xl font-black bg-clip-text text-transparent bg-gradient-to-br from-blue-400 via-cyan-400 to-blue-600 tracking-tighter mb-4 select-none filter drop-shadow-[0_0_15px_rgba(59,130,246,0.35)] group-hover:scale-105 transition-transform duration-500">
                          S
                      </span>
                      <h4 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: 'white' }}>Skills Match</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Direct tag mapping</p>
                  </div>

                  {/* Factor 2: A */}
                  <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-slate-900/40 border border-white/5 group hover:border-indigo-500/30 transition-all duration-500 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-500/10 transition-colors"></div>
                      <span className="text-8xl font-black bg-clip-text text-transparent bg-gradient-to-br from-indigo-400 via-purple-400 to-indigo-600 tracking-tighter mb-4 select-none filter drop-shadow-[0_0_15px_rgba(99,102,241,0.35)] group-hover:scale-105 transition-transform duration-500">
                          A
                      </span>
                      <h4 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: 'white' }}>Availability</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Calendar sync</p>
                  </div>

                  {/* Factor 3: F */}
                  <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-slate-900/40 border border-white/5 group hover:border-emerald-500/30 transition-all duration-500 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/10 transition-colors"></div>
                      <span className="text-8xl font-black bg-clip-text text-transparent bg-gradient-to-br from-emerald-400 via-teal-400 to-emerald-600 tracking-tighter mb-4 select-none filter drop-shadow-[0_0_15px_rgba(16,185,129,0.35)] group-hover:scale-105 transition-transform duration-500">
                          F
                      </span>
                      <h4 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: 'white' }}>Focus Area</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Passion category overlap</p>
                  </div>

                  {/* Factor 4: E */}
                  <div className="flex flex-col items-center text-center p-8 rounded-3xl bg-slate-900/40 border border-white/5 group hover:border-purple-500/30 transition-all duration-500 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-purple-500/10 transition-colors"></div>
                      <span className="text-8xl font-black bg-clip-text text-transparent bg-gradient-to-br from-purple-400 via-pink-400 to-purple-600 tracking-tighter mb-4 select-none filter drop-shadow-[0_0_15px_rgba(168,85,247,0.35)] group-hover:scale-105 transition-transform duration-500">
                          E
                      </span>
                      <h4 className="text-sm font-black uppercase tracking-widest mb-2" style={{ color: 'white' }}>Environment / Location</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">City proximity check</p>
                  </div>
              </div>
          </div>
      </section>

      {/* VoluNet AI Assistant Section */}
      <section className="py-28 bg-white relative overflow-hidden z-10 border-t border-slate-100" id="ai-assistant">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-50/50 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-50/50 rounded-full blur-[120px] pointer-events-none"></div>

          <div className="max-w-7xl mx-auto px-4 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                  
                  {/* Left Column: AI Assistant Pitch */}
                  <div>
                      {/* Premium Magnetic Badge */}
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-4 animate-fade-in-up hover:scale-105 transition-transform cursor-default select-none animate-delay-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                          AI Assistant
                      </div>
                      
                      <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-12 tracking-tighter leading-tight">
                          Real-Time <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600 italic">AI Assistant.</span>
                      </h2>
                      
                      <div className="space-y-12">
                          <div>
                              <div className="flex items-baseline gap-4 mb-2">
                                  <span className="text-xs font-black text-violet-300 italic">01 /</span>
                                  <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">Instant Help & Support</h3>
                              </div>
                              <p className="text-slate-500 text-sm leading-relaxed max-w-sm font-medium">
                                  Our intelligent AI Assistant is available 24/7 to answer all your platform, event, and profile questions instantly.
                              </p>
                          </div>
                      </div>
                  </div>

                  {/* Right Column: Visual AI Interface Mockup */}
                  <div className="relative w-full flex items-center justify-center animate-fade-in-up">
                      {/* Premium Standout Container */}
                      <div className="relative w-full max-w-md bg-slate-50 border border-slate-200/60 rounded-3xl p-6 shadow-md shadow-slate-100/50 flex flex-col gap-4 overflow-hidden">
                          {/* Top Header */}
                          <div className="flex items-center gap-3 border-b border-slate-200/60 pb-4">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md">
                                  <i data-lucide="bot" className="w-5 h-5 text-white"></i>
                              </div>
                              <div>
                                  <h4 className="text-sm font-black text-slate-900 leading-none">VoluNet AI Assistant</h4>
                                  <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1.5 mt-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active Intelligence
                                  </span>
                              </div>
                          </div>

                          {/* Chat Window bubbles */}
                          <div className="space-y-4 my-2">
                              {/* Volunteer Message */}
                              <div className="flex gap-3 justify-end">
                                  <div className="bg-violet-600 rounded-2xl rounded-tr-none px-4 py-3 max-w-[80%] shadow-sm">
                                      <p className="text-[11px] text-white font-semibold leading-relaxed">
                                          "Find green tech events matching my coding skills in Amman this weekend."
                                      </p>
                                  </div>
                                  <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center shrink-0 border border-violet-200 text-[10px] font-black text-violet-700">
                                      AK
                                  </div>
                              </div>

                              {/* AI Response */}
                              <div className="flex gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 shadow">
                                      <i data-lucide="bot" className="w-4 h-4 text-white"></i>
                                  </div>
                                  <div className="bg-white border border-slate-150 rounded-2xl rounded-tl-none px-4 py-3 max-w-[85%] shadow-sm">
                                      <div className="text-[10px] font-bold text-violet-600 mb-1">AI Assistant</div>
                                      <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                                          I found <span className="text-slate-900 font-black">Eco-Tech Amman Hackathon 2026</span> starting this Saturday at 9:00 AM!
                                      </p>
                                      <div className="mt-3 pt-3 border-t border-slate-150 flex items-center justify-between gap-4">
                                          <div className="flex items-center gap-2">
                                              <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">98.2% S.A.F.E. Match</span>
                                          </div>
                                          <button className="text-[9px] font-black text-violet-600 hover:text-violet-500 transition flex items-center gap-1">
                                              Apply Now <i data-lucide="chevron-right" className="w-3 h-3"></i>
                                          </button>
                                      </div>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>

              </div>
          </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-12 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                      <i data-lucide="network" className="w-5 h-5"></i>
                  </div>
                  <span className="font-bold text-slate-900 text-lg">VoluNet</span>
              </div>
              <div className="text-sm text-slate-500">
                  &copy; {new Date().getFullYear()} VoluNet. Engineered for impact.
              </div>
              <div className="flex gap-6">
                  <Link href="#" className="text-slate-400 hover:text-slate-900 transition"><i data-lucide="twitter" className="w-5 h-5"></i></Link>
                  <Link href="#" className="text-slate-400 hover:text-slate-900 transition"><i data-lucide="github" className="w-5 h-5"></i></Link>
                  <Link href="#" className="text-slate-400 hover:text-slate-900 transition"><i data-lucide="linkedin" className="w-5 h-5"></i></Link>
              </div>
          </div>
      </footer>

      <Script src="/js/voulnet-ui.js" strategy="afterInteractive" />
      <Script src="/js/hero-network.js" strategy="afterInteractive" />
      
      <Script id="page-scripts" strategy="afterInteractive">
        {`
        // ─── 3D PARALLAX CARDS ─────────────────────────────────────────────────────
        setTimeout(() => {
            if(window.lucide) window.lucide.createIcons();
            const parallaxContainers = [
                document.getElementById('parallax-container'), 
                document.getElementById('safer-3d-container'),
                document.getElementById('impact-3d-container')
            ];
            const cards = document.querySelectorAll('.card-3d');
            
            parallaxContainers.forEach(container => {
                if (container && cards.length > 0) {
                    container.addEventListener('mousemove', (e) => {
                        const rect = container.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        
                        const centerX = rect.width / 2;
                        const centerY = rect.height / 2;
                        
                        const deltaX = (x - centerX) / centerX;
                        const deltaY = (y - centerY) / centerY;

                        cards.forEach(card => {
                            const depth = parseFloat(card.getAttribute('data-depth')) || 0.2;
                            const tiltX = deltaY * 20 * depth;
                            const tiltY = -deltaX * 20 * depth;
                            const moveX = deltaX * 30 * depth;
                            const moveY = deltaY * 30 * depth;
                            
                            card.style.transform = \`translate3d(\${moveX}px, \${moveY}px, 0) rotateX(\${tiltX}deg) rotateY(\${tiltY}deg)\`;
                        });
                    });

                    container.addEventListener('mouseleave', () => {
                        cards.forEach(card => {
                            card.style.transform = \`translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)\`;
                        });
                    });
                }
            });

            // ─── MAGNETIC BUTTONS & GLOW ───────────────────────────────────────────────
            const mBtns = document.querySelectorAll('.m-btn');
            mBtns.forEach(btn => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    const glow = btn.querySelector('.m-glow');
                    if (glow) {
                        glow.style.left = \`\${x}px\`;
                        glow.style.top = \`\${y}px\`;
                    }
                    
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    const pullX = (x - centerX) * 0.1;
                    const pullY = (y - centerY) * 0.1;
                    btn.style.transform = \`translate(\${pullX}px, \${pullY}px)\`;
                });
                
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = \`translate(0px, 0px)\`;
                });
            });

            // ─── SCROLL REVEAL ─────────────────────────────────────────────────────────
            const revealObs = new IntersectionObserver(entries => {
                entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
            }, { threshold: 0.1 });
            document.querySelectorAll('.reveal-on-scroll').forEach(el => revealObs.observe(el));

            // ─── MOBILE MENU ───────────────────────────────────────────────────────────
            const mobileBtn = document.getElementById('mobileMenuBtn');
            const mobileMenu = document.getElementById('mobileMenu');
            if (mobileBtn && mobileMenu) {
                mobileBtn.addEventListener('click', () => {
                    mobileMenu.classList.toggle('hidden');
                    mobileMenu.classList.toggle('flex');
                    setTimeout(() => mobileMenu.style.opacity = mobileMenu.classList.contains('flex') ? '1' : '0', 10);
                });
            }
        }, 500);
        `}
      </Script>
    </main>
  );
}
