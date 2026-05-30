import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { User, Mail, Sparkles, Calendar, ArrowLeft, ShieldCheck, Star, CheckCircle, LayoutGrid } from 'lucide-react';
import { calculateReliabilityScore } from '@/lib/safer';
import { LanguageToggle } from '@/components/language-toggle';

export default async function PublicProfilePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const targetUserId = resolvedParams.id;

  // Fetch target user data
  const user = await prisma.user.findUnique({
    where: { id: parseInt(targetUserId, 10) },
  });
  if (!user) {
    notFound();
  }

  // Fetch user's skills
  const userSkills = await prisma.userSkill.findMany({
    where: { user_id: user.id },
    include: { skill: { select: { skill_name: true } } },
    orderBy: { skill: { skill_name: 'asc' } },
  });

  const userSkillsList = userSkills.map((us) => ({
    skill_name: us.skill.skill_name,
  }));

  // Parse availability
  let availableDays: string[] = [];
  try {
      availableDays = JSON.parse(user.availability_days || '[]');
  } catch(e) {
      availableDays = [];
  }

  // Fetch role-specific stats
  let reliabilityScore = 100;
  let attendedEvents = 0;
  let totalApprovedEvents = 0;
  let evaluations: any[] = [];
  let orgEvents: any[] = [];

  if (user.role === 'volunteer') {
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
  } else {
      orgEvents = await prisma.event.findMany({
          where: { org_id: user.id },
          orderBy: { created_at: 'desc' },
          take: 5
      });
  }

  return (
    <main className="bg-[#F8FAFC] dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 font-sans pb-12 transition-colors duration-500">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <div className="flex items-center gap-6">
            <Link href={session.role === 'organization' ? '/org-dashboard' : '/volunteer-dashboard'} className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Dashboard
            </Link>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800"></div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <User className="w-3.5 h-3.5" /> Public Profile
            </span>
        </div>
        <div className="flex items-center gap-4">
            <LanguageToggle />
            <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-[1400px] mx-auto px-8 pt-24">
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200/60 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden relative">
            
            {/* Header Section */}
            <div className="bg-[#0F172A] dark:bg-[#020617] px-10 py-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border-b border-white/5">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                
                <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    <div className="relative group/avatar shrink-0">
                        {user.profile_pic ? (
                            <img src={user.profile_pic} alt={user.name} className="w-28 h-28 rounded-3xl object-cover shadow-2xl shadow-blue-500/40 transform group-hover/avatar:rotate-3 transition-transform border border-slate-700/60" />
                        ) : (
                            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-blue-500/40">
                                {user.name[0].toUpperCase()}
                            </div>
                        )}
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-white dark:bg-slate-800 shadow-lg flex items-center justify-center text-blue-600">
                            <ShieldCheck className="w-4 h-4" />
                        </div>
                    </div>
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
            </div>

            {/* Dashboard Inner Grid */}
            <div className={`p-1 gap-px bg-slate-100 dark:bg-slate-800 grid grid-cols-1 ${user.role === 'volunteer' ? 'lg:grid-cols-3' : 'max-w-2xl mx-auto w-full'}`}>
                
                {/* Column 1: Identity & Bio */}
                <div className="bg-white dark:bg-slate-900 p-10 space-y-8">
                    <div className="space-y-6">
                        <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                            <User className="w-3.5 h-3.5" /> Identity Profile
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Display Name</h4>
                                <p className="text-slate-900 dark:text-white font-bold">{user.name}</p>
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Manifesto / Bio</h4>
                                <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                                    {user.bio || 'No bio provided yet.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {user.role === 'volunteer' ? (
                    <>
                        {/* Column 2: Skills Selection */}
                        <div className="bg-white dark:bg-slate-900 p-10 space-y-8 border-x border-slate-100 dark:border-slate-800">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Sparkles className="w-3.5 h-3.5" /> S.A.F.E. Skills
                                </h3>
                                {userSkillsList.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {userSkillsList.map((s: any) => (
                                            <span key={s.skill_name} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold border border-blue-100 dark:border-blue-900/50">
                                                {s.skill_name}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-slate-500 dark:text-slate-400 text-sm italic">No skills added yet.</p>
                                )}
                            </div>
                        </div>

                        {/* Column 3: Stats, Availability & Evaluations */}
                        <div className="bg-white dark:bg-slate-900 p-10 space-y-8">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Star className="w-3.5 h-3.5" /> Performance Stats
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reliability</p>
                                        <p className="text-2xl font-black text-slate-900 dark:text-white">{Math.round(reliabilityScore)}%</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Attended</p>
                                        <p className="text-xl font-black text-slate-900 dark:text-white">{attendedEvents} / {Math.max(attendedEvents, totalApprovedEvents)} events</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                                <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Calendar className="w-3.5 h-3.5" /> Weekly Availability
                                </h3>
                                {availableDays.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {availableDays.map((day: string) => (
                                            <span key={day} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 capitalize">
                                                {day}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-slate-500 dark:text-slate-400 text-sm italic">No availability set.</p>
                                )}
                            </div>

                            <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                                <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Star className="w-3.5 h-3.5" /> Feedback from Last 3 Attended Events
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
                                                        <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed italic">
                                                            "{f.comment}"
                                                        </p>
                                                    ) : (
                                                        <p className="text-[11px] text-slate-400 dark:text-slate-500 italic">No comment left.</p>
                                                    )}
                                                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px] font-bold text-slate-400 dark:text-slate-500 border-t border-slate-200/50 dark:border-slate-800/50 pt-2">
                                                        <div>Commitment: <span className="text-slate-600 dark:text-slate-400">{f.rating_commitment || 5}/5</span></div>
                                                        <div>Punctuality: <span className="text-slate-600 dark:text-slate-400">{f.rating_punctuality || 5}/5</span></div>
                                                        <div>Teamwork: <span className="text-slate-600 dark:text-slate-400">{f.rating_teamwork || 5}/5</span></div>
                                                        <div>Impact: <span className="text-slate-600 dark:text-slate-400">{f.rating_impact || 5}/5</span></div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="text-slate-500 dark:text-slate-400 text-xs italic">No evaluations received yet.</p>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Column 2 & 3 combined: Org Events */}
                        <div className="bg-white dark:bg-slate-900 p-10 lg:col-span-2 border-l border-slate-100 dark:border-slate-800">
                            <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-6">
                                <LayoutGrid className="w-3.5 h-3.5" /> Organization Events
                            </h3>
                            {orgEvents.length > 0 ? (
                                <div className="space-y-4">
                                    {orgEvents.map((event: any) => (
                                        <Link href={`/events/${event.id}`} key={event.id} className="block p-5 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1 block">{event.category}</span>
                                                    <h4 className="font-black text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{event.title}</h4>
                                                    <p className="text-xs font-bold text-slate-400 mt-1 flex items-center gap-2">
                                                        <Calendar className="w-3 h-3" /> {new Date(event.event_date).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${
                                                    event.status === 'open' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                                    event.status === 'completed' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                                                    'bg-slate-100 text-slate-500 border border-slate-200'
                                                }`}>
                                                    {event.status}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                                    <p className="text-slate-500 dark:text-slate-400 font-medium">No events published yet.</p>
                                </div>
                            )}
                        </div>
                    </>
                )}

            </div>
        </div>
      </div>
    </main>
  );
}
