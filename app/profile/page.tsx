import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ProfileSkillSelector } from '@/components/profile-skill-selector';
import { AvailabilitySelector } from '@/components/availability-selector';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { User, Mail, Sparkles, Calendar, ArrowLeft, CheckCircle, Save, ShieldCheck, Star } from 'lucide-react';
import { JORDAN_CITIES, EVENT_CATEGORIES } from '@/lib/constants';

export default async function ProfilePage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const resolvedSearchParams = await searchParams;
  const success = resolvedSearchParams.success === 'updated';
  const isNew = resolvedSearchParams.new === 'true';

  // Fetch current user data
  const user = await prisma.user.findUnique({
    where: { id: session.id },
  });
  if (!user) {
    redirect('/api/logout');
  }

  // Fetch volunteer specific stats and feedback
  let reliabilityScore = 100;
  let attendedEvents = 0;
  let totalApprovedEvents = 0;
  let evaluations: any[] = [];
  
  if (user.role === 'volunteer') {
      const { calculateReliabilityScore } = await import('@/lib/safer');
      reliabilityScore = await calculateReliabilityScore(user.id);
      attendedEvents = await prisma.attendance.count({
          where: { user_id: user.id, status: 'present' }
      });
      totalApprovedEvents = await prisma.application.count({
          where: { user_id: user.id, status: 'approved' }
      });
      evaluations = await prisma.feedback.findMany({
          where: { volunteer_id: user.id },
          include: {
              event: { select: { title: true } },
              org: { select: { name: true } }
          },
          orderBy: { created_at: 'desc' },
          take: 3
      });
  }

  // Fetch all available skills
  const allSkills = await prisma.skill.findMany({
    orderBy: { skill_name: 'asc' },
  });

  // Fetch user's current skills
  const userSkills = await prisma.userSkill.findMany({
    where: { user_id: session.id },
    select: { skill_id: true },
  });
  const initialSkillIds = userSkills.map((s) => s.skill_id);

  // Parse availability
  let initialDays = [];
  try {
      initialDays = JSON.parse(user.availability_days || '[]');
  } catch(e) {
      initialDays = [];
  }

  // Parse interests
  let initialInterests: string[] = [];
  try {
      initialInterests = JSON.parse(user.interests || '[]');
  } catch(e) {
      initialInterests = [];
  }

  const dashboardUrl = session.role === 'organization' ? '/org-dashboard' : '/volunteer-dashboard';

  return (
    <main className="bg-[#F8FAFC] dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 font-sans pb-12 transition-colors duration-500">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        <div className="flex items-center gap-6">
            <Link href={dashboardUrl} className="text-sm font-semibold text-slate-500 hover:text-blue-600">
                Dashboard
            </Link>
            {session.role === 'volunteer' && (
                <Link href="/my-applications" className="text-sm font-semibold text-slate-500 hover:text-blue-600">
                    My Applications
                </Link>
            )}
            <Link href="/profile" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Profile
            </Link>
            <LanguageToggle />
            <ThemeToggle />
            <a href="/api/logout" className="text-sm font-semibold text-rose-500 hover:text-rose-600">Logout</a>
        </div>
      </nav>

      <div className="max-w-[1400px] mx-auto px-8 pt-24">
        
        {success && (
            <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
                <CheckCircle className="w-4 h-4 text-emerald-500" /> 
                Profile successfully synchronized!
            </div>
        )}

        {isNew && (
            <div className="mb-6 p-6 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-3xl border border-blue-200 dark:border-blue-900/50 flex flex-col gap-2 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" /> 
                    <span className="text-sm font-black uppercase tracking-wider">Welcome to VoluNet! Let's get match-ready!</span>
                </div>
                <p className="text-xs font-medium leading-relaxed opacity-90">
                    To activate the S.A.F.E. Match engine and discover volunteering opportunities, please complete your required profile registry (Phone Number, Home Location, Skills, and Focus Interests).
                </p>
            </div>
        )}

        <form action="/api/profile/update" method="POST" encType="multipart/form-data" className="group">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200/60 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden relative">
                
                {/* Header Section - STABILIZED COLORS */}
                <div className="bg-[#0F172A] dark:bg-[#020617] px-10 py-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border-b border-white/5">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                        <label htmlFor="profile_pic_file_input" className="relative group/avatar cursor-pointer block shrink-0">
                            <input type="file" name="profile_pic_file" accept="image/*" className="hidden" id="profile_pic_file_input" />
                            {user.profile_pic ? (
                                <img src={user.profile_pic} alt={user.name} className="w-28 h-28 rounded-3xl object-cover shadow-2xl shadow-blue-500/40 transform group-hover/avatar:rotate-3 transition-transform border border-slate-700/60" />
                            ) : (
                                <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-blue-500/40 transform group-hover/avatar:rotate-3 transition-transform">
                                    {user.name[0].toUpperCase()}
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/45 rounded-3xl opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-black uppercase tracking-wider">
                                Upload Photo
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-white dark:bg-slate-800 shadow-lg flex items-center justify-center text-blue-600">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                        </label>
                        <div className="text-center md:text-left">
                            <h1 className="text-3xl font-black text-white dark:text-white tracking-tight mb-1" style={{ color: '#FFFFFF' }}>{user.name}</h1>
                            <div className="flex flex-wrap justify-center md:justify-start items-center gap-4">
                                <span className="text-sm font-bold text-slate-400 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-blue-400" /> {user.email}
                                </span>
                                <span className="h-4 w-px bg-slate-800"></span>
                                <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                                    {user.role} Account
                                </span>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="relative z-10 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 transition-all transform active:scale-95 flex items-center gap-2 text-sm uppercase tracking-widest">
                        <Save className="w-4 h-4" /> Save Profile
                    </button>
                </div>

                {/* Dashboard Inner Layout - One Page Organized 2-Column Grid */}
                {user.role === 'volunteer' ? (
                    <div className="max-w-[1300px] mx-auto px-6 py-10 w-full">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                            
                            {/* Left Column: Identity & Skills */}
                            <div className="space-y-8">
                                {/* Card 1: Identity Profile */}
                                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-6">
                                    <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <User className="w-3.5 h-3.5" /> Identity Profile
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Display Name *</label>
                                            <input type="text" name="name" defaultValue={user.name} required className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Phone Number *</label>
                                            <input type="tel" name="phone" defaultValue={user.phone || ''} required className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all" placeholder="+962 7 XXXXXXXX" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Home Location / City *</label>
                                            <select name="location" defaultValue={user.location || ''} required className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all">
                                                <option value="" disabled>Select your city...</option>
                                                {JORDAN_CITIES.map(city => (
                                                    <option key={city} value={city}>{city}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Manifesto / Bio</label>
                                            <textarea name="bio" defaultValue={user.bio || ''} rows={4} className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-medium resize-none leading-relaxed" placeholder="Tell us about your mission..."></textarea>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 2: S.A.F.E. Skills */}
                                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-6">
                                    <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                        <Sparkles className="w-3.5 h-3.5" /> S.A.F.E. Skills
                                    </h3>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
                                        Tags define your expertise. This directly influences your match percentage.
                                    </p>
                                    <ProfileSkillSelector allSkills={allSkills} initialSkillIds={initialSkillIds} />
                                </div>
                            </div>

                            {/* Right Column: Availability & Performance */}
                            <div className="space-y-8">
                                {/* Card 3: Availability & Focus Causes */}
                                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-6">
                                    <div className="space-y-4">
                                        <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <Calendar className="w-3.5 h-3.5" /> Weekly Availability
                                        </h3>
                                        <p className="text-[11px] text-slate-550 dark:text-slate-400 font-bold leading-relaxed">
                                            Ready to impact? Select your active days.
                                        </p>
                                        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                                            <AvailabilitySelector initialDays={initialDays} />
                                        </div>
                                    </div>

                                    {session.role === 'volunteer' && (
                                        <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 animate-in fade-in duration-500">
                                            <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                                <Sparkles className="w-3.5 h-3.5" /> Focus Areas (Interests) *
                                            </h3>
                                            <p className="text-[11px] text-slate-555 dark:text-slate-400 font-bold leading-relaxed">
                                                Select the causes you are passionate about to customize your S.A.F.E. Match.
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                {EVENT_CATEGORIES.map((category) => {
                                                    const isInterested = initialInterests.includes(category);
                                                    return (
                                                        <label key={category} className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
                                                            <input
                                                                type="checkbox"
                                                                name="interests[]"
                                                                value={category}
                                                                defaultChecked={isInterested}
                                                                className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                            />
                                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{category}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Card 4: Performance & Reviews */}
                                <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200/60 dark:border-slate-800 shadow-sm space-y-6">
                                    <div className="space-y-6">
                                        <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <Star className="w-3.5 h-3.5" /> Performance Stats
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                <p className="text-[10px] font-black text-slate-450 uppercase tracking-widest mb-1">Reliability</p>
                                                <p className="text-2xl font-black text-slate-900 dark:text-white">{Math.round(reliabilityScore)}%</p>
                                            </div>
                                            <div className="bg-slate-50 dark:bg-slate-855 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                                <p className="text-[10px] font-black text-slate-450 uppercase tracking-widest mb-1">Attended</p>
                                                <p className="text-xl font-black text-slate-900 dark:text-white">{attendedEvents} / {Math.max(attendedEvents, totalApprovedEvents)} events</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800/80">
                                        <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <Star className="w-3.5 h-3.5" /> Feedback from Organizations
                                        </h3>
                                        {evaluations.length > 0 ? (
                                            <div className="space-y-4">
                                                {evaluations.map((f: any) => {
                                                    const score = Math.round(
                                                        ((f.rating_punctuality || 5) + 
                                                         (f.rating_commitment || 5) + 
                                                         (f.rating_skill || 5) + 
                                                         (f.rating_teamwork || 5) + 
                                                         (f.rating_impact || 5)) / 5
                                                    );
                                                    return (
                                                        <div key={f.id} className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-2">
                                                            <div className="flex justify-between items-start gap-2">
                                                                <div className="min-w-0">
                                                                    <h4 className="text-xs font-black text-slate-800 dark:text-white leading-tight truncate" title={f.event.title}>{f.event.title}</h4>
                                                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider truncate">by {f.org.name}</p>
                                                                </div>
                                                                <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shrink-0">
                                                                    ★ {score}.0
                                                                </span>
                                                            </div>
                                                            {f.comment ? (
                                                                <p className="text-[11px] text-slate-650 dark:text-slate-400 font-medium leading-relaxed italic">
                                                                    "{f.comment}"
                                                                </p>
                                                            ) : (
                                                                <p className="text-[11px] text-slate-400 dark:text-slate-500 italic">No comment left.</p>
                                                            )}
                                                            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px] font-bold text-slate-455 dark:text-slate-500 border-t border-slate-200/50 dark:border-slate-800/50 pt-2">
                                                                <div>Commitment: <span className="text-slate-600 dark:text-slate-400">{f.rating_commitment || 5}/5</span></div>
                                                                <div>Punctuality: <span className="text-slate-650 dark:text-slate-400">{f.rating_punctuality || 5}/5</span></div>
                                                                <div>Teamwork: <span className="text-slate-650 dark:text-slate-400">{f.rating_teamwork || 5}/5</span></div>
                                                                <div>Impact: <span className="text-slate-650 dark:text-slate-400">{f.rating_impact || 5}/5</span></div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-slate-500 dark:text-slate-400 text-xs italic">No feedback evaluations received yet.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Centered flat details layout for organizations */
                    <div className="p-6 bg-slate-50 dark:bg-slate-950 w-full">
                        <div className="bg-white dark:bg-slate-900 p-10 space-y-8 max-w-2xl mx-auto rounded-[2rem] border border-slate-200/50 dark:border-slate-800/60 shadow-sm">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <User className="w-3.5 h-3.5" /> Organization Profile
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Display Name *</label>
                                        <input type="text" name="name" defaultValue={user.name} required className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Phone Number *</label>
                                        <input type="tel" name="phone" defaultValue={user.phone || ''} required className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all" placeholder="+962 7 XXXXXXXX" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Home Location / City *</label>
                                        <select name="location" defaultValue={user.location || ''} required className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all">
                                            <option value="" disabled>Select your city...</option>
                                            {JORDAN_CITIES.map(city => (
                                                <option key={city} value={city}>{city}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Manifesto / Bio</label>
                                        <textarea name="bio" defaultValue={user.bio || ''} rows={6} className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-medium resize-none leading-relaxed" placeholder="Tell us about your mission..."></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </form>
      </div>
        <script dangerouslySetInnerHTML={{ __html: `
          // File Explorer Preview Engine
          document.addEventListener('change', function(e) {
            if (e.target && e.target.id === 'profile_pic_file_input') {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = function(evt) {
                  const label = document.querySelector('label[for="profile_pic_file_input"]');
                  if (label) {
                    const img = label.querySelector('img');
                    if (img) {
                      img.src = evt.target.result;
                    } else {
                      const div = label.querySelector('div.rounded-3xl');
                      if (div) {
                        const newImg = document.createElement('img');
                        newImg.src = evt.target.result;
                        newImg.className = "w-28 h-28 rounded-3xl object-cover shadow-2xl shadow-blue-500/40 transform group-hover/avatar:rotate-3 transition-transform border border-slate-700/60";
                        div.parentNode.replaceChild(newImg, div);
                      }
                    }
                  }
                };
                reader.readAsDataURL(file);
              }
            }
          });
        ` }} />
    </main>
  );
}
