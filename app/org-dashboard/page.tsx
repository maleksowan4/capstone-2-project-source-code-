import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { 
  Plus, 
  Calendar, 
  Users, 
  Star, 
  FileText, 
  FileSpreadsheet, 
  FilePieChart, 
  MapPin, 
  ChevronRight
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { EventCreatedMessage } from '@/components/event-created-message';

export default async function OrgDashboard({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();

  if (!session || session.role !== 'organization') {
    redirect('/login');
  }

  const params = await searchParams;
  const eventCreated = params.success === 'event_created';

  // Fetch events created by this organization
  const eventsRaw = await prisma.event.findMany({
    where: { org_id: session.id },
    include: {
      _count: {
        select: {
          applications: true,
        },
      },
      applications: {
        where: { status: 'pending' },
        select: { id: true },
      },
    },
    orderBy: { event_date: 'desc' },
  });

  const totalEvents = eventsRaw.length;
  const totalApplicants = eventsRaw.reduce((sum, event) => sum + event._count.applications, 0);

  return (
    <main className="bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 font-sans antialiased min-h-screen pb-12">
      {/* Top Navigation */}
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 w-full z-50">
        <div className="flex items-center gap-2">
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight text-gradient">VoluNet</span>
        </div>
        <div className="flex items-center gap-6">
            <Link href="/org-dashboard" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Dashboard
            </Link>
            <Link href="/create-event" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Create Event</Link>
            <Link href="/profile" className="text-sm font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">Profile</Link>
            <LanguageToggle />
            <ThemeToggle />
            <a href="/api/logout" className="text-sm font-bold text-rose-500 hover:text-rose-600">Logout</a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-8 pt-24">
        {eventCreated && <EventCreatedMessage />}

        {/* Header Section */}
        <header className="flex justify-between items-end mb-8">
            <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Organization Console</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1 uppercase tracking-widest text-[10px]">Real-time Event Management</p>
            </div>
            <Link href="/create-event" className="btn-premium bg-slate-900 dark:bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-black shadow-xl shadow-slate-900/10 dark:shadow-blue-500/20 flex items-center gap-2">
                <Plus className="w-4 h-4" /> New Event
            </Link>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Total Events</div>
                <div className="flex items-end justify-between">
                    <div className="text-3xl font-black text-slate-900 dark:text-white leading-none">{totalEvents}</div>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                        <Calendar className="w-5 h-5" />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Candidates</div>
                <div className="flex items-end justify-between">
                    <div className="text-3xl font-black text-slate-900 dark:text-white leading-none">{totalApplicants}</div>
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                        <Users className="w-5 h-5" />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Avg Rating</div>
                <div className="flex items-end justify-between">
                    <div className="text-3xl font-black text-slate-900 dark:text-white leading-none">4.9</div>
                    <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-500">
                        <Star className="w-5 h-5 fill-current" />
                    </div>
                </div>
            </div>
        </div>

        {/* Original Table Design */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between p-6 border-b border-slate-50 dark:border-slate-800 gap-4">
                <div>
                    <h3 className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Live Event Tracker</h3>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Management Console</p>
                </div>
                
                {/* Export Toolbar */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-400 transition-all">
                        <FileText className="w-3.5 h-3.5" /> CSV
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-400 transition-all">
                        <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-[10px] font-black text-slate-600 dark:text-slate-400 transition-all">
                        <FilePieChart className="w-3.5 h-3.5" /> PDF
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-800/20">
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Event Mission</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Schedule</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Pulse</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Enrollment</th>
                            <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Control</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                        {eventsRaw.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-8 py-20 text-center text-slate-500 font-medium italic">No events created yet.</td>
                            </tr>
                        ) : (
                            eventsRaw.map((event) => {
                                const date = new Date(event.event_date);
                                const requiredVolunteers = event.required_volunteers || 1;
                                const progress = Math.min(100, Math.floor((event._count.applications / requiredVolunteers) * 100));
                                return (
                                    <tr key={event.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                                        <td className="px-8 py-6">
                                            <div className="font-black text-slate-900 dark:text-white text-sm group-hover:text-blue-600 transition-colors">{event.title}</div>
                                            <div className="flex items-center gap-1.5 mt-1.5">
                                                <MapPin className="w-3 h-3 text-slate-400" />
                                                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{event.location}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="font-black text-slate-700 dark:text-slate-300 text-[11px] uppercase tracking-tight">{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                            <div className="text-[9px] text-slate-400 dark:text-slate-500 font-bold mt-1 uppercase tracking-tighter">{date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 text-[9px] font-black uppercase tracking-widest">
                                                <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
                                                {event.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="w-36">
                                                <div className="flex justify-between text-[9px] font-black uppercase tracking-tighter mb-2 text-slate-400">
                                                    <span>{event._count.applications} / {event.required_volunteers}</span>
                                                    <span>{progress}%</span>
                                                </div>
                                                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                                    <div className="bg-slate-900 dark:bg-blue-600 h-full rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <Link href={`/manage-event/${event.id}`} className="inline-flex items-center gap-2 px-5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-[10px] font-black uppercase tracking-[0.1em] hover:border-blue-600 dark:hover:border-blue-500 transition-all shadow-sm group/btn">
                                                Manage
                                                <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </main>
  );
}
