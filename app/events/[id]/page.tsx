import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { Calendar, MapPin, Users, ArrowLeft, CheckCircle, Sparkles } from 'lucide-react';
import { WithdrawLink } from '@/components/withdraw-link';
import { calculateMatchScoresBatch } from '@/lib/safer';
import { EvaluateOrgClient } from '@/components/evaluate-org-client';
import { LanguageToggle } from '@/components/language-toggle';

export default async function EventDetailsPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>,
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await params;
  const eventId = resolvedParams.id;
  const resolvedSearchParams = await searchParams;
  const success = resolvedSearchParams.success === 'applied';

  const session = await getSession();

  // Fetch the event with its org name and skills
  const event = await prisma.event.findUnique({
    where: { id: parseInt(eventId, 10) },
    include: { 
        org: { select: { name: true } },
        skills: { include: { skill: true } }
    },
  });

  if (!event) {
    notFound();
  }

  const org_name = event.org?.name ?? 'Unknown';
   const eventDate = new Date(event.event_date);
  
  // Check if volunteer already applied and calculate SAFER score
  let hasApplied = false;
  let saferScore: number | null = null;
  let saferReason: string | null = null;
  let canEvaluateOrg = false;
  let alreadyEvaluated = false;

  // S.A.F.E. Match mathematical details variables
  let skillsPercent = 100;
  let matchedSkillsCount = 0;
  let totalSkills = 0;
  let eventDay = '';
  let isAvailable = false;
  let isInterested = false;
  let userCity: string | null = null;
  let eventCity: string | null = null;
  let isLocationMatched = false;

  if (session && session.role === 'volunteer') {
    const existing = await prisma.application.findFirst({
      where: { event_id: event.id, user_id: session.id },
      select: { id: true },
    });
    hasApplied = !!existing;

    const scoredEvents = await calculateMatchScoresBatch(session.id, [event]);
    saferScore = scoredEvents[0].safeScore ?? scoredEvents[0].saferScore;
    saferReason = scoredEvents[0].safeReason ?? scoredEvents[0].saferReason;

    // Load volunteer profile for S.A.F.E. Match Analysis
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: {
        availability_days: true,
        interests: true,
        location: true,
        skills: { select: { skill_id: true } },
      },
    });

    if (user) {
      let userDays: string[] = [];
      try {
        userDays = JSON.parse(user.availability_days || '[]');
      } catch {}

      let userInterests: string[] = [];
      try {
        userInterests = JSON.parse(user.interests || '[]');
      } catch {}

      const userSkillIds = user.skills.map(s => s.skill_id);
      
      // Skills Calculation
      totalSkills = event.skills.length;
      const matchedSkills = event.skills.filter(es => userSkillIds.includes(es.skill_id));
      matchedSkillsCount = matchedSkills.length;
      skillsPercent = totalSkills > 0 
        ? Math.round((matchedSkills.reduce((sum, s) => sum + s.weight, 0) / event.skills.reduce((sum, s) => sum + s.weight, 0)) * 100) 
        : 100;

      // Availability Calculation
      eventDay = new Date(event.event_date).toLocaleDateString('en-US', { weekday: 'long' });
      isAvailable = userDays.includes(eventDay);

      // Focus Area Calculation
      isInterested = event.category ? userInterests.includes(event.category) : false;

      // Proximity Calculation
      userCity = user.location;
      eventCity = event.location;
      isLocationMatched = !!(userCity && eventCity && userCity.trim().toLowerCase() === eventCity.trim().toLowerCase());
    }

    if (event.status === 'completed') {
        const att = await prisma.attendance.findFirst({
            where: { event_id: event.id, user_id: session.id, status: 'present' }
        });
        if (att) {
            canEvaluateOrg = true;
            const rating = await prisma.eventRating.findUnique({
                where: {
                    event_id_volunteer_id: {
                        event_id: event.id,
                        volunteer_id: session.id
                    }
                }
            });
            alreadyEvaluated = !!rating;
        }
    }
  }

  return (
    <main className="bg-slate-50 dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 pb-12 font-sans">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        </Link>
        <div className="flex items-center gap-6">
            {session ? (
                <Link href={session.role === 'organization' ? '/org-dashboard' : '/volunteer-dashboard'} className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                    Dashboard
                </Link>
            ) : (
                <Link href="/login" className="text-sm font-bold text-blue-600 dark:text-blue-400">Login</Link>
            )}
            <LanguageToggle />
            <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-8 pt-28">
        
        {success && (
            <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-xl border border-emerald-200 dark:border-emerald-900/50 text-sm font-bold flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Successfully applied! The organization will review your application soon.
            </div>
        )}

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
            {/* Header / Banner */}
            <div className="h-64 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                <img src={event.banner_image ? event.banner_image : event.category === 'Technology & IT' ? '/images/tech.png' : event.category === 'Environment & Nature' ? '/images/nature.png' : '/images/community.png'} alt={event.title} className="absolute inset-0 w-full h-full object-cover opacity-50" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                <div className="relative z-10 text-center px-6">
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-widest mb-4 backdrop-blur-md">
                        {event.category || 'General'}
                    </span>
                    <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">{event.title}</h1>
                </div>
            </div>

            <div className="p-8 md:p-12">
                <div className="flex flex-col md:flex-row justify-between items-start gap-12">
                    
                    {/* Main Content */}
                    <div className="flex-1">
                        <div className="mb-10">
                            <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">The Impact Mission</h2>
                            <div className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-lg font-medium">
                                {event.description || 'No description provided.'}
                            </div>
                        </div>

                        <div className="mb-10 pt-10 border-t border-slate-100 dark:border-slate-800">
                            <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">Required Skills</h2>
                            {event.skills.length > 0 ? (
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {event.skills.map((s: any) => (
                                        <span key={s.skill_id} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold border border-blue-100 dark:border-blue-900/50">
                                            {s.skill.skill_name}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 dark:text-slate-400 italic mb-6">No specific skills required.</p>
                            )}

                            {saferScore !== null && (
                                <div className="space-y-4">
                                    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/30 via-slate-50 to-blue-50/30 dark:from-slate-900/40 dark:via-slate-900/30 dark:to-slate-950/40 border border-slate-100 dark:border-slate-800 shadow-md">
                                        <div className="flex flex-col md:flex-row items-center gap-6">
                                            {/* Left Column: Tiny Concentric Score Gauge */}
                                            <div className="flex flex-col items-center justify-center bg-white dark:bg-slate-900/60 rounded-xl p-3 border border-slate-100/80 dark:border-slate-800/40 shrink-0 w-32 text-center shadow-sm">
                                                    <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0">
                                                        <circle cx="40" cy="40" r="32" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="6.5" fill="none" />
                                                        <circle cx="40" cy="40" r="32" className="stroke-blue-600 dark:stroke-blue-500 transition-[stroke-dashoffset] duration-1000 ease-in-out" strokeWidth="6.5" fill="none" strokeDasharray="201" strokeDashoffset={201 - (201 * saferScore) / 100} strokeLinecap="round" transform="rotate(-90 40 40)" />
                                                        <text x="40" y="38" textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-white font-black text-[20px] tracking-tight">
                                                            {saferScore}%
                                                        </text>
                                                        <text x="40" y="55" textAnchor="middle" dominantBaseline="central" className="fill-blue-600 dark:fill-blue-450 font-black text-[6.5px] tracking-wider uppercase">
                                                            S.A.F.E. MATCH
                                                        </text>
                                                    </svg>
                                                <div className="mt-2 text-[8px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100/50 dark:border-emerald-900/50 uppercase tracking-widest">
                                                    <Sparkles className="w-2.5 h-2.5 animate-pulse" /> Match Active
                                                </div>
                                            </div>

                                            {/* Right Column: Super Clean, Small 4 Pillars 2x2 grid */}
                                            <div className="flex-grow grid grid-cols-2 gap-2.5 w-full">
                                                {/* S - Skills */}
                                                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shadow-sm min-w-0">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="w-6 h-6 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-450 flex items-center justify-center font-black text-[10px] shrink-0">S</span>
                                                        <span className="text-[10px] leading-tight text-slate-700 dark:text-slate-350 font-black truncate">
                                                            {totalSkills > 0 ? `${matchedSkillsCount}/${totalSkills} Skills` : "No Skills"}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-black text-blue-600 dark:text-blue-405 shrink-0 bg-blue-50/50 dark:bg-blue-950/40 px-1.5 py-0.5 rounded border border-blue-100/50 dark:border-blue-900/30">
                                                        +{((skillsPercent * 35) / 100).toFixed(1)}%
                                                    </span>
                                                </div>

                                                {/* A - Availability */}
                                                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shadow-sm min-w-0">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="w-6 h-6 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-450 flex items-center justify-center font-black text-[10px] shrink-0">A</span>
                                                        <span className="text-[10px] leading-tight text-slate-700 dark:text-slate-350 font-black truncate" title={isAvailable ? `Free on ${eventDay || 'Event Day'}!` : `Unavailable`}>
                                                            {isAvailable ? `Free ${eventDay || ''}` : `Unavailable`}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-405 shrink-0 bg-emerald-50/50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-100/50 dark:border-emerald-900/30">
                                                        +{isAvailable ? 25 : 0}%
                                                    </span>
                                                </div>

                                                {/* F - Focus Area */}
                                                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shadow-sm min-w-0">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="w-6 h-6 rounded bg-pink-50 dark:bg-pink-950 text-pink-600 dark:text-pink-455 flex items-center justify-center font-black text-[10px] shrink-0">F</span>
                                                        <span className="text-[10px] leading-tight text-slate-700 dark:text-slate-350 font-black truncate" title={isInterested ? `Matched Focus` : `No Focus Match`}>
                                                            {isInterested ? `Matched Focus` : `No Focus`}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-black text-pink-600 dark:text-pink-405 shrink-0 bg-pink-50/50 dark:bg-pink-950/40 px-1.5 py-0.5 rounded border border-pink-100/50 dark:border-pink-900/30">
                                                        +{isInterested ? 20 : 0}%
                                                    </span>
                                                </div>

                                                {/* E - Proximity */}
                                                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/40 border border-slate-100/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shadow-sm min-w-0">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        <span className="w-6 h-6 rounded bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-455 flex items-center justify-center font-black text-[10px] shrink-0">E</span>
                                                        <span className="text-[10px] leading-tight text-slate-700 dark:text-slate-350 font-black truncate" title={`Event: ${eventCity || 'TBA'} vs Your city: ${userCity || 'Not Set'}`}>
                                                            {eventCity === userCity ? `${eventCity}` : `${eventCity || 'TBA'} vs ${userCity || 'Aqaba'}`}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-black text-purple-600 dark:text-purple-405 shrink-0 bg-purple-50/50 dark:bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-100/50 dark:border-purple-900/30">
                                                        +{isLocationMatched ? 20 : 4}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-10 border-t border-slate-100 dark:border-slate-800">
                             <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-6">Organization</h2>
                             <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl font-black text-slate-900 dark:text-white">
                                     {org_name.substring(0, 1)}
                                 </div>
                                 <div>
                                 <p className="font-black text-slate-900 dark:text-white">{org_name}</p>
                                     <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Verified Host</p>
                                 </div>
                             </div>
                        </div>
                    </div>

                    {/* Sidebar / Meta Details */}
                    <div className="w-full md:w-64 shrink-0">
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 sticky top-24">
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                        <Calendar className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Date & Time</span>
                                        <p className="font-black text-slate-900 dark:text-white text-xs">{eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                                        <p className="font-bold text-slate-500 dark:text-slate-400 text-[10px]">{eventDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                                        <MapPin className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Location</span>
                                        <p className="font-black text-slate-900 dark:text-white text-xs">{event.location || 'TBA'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                                        <Users className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <span className="block text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-0.5">Target Capacity</span>
                                        <p className="font-black text-slate-900 dark:text-white text-xs">{event.required_volunteers} Volunteers</p>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                                    {!session ? (
                                        <Link href="/login" className="block w-full py-2.5 text-center rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-black dark:hover:bg-blue-500 text-white font-black text-xs transition-all shadow-lg shadow-slate-200 dark:shadow-blue-900/10">
                                            Login to Apply
                                        </Link>
                                    ) : session.role === 'volunteer' ? (
                                        event.status === 'completed' ? (
                                            canEvaluateOrg ? (
                                                alreadyEvaluated ? (
                                                    <div className="w-full py-2.5 text-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-black text-xs border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center gap-1.5">
                                                        <CheckCircle className="w-3.5 h-3.5" /> Rated Organization
                                                    </div>
                                                ) : (
                                                    <EvaluateOrgClient eventId={event.id} orgId={event.org_id!} />
                                                )
                                            ) : (
                                                <div className="w-full py-2.5 text-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 font-black text-xs cursor-not-allowed">
                                                    Event Completed
                                                </div>
                                            )
                                        ) : hasApplied ? (
                                            <div className="space-y-2">
                                                <div className="w-full py-2.5 text-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-black text-xs border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center gap-1.5">
                                                    <CheckCircle className="w-3.5 h-3.5" /> Application Sent
                                                </div>
                                                <WithdrawLink eventId={event.id} />
                                            </div>
                                        ) : event.status === 'open' ? (
                                            <form action="/api/events/apply" method="POST">
                                                <input type="hidden" name="event_id" value={event.id} />
                                                <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs transition-all shadow-lg shadow-blue-500/30 transform active:scale-[0.98]">
                                                    Apply Now
                                                </button>
                                            </form>
                                        ) : (
                                            <div className="w-full py-2.5 text-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 font-black text-xs cursor-not-allowed">
                                                Event Closed
                                            </div>
                                        )
                                    ) : (
                                        <p className="text-[10px] text-center text-slate-500 dark:text-slate-400 font-bold italic">Organizations cannot apply to events.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}
