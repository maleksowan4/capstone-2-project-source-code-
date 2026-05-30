import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Calendar, MapPin, ArrowLeft, ChevronRight, Clock, CheckCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { WithdrawButton } from '@/components/withdraw-button';
import { EvaluateOrgButton } from '@/components/evaluate-org-button';

export default async function MyApplicationsPage() {
  const session = await getSession();

  if (!session || session.role !== 'volunteer') {
    redirect('/login');
  }

  // Fetch applications for this volunteer with event and org data
  const applications = await prisma.application.findMany({
    where: { user_id: session.id },
    include: {
      event: {
        select: {
          id: true,
          title: true,
          event_date: true,
          location: true,
          status: true,
          org_id: true,
          org: { select: { name: true } },
          ratings: {
            where: { volunteer_id: session.id }
          }
        },
      },
    },
    orderBy: { applied_at: 'desc' },
  });

  // Flatten for easy access in JSX
  const flatApplications = applications.map((a) => ({
    ...a,
    title: a.event?.title,
    event_date: a.event?.event_date,
    location: a.event?.location,
    org_name: a.event?.org?.name,
    org_id: a.event?.org_id,
    event_status: a.event?.status,
    has_rated: (a.event?.ratings?.length ?? 0) > 0,
  }));

  return (
    <main className="bg-slate-50 dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 pb-12 font-sans">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        <div className="flex items-center gap-6">
            <Link href="/volunteer-dashboard" className="text-sm font-semibold text-slate-500 hover:text-blue-600">
                Dashboard
            </Link>
            <Link href="/my-applications" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                My Applications
            </Link>
            <Link href="/profile" className="text-sm font-semibold text-slate-500 hover:text-blue-600">Profile</Link>
            <LanguageToggle />
            <ThemeToggle />
            <a href="/api/logout" className="text-sm font-semibold text-rose-500 hover:text-rose-600">Logout</a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-8 pt-28">
          <div className="mb-10">
              <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">My Activity</h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1 uppercase tracking-widest text-[10px]">Application History & Tracking</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 dark:border-slate-800">
                  <h3 className="text-[11px] font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Application Registry</h3>
              </div>

              <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                      <thead>
                          <tr className="bg-slate-50/50 dark:bg-slate-800/20">
                              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Opportunity</th>
                              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Organization</th>
                              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Event Schedule</th>
                              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                              <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Action</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                          {applications.length === 0 ? (
                              <tr>
                                  <td colSpan={5} className="px-8 py-24 text-center">
                                      <div className="flex flex-col items-center">
                                          <p className="text-slate-500 dark:text-slate-400 font-bold text-sm mb-4">No applications found in your history.</p>
                                          <Link href="/volunteer-dashboard" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20">
                                              Explore Events
                                          </Link>
                                      </div>
                                  </td>
                              </tr>
                          ) : (
                              flatApplications.map((app) => {
                                  const eventDate = new Date(app.event_date ?? 0);
                                  const isCompleted = app.event_status === 'completed';
                                  const showEvaluation = isCompleted && app.status === 'approved';

                                  return (
                                      <tr key={app.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all">
                                          <td className="px-8 py-6">
                                              <div className="font-black text-slate-900 dark:text-white text-sm group-hover:text-blue-600 transition-colors">{app.title}</div>
                                              <div className="flex items-center gap-1.5 mt-1.5">
                                                  <MapPin className="w-3 h-3 text-slate-400" />
                                                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{app.location}</span>
                                              </div>
                                          </td>
                                          <td className="px-8 py-6">
                                              <div className="flex items-center gap-2">
                                                   <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500">
                                                       {app.org_name?.[0]?.toUpperCase() ?? 'O'}
                                                   </div>
                                                   <span className="text-xs font-black text-slate-700 dark:text-slate-300">{app.org_name ?? 'Unknown'}</span>
                                              </div>
                                          </td>
                                          <td className="px-8 py-6">
                                              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                                  <Calendar className="w-3.5 h-3.5 text-blue-500" />
                                                  <span className="text-[11px] font-black uppercase tracking-tight">{eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                              </div>
                                              <div className="flex items-center gap-2 text-slate-400 mt-1">
                                                  <Clock className="w-3.5 h-3.5" />
                                                  <span className="text-[9px] font-bold uppercase tracking-tighter">{eventDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
                                              </div>
                                          </td>
                                          <td className="px-8 py-6">
                                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                                  isCompleted ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/50' :
                                                  app.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50' :
                                                  app.status === 'rejected' ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/50' :
                                                  'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50'
                                              }`}>
                                                  <span className={`w-1 h-1 rounded-full ${
                                                      isCompleted ? 'bg-indigo-500' :
                                                      app.status === 'approved' ? 'bg-emerald-500 animate-pulse' :
                                                      app.status === 'rejected' ? 'bg-rose-500' :
                                                      'bg-amber-500'
                                                  }`}></span>
                                                  {isCompleted ? 'completed' : app.status}
                                              </span>
                                          </td>
                                          <td className="px-8 py-6 text-right">
                                              <div className="flex items-center justify-end gap-2">
                                                  {showEvaluation ? (
                                                      app.has_rated ? (
                                                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-900/50">
                                                              <CheckCircle className="w-3.5 h-3.5" />
                                                              Rated
                                                          </span>
                                                      ) : (
                                                          <EvaluateOrgButton eventId={app.event_id ?? 0} orgId={app.org_id ?? 0} orgName={app.org_name ?? 'Organization'} />
                                                      )
                                                  ) : (
                                                      !isCompleted && <WithdrawButton eventId={app.event_id ?? 0} />
                                                  )}
                                                  <Link href={`/events/${app.event_id ?? 0}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-blue-500 transition-all shadow-sm">
                                                      Details
                                                      <ChevronRight className="w-3 h-3" />
                                                  </Link>
                                              </div>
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
