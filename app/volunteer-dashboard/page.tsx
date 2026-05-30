import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import {
  calculateMatchScoresWithProfile,
  calculateReliabilityScore,
  getVolunteerMatchProfile
} from '@/lib/safer';
import Link from 'next/link';
import { 
  Sun, 
  Clock, 
  Star, 
  Award, 
  Search, 
  ChevronDown, 
  Sparkles, 
  ArrowRight, 
  LayoutGrid, 
  SearchX,
  Calendar,
  MapPin,
  Users,
  CheckCircle,
  X
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { EventCard } from '@/components/event-card';
import { RecommendedSlider } from '@/components/recommended-slider';
import { WithdrawLink } from '@/components/withdraw-link';
import { EvaluateOrgClient } from '@/components/evaluate-org-client';
import { AIChatLoader } from '@/components/ai-chat-loader';
import { EVENT_CATEGORIES, JORDAN_CITIES } from '@/lib/constants';
import { ApplyButton } from '@/components/apply-button';

const EVENTS_PER_PAGE = 6;
const MAX_RECOMMENDATIONS = 10;

/**
 * Volunteer Dashboard Page
 * ------------------------
 * This is a "Server Component". It runs on the server, fetches data from the DB,
 * and sends the finished HTML to your browser.
 */
export default async function VolunteerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // --- 1. SESSION CHECK ---
  // Ensure the user is logged in as a volunteer
  const session = await getSession();
  if (!session || session.role !== 'volunteer') {
    redirect('/login');
  }

  // --- 2. GET FILTERS FROM URL ---
  // If the URL is /volunteer-dashboard?location=Amman, params.location will be "Amman"
  const params = await searchParams;
  const view = params.view || 'all';
  const categoryFilter = params.category || '';
  const locationFilter = params.location || '';
  const searchQuery = params.search || '';
  const page = Number(params.page) || 1;
  const limit = EVENTS_PER_PAGE; // How many regular events to show per page
  const offset = (page - 1) * limit;

  // Build Prisma where clause from the active filters
  const whereClause: any = { status: 'open' };
  if (locationFilter) whereClause.location = { contains: String(locationFilter) };
  if (categoryFilter) whereClause.category = String(categoryFilter);
  if (searchQuery) {
    whereClause.OR = [
      { title:       { contains: String(searchQuery) } },
      { description: { contains: String(searchQuery) } },
    ];
  }

  const matchProfilePromise = getVolunteerMatchProfile(session.id);
  const totalEventsCountPromise = prisma.event.count({ where: whereClause });
  const rawEventsPromise = prisma.event.findMany({
    where: whereClause,
    include: {
      org: { select: { name: true, profile_pic: true } },
      applications: {
        where: { user_id: session.id },
        select: { id: true },
      },
      _count: { select: { applications: true } },
    },
    orderBy: { event_date: 'asc' },
    skip: offset,
    take: limit,
  });
  const recommendationCandidatesPromise = prisma.event.findMany({
    where: { status: 'open' },
    select: {
      id: true,
      event_date: true,
      category: true,
      location: true,
    },
    orderBy: { event_date: 'asc' },
    take: 120,
  });
  const reliabilityScorePromise = calculateReliabilityScore(session.id);
  const attendedEventsPromise = prisma.attendance.count({
    where: { user_id: session.id, status: 'present' }
  });

  const [
    matchProfile,
    totalEventsCount,
    rawEvents,
    recommendationCandidates,
    reliabilityScore,
    attendedEvents
  ] = await Promise.all([
    matchProfilePromise,
    totalEventsCountPromise,
    rawEventsPromise,
    recommendationCandidatesPromise,
    reliabilityScorePromise,
    attendedEventsPromise,
  ]);

  // --- 4. FETCH TOTAL COUNT (For Pagination) ---
  const totalPages = Math.ceil(totalEventsCount / limit);

  // --- 5. FETCH PAGED EVENTS (with applied status per user + applicant count) ---
  // Calculate Match Scores for all raw events
  const eventsWithScores = await calculateMatchScoresWithProfile(matchProfile, rawEvents);

  // --- 6. RECOMMENDATIONS ALGORITHM (S.A.F.E. Match Engine) ---
  // Score every open event, but first load only the fields needed for S.A.F.E.
  // Then fetch full card data only for the final top recommendations.
  const allScored = await calculateMatchScoresWithProfile(matchProfile, recommendationCandidates);
  const topRecommendationScores = allScored
    .filter(e => (e.safeScore ?? e.saferScore ?? 0) > 80)
    .sort((a, b) => (b.safeScore ?? b.saferScore ?? 0) - (a.safeScore ?? a.saferScore ?? 0))
    .slice(0, MAX_RECOMMENDATIONS);

  const topRecommendationIds = topRecommendationScores.map(e => e.id);
  const topRecommendationScoresById = new Map(
    topRecommendationScores.map(e => [e.id, {
      safeScore: e.safeScore,
      saferScore: e.saferScore,
      safeReason: e.safeReason,
      saferReason: e.saferReason,
    }])
  );

  const topRecommendationCards = topRecommendationIds.length > 0
    ? await prisma.event.findMany({
        where: { id: { in: topRecommendationIds } },
        include: {
          org: { select: { name: true, profile_pic: true } },
          applications: {
            where: { user_id: session.id },
            select: { id: true },
          },
          _count: { select: { applications: true } },
        },
      })
    : [];

  const topRecommendations = topRecommendationIds
    .map(id => {
      const event = topRecommendationCards.find(e => e.id === id);
      const score = topRecommendationScoresById.get(id);
      return event && score ? { ...event, ...score } : null;
    })
    .filter(Boolean);

  // Helper function to build links for different pages
  const getPageLink = (p: number) => {
    const sp = new URLSearchParams();
    if (view) sp.set('view', String(view));
    if (categoryFilter) sp.set('category', String(categoryFilter));
    if (locationFilter) sp.set('location', String(locationFilter));
    if (searchQuery) sp.set('search', String(searchQuery));
    sp.set('page', p.toString());
    return `/volunteer-dashboard?${sp.toString()}`;
  };

  const getCloseLink = () => {
    const sp = new URLSearchParams();
    if (view) sp.set('view', String(view));
    if (categoryFilter) sp.set('category', String(categoryFilter));
    if (locationFilter) sp.set('location', String(locationFilter));
    if (searchQuery) sp.set('search', String(searchQuery));
    return `/volunteer-dashboard?${sp.toString()}`;
  };

  // --- 8. FETCH ACTIVE EVENT DETAILS FOR POPUP MODAL ---
  const detailsIdStr = params.details;
  let modalData: any = null;

  if (detailsIdStr) {
    const detailsId = Number(detailsIdStr);
    const mEvent = await prisma.event.findUnique({
      where: { id: detailsId },
      include: {
        org: { select: { name: true } },
        skills: { include: { skill: true } }
      }
    });

    if (mEvent) {
      const scoredEvents = await calculateMatchScoresWithProfile(matchProfile, [mEvent]);
      const scoredEvent = scoredEvents[0];
      const saferScore = scoredEvent.safeScore ?? scoredEvent.saferScore ?? 0;
      const saferReason = scoredEvent.safeReason ?? scoredEvent.saferReason ?? '';

      const existingApp = await prisma.application.findFirst({
        where: { event_id: mEvent.id, user_id: session.id },
        select: { id: true }
      });
      const hasApplied = !!existingApp;

      let canEvaluateOrg = false;
      let alreadyEvaluated = false;
      if (mEvent.status === 'completed') {
        const att = await prisma.attendance.findFirst({
          where: { event_id: mEvent.id, user_id: session.id, status: 'present' }
        });
        if (att) {
          canEvaluateOrg = true;
          const rating = await prisma.eventRating.findUnique({
            where: {
              event_id_volunteer_id: {
                event_id: mEvent.id,
                volunteer_id: session.id
              }
            }
          });
          alreadyEvaluated = !!rating;
        }
      }

      let skillsPercent = 100;
      let matchedSkillsCount = 0;
      let totalSkills = 0;
      let eventDay = '';
      let isAvailable = false;
      let isInterested = false;
      let userCity: string | null = null;
      let eventCity: string | null = null;
      let isLocationMatched = false;

      const user = await prisma.user.findUnique({
        where: { id: session.id },
        select: {
          availability_days: true,
          interests: true,
          location: true,
          skills: { select: { skill_id: true } }
        }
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

        totalSkills = mEvent.skills.length;
        const matchedSkills = mEvent.skills.filter(es => userSkillIds.includes(es.skill_id));
        matchedSkillsCount = matchedSkills.length;
        skillsPercent = totalSkills > 0
          ? Math.round((matchedSkills.reduce((sum, s) => sum + s.weight, 0) / mEvent.skills.reduce((sum, s) => sum + s.weight, 0)) * 100)
          : 100;

        eventDay = new Date(mEvent.event_date).toLocaleDateString('en-US', { weekday: 'long' });
        isAvailable = userDays.includes(eventDay);
        isInterested = mEvent.category ? userInterests.includes(mEvent.category) : false;
        userCity = user.location;
        eventCity = mEvent.location;
        isLocationMatched = !!(userCity && eventCity && userCity.trim().toLowerCase() === eventCity.trim().toLowerCase());
      }

      modalData = {
        event: mEvent,
        org_name: mEvent.org?.name ?? 'Unknown',
        eventDate: new Date(mEvent.event_date),
        hasApplied,
        saferScore,
        saferReason,
        canEvaluateOrg,
        alreadyEvaluated,
        skillsPercent,
        matchedSkillsCount,
        totalSkills,
        eventDay,
        isAvailable,
        isInterested,
        userCity,
        eventCity,
        isLocationMatched
      };
    }
  }

  const dateNow = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  // --- 7. RENDER THE PAGE ---
  return (
    <>
      <main className="bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 min-h-screen">
        {/* Navigation Bar */}
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 w-full z-50">
        <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        <div className="flex items-center gap-6">
            <Link href="/volunteer-dashboard" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Dashboard
            </Link>
            <Link href="/my-applications" className="text-sm font-semibold text-slate-500 hover:text-blue-600">My Applications</Link>
            <Link href="/profile" className="text-sm font-semibold text-slate-500 hover:text-blue-600">Profile</Link>
            <LanguageToggle />
            <ThemeToggle />
            <a href="/api/logout" className="text-sm font-semibold text-rose-500 hover:text-rose-600">Logout</a>
        </div>
      </nav>

      <div className="flex-1 pt-28 pb-12 px-8 max-w-[1600px] mx-auto">
        
        {/* Welcome Header & Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
            <div className="md:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 flex items-center shadow-sm">
                <div>
                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5"><Sun className="w-3.5 h-3.5" /> {dateNow.toUpperCase()}</p>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Hi, <span className="text-blue-600">{session.name}</span></h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Ready to make a difference today?</p>
                </div>
            </div>

            <StatCard icon={<Clock />} title="Tracked" value={String(attendedEvents)} subtitle="Events Attended" />
            <StatCard icon={<Star />} title="Rating" value={reliabilityScore.toFixed(1)} subtitle="Reliability Score" />
        </div>

        {/* Recommendations Section */}
        {view === 'all' && topRecommendations.length > 0 && (
            <RecommendedSlider events={topRecommendations} />
        )}

        {/* Filter Section */}
        <div className="mb-8">
            <form method="GET" className="flex flex-col xl:flex-row gap-3 w-full">
                <div className="relative flex-[1.5]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="text" name="search" defaultValue={searchQuery} placeholder="Search opportunities" className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-xs font-medium outline-none shadow-sm" />
                </div>
                
                <div className="flex flex-wrap lg:flex-nowrap gap-2 flex-[2.5]">
                    <SelectFilter name="location" defaultValue={locationFilter} label="All Locations" options={JORDAN_CITIES} />
                    <SelectFilter name="category" defaultValue={categoryFilter} label="All Categories" options={EVENT_CATEGORIES} />
                    <button type="submit" className="px-6 py-2.5 bg-slate-900 dark:bg-blue-600 text-white rounded-full text-xs font-bold transition-all shadow-sm hover:shadow-md">
                        Filter
                    </button>
                </div>
            </form>
        </div>

        {/* Main Event Grid */}
        <h3 className="text-base font-black text-slate-800 dark:text-slate-200 uppercase flex items-center gap-2 mb-8">
            <LayoutGrid className="w-5 h-5 text-blue-500" /> All Opportunities
        </h3>

        {eventsWithScores.length === 0 ? (
            <div className="py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                <SearchX className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-black text-slate-800 dark:text-white">No matches found</h3>
                <p className="text-slate-400 mt-2 font-medium">Try adjusting your filters or search query.</p>
            </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {eventsWithScores.map((event: any) => <EventCard key={event.id} event={event} />)}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                    {page > 1 && <PaginationLink href={getPageLink(page - 1)} label="Previous" />}
                    {[...Array(totalPages)].map((_, i) => (
                        <PaginationLink key={i} href={getPageLink(i + 1)} label={(i + 1).toString()} active={page === (i + 1)} />
                    ))}
                    {page < totalPages && <PaginationLink href={getPageLink(page + 1)} label="Next" />}
                </div>
            )}
          </>
        )}

      </div>

      {/* Pop-up Modal Overlay */}
      {modalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-2xl overflow-hidden relative flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button top-right */}
            <Link 
              href={getCloseLink()} 
              className="absolute top-4 right-4 z-50 w-8 h-8 rounded-full bg-slate-900/40 hover:bg-slate-900/60 text-white flex items-center justify-center transition-all backdrop-blur-sm border border-white/20"
            >
              <X className="w-4 h-4" />
            </Link>

            {/* Modal Cover Image Banner */}
            <div className="h-36 w-full relative overflow-hidden bg-slate-900 shrink-0">
              <img 
                src={modalData.event.banner_image ? modalData.event.banner_image : modalData.event.category === 'Technology & IT' ? '/images/tech.png' : modalData.event.category === 'Environment & Nature' ? '/images/nature.png' : '/images/community.png'} 
                alt={modalData.event.title} 
                className="w-full h-full object-cover opacity-60" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/35 to-transparent"></div>
              <div className="absolute bottom-4 left-5 right-5 text-left">
                <span className="inline-block px-2.5 py-0.5 rounded bg-blue-500/25 border border-blue-550/40 text-blue-200 text-[10px] font-black uppercase tracking-wider mb-1.5 backdrop-blur-md">
                  {modalData.event.category || 'General'}
                </span>
                <h1 className="text-lg md:text-xl font-black text-white leading-tight drop-shadow-md">{modalData.event.title}</h1>
              </div>
            </div>

            {/* Modal Body (Balanced 2-Column Grid) */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0 items-stretch bg-white dark:bg-slate-900">
              {/* Left Column: Mission Description, Skills, & SAFE Match */}
              <div className="space-y-4 flex flex-col justify-between min-w-0">
                {/* Description */}
                <div>
                  <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">The Impact Mission</h2>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs font-semibold max-h-20 overflow-y-auto pr-1">
                    {modalData.event.description || 'No description provided.'}
                  </p>
                </div>

                {/* Skills */}
                <div>
                  <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">Required Skills</h2>
                  {modalData.event.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {modalData.event.skills.slice(0, 4).map((s: any) => (
                        <span key={s.skill_id} className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-black border border-blue-100 dark:border-blue-900/40">
                          {s.skill.skill_name}
                        </span>
                      ))}
                      {modalData.event.skills.length > 4 && (
                        <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-505 dark:text-slate-400 rounded-lg text-[10px] font-black border border-slate-200 dark:border-slate-700">
                          +{modalData.event.skills.length - 4} More
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-450 italic">No specific skills required.</p>
                  )}
                </div>

                {/* S.A.F.E. Match Analysis */}
                {modalData.saferScore !== null && (
                  <div>
                    <h2 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-blue-500 animate-pulse" /> S.A.F.E. Match Score
                    </h2>
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-50/20 via-slate-50/50 to-blue-50/20 dark:from-slate-900/40 dark:via-slate-900/30 dark:to-slate-950/40 border border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
                      {/* Gauge */}
                      <div className="flex flex-col items-center justify-center bg-white dark:bg-slate-900/70 rounded-xl p-2 border border-slate-100 dark:border-slate-800 shrink-0 w-20 text-center shadow-sm">
                        <div className="relative w-12 h-12 flex items-center justify-center">
                          <svg viewBox="0 0 80 80" className="w-12 h-12 shrink-0">
                            <circle cx="40" cy="40" r="32" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="8.5" fill="none" />
                            <circle cx="40" cy="40" r="32" className="stroke-blue-600 dark:stroke-blue-500 transition-[stroke-dashoffset] duration-1000 ease-in-out" strokeWidth="8.5" fill="none" strokeDasharray="201" strokeDashoffset={201 - (201 * modalData.saferScore) / 100} strokeLinecap="round" transform="rotate(-90 40 40)" />
                            <text x="40" y="38" textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-white font-black text-[18px] tracking-tight">
                              {modalData.saferScore}%
                            </text>
                            <text x="40" y="55" textAnchor="middle" dominantBaseline="central" className="fill-blue-600 dark:fill-blue-400 font-black text-[7px] tracking-widest">
                              S.A.F.E.
                            </text>
                          </svg>
                        </div>
                      </div>

                      {/* 2x2 grid */}
                      <div className="flex-grow grid grid-cols-2 gap-1.5 w-full">
                        <div className="p-1 rounded-lg bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1 shadow-sm min-w-0">
                          <span className="w-3.5 h-3.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-450 flex items-center justify-center font-black text-[8px] shrink-0">S</span>
                          <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 truncate">
                            {modalData.totalSkills > 0 ? `${modalData.matchedSkillsCount}/${modalData.totalSkills}` : "No Req"}
                          </span>
                        </div>
                        <div className="p-1 rounded-lg bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1 shadow-sm min-w-0">
                          <span className="w-3.5 h-3.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-450 flex items-center justify-center font-black text-[8px] shrink-0">A</span>
                          <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 truncate">
                            {modalData.isAvailable ? `Free` : `Busy`}
                          </span>
                        </div>
                        <div className="p-1 rounded-lg bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1 shadow-sm min-w-0">
                          <span className="w-3.5 h-3.5 rounded bg-pink-50 dark:bg-pink-950 text-pink-600 dark:text-pink-450 flex items-center justify-center font-black text-[8px] shrink-0">F</span>
                          <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 truncate">
                            {modalData.isInterested ? `Matched` : `General`}
                          </span>
                        </div>
                        <div className="p-1 rounded-lg bg-white dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1 shadow-sm min-w-0">
                          <span className="w-3.5 h-3.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-455 flex items-center justify-center font-black text-[8px] shrink-0">E</span>
                          <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300 truncate">
                            {modalData.eventCity === modalData.userCity ? `Local` : `${modalData.eventCity || 'TBA'}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Host Partner, Location Info & Actions Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-800/60 flex flex-col justify-between space-y-4">
                {/* Host Partner Profile */}
                <div className="flex items-center gap-3 border-b border-slate-200/50 dark:border-slate-700 pb-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow shadow-blue-500/20">
                    {modalData.org_name.substring(0, 1)}
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 dark:text-white leading-none">{modalData.org_name}</p>
                    <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1 block">Verified Partner Host</span>
                  </div>
                </div>

                {/* Quick Info Grid */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-blue-550 dark:text-blue-450 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider leading-none">Date & Time</span>
                      <p className="font-bold text-slate-800 dark:text-slate-300 text-[11px] truncate leading-tight mt-0.5">
                        {modalData.eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {modalData.eventDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-rose-500 dark:text-rose-455 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider leading-none">Location Venue</span>
                      <p className="font-bold text-slate-800 dark:text-slate-300 text-[11px] truncate leading-tight mt-0.5">{modalData.event.location || 'TBA'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-emerald-555 dark:text-emerald-450 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wider leading-none">Capacity Target</span>
                      <p className="font-bold text-slate-800 dark:text-slate-300 text-[11px] truncate leading-tight mt-0.5">{modalData.event.required_volunteers} Volunteers Needed</p>
                    </div>
                  </div>
                </div>

                {/* Dynamic Client action at the bottom of Right Column */}
                <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700 flex flex-col justify-end mt-auto">
                  {modalData.event.status === 'completed' ? (
                    modalData.canEvaluateOrg ? (
                      modalData.alreadyEvaluated ? (
                        <div className="w-full py-2.5 text-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-450 font-black text-xs border border-emerald-100/55 dark:border-emerald-900/50 flex items-center justify-center gap-1 uppercase tracking-wider">
                          <CheckCircle className="w-3.5 h-3.5" /> Rated Host Partner
                        </div>
                      ) : (
                        <EvaluateOrgClient eventId={modalData.event.id} orgId={modalData.event.org_id!} />
                      )
                    ) : (
                      <div className="w-full py-2.5 text-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-450 dark:text-slate-500 font-black text-xs cursor-not-allowed uppercase tracking-wider">
                        Completed
                      </div>
                    )
                  ) : (
                    <div className="flex flex-col gap-2 w-full">
                      <ApplyButton eventId={modalData.event.id} initiallyApplied={modalData.hasApplied} />
                      {modalData.hasApplied && (
                        <WithdrawLink eventId={modalData.event.id} />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </main>
      <AIChatLoader />
    </>
  );
}

// --- SMALL HELPER COMPONENTS (To keep code clean) ---

function StatCard({ icon, title, value, subtitle }: any) {
    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-500">{icon}</div>
                <div>
                    <p className="text-[8px] font-black text-blue-600 uppercase tracking-wider mb-0.5">{title}</p>
                    <span className="text-[22px] leading-none font-black text-slate-800 dark:text-white">{value}</span>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">{subtitle}</p>
                </div>
            </div>
        </div>
    );
}

function SelectFilter({ name, defaultValue, label, options }: any) {
    return (
        <div className="relative flex-1 min-w-[120px]">
            <select name={name} defaultValue={defaultValue} className="w-full pl-3 pr-7 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full text-xs font-bold text-slate-600 dark:text-slate-400 outline-none appearance-none cursor-pointer">
                <option value="">{label}</option>
                {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
    );
}

function PaginationLink({ href, label, active = false }: any) {
    return (
        <Link href={href} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            active ? 'bg-blue-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:border-blue-500'
        }`}>
            {label}
        </Link>
    );
}
