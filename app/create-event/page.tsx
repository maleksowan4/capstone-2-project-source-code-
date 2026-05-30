import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { SkillSelector } from '@/components/skill-selector';
import { PlusCircle, LayoutGrid, Calendar, Users, MapPin, Sparkles, AlertCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { EVENT_CATEGORIES, JORDAN_CITIES } from '@/lib/constants';
import { EventBannerUpload } from '@/components/event-banner-upload';

/**
 * Create Event Page
 * -----------------
 * This page allows Organizations to launch new volunteer opportunities.
 * It's a simple form that sends data to our Database.
 */
export default async function CreateEventPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // 1. Check if user is an Organization
  const session = await getSession();
  if (!session || session.role !== 'organization') {
    redirect('/login');
  }

  // 2. Check for errors in the URL (e.g. ?error=missing_fields)
  const params = await searchParams;
  const error = params.error;

  // 3. Fetch all skills for the form
  const allSkills = await prisma.skill.findMany({
    orderBy: { skill_name: 'asc' },
  });

  return (
    <main className="bg-slate-50 dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 font-sans">
      
      {/* Simple Navigation */}
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        <div className="flex items-center gap-6">
            <Link href="/org-dashboard" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Dashboard
            </Link>
            <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-8 pt-28 pb-20">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <PlusCircle className="w-6 h-6" />
            </div>
            <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Create New Event</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Fill in the details to launch your mission.</p>
            </div>
        </div>

        {/* Error Message */}
        {error && (
            <div className="mb-8 p-4 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 rounded-2xl border border-rose-200 dark:border-rose-900/50 text-sm font-bold flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                {error === 'missing_fields' ? 'Please fill in all required fields.' : 'Error creating event. Try again.'}
            </div>
        )}

        {/* --- MAIN FORM --- */}
        {/* We use a traditional HTML form that POSTs to our API route */}
        <form action="/api/events/create" method="POST" encType="multipart/form-data" className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Left Side: General Info */}
            <div className="md:col-span-2 space-y-8">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6">General Information</h3>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2.5">Event Title *</label>
                            <input type="text" name="title" required className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 outline-none text-slate-900 dark:text-white font-medium" placeholder="e.g. Community Beach Cleanup" />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2.5">Description</label>
                            <textarea name="description" rows={6} className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 outline-none text-slate-900 dark:text-white font-medium resize-none" placeholder="What will volunteers do?"></textarea>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-2.5">Event Banner Image *</label>
                            <EventBannerUpload required />
                        </div>
                    </div>
                </div>

                {/* Skills Selector */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Required Skills</h3>
                        <span className="px-2 py-1 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> SAFE Enabled
                        </span>
                    </div>
                    <SkillSelector skills={allSkills} />
                </div>
            </div>

            {/* Right Side: Logistics */}
            <div className="space-y-8">
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm sticky top-24">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Logistics</h3>
                    
                    <div className="space-y-8">
                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <LayoutGrid className="w-3.5 h-3.5 text-blue-500" /> Category *
                            </label>
                            <select name="category" required defaultValue="" className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 outline-none text-sm font-bold text-slate-700 dark:text-slate-300">
                                <option value="" disabled>Select Category...</option>
                                {EVENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-rose-500" /> Date & Time *
                            </label>
                            <input type="datetime-local" name="event_date" required className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 outline-none text-sm font-bold text-slate-700 dark:text-slate-300" />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-emerald-500" /> City *
                            </label>
                            <select name="location" required defaultValue="" className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 outline-none text-sm font-bold text-slate-700 dark:text-slate-300">
                                <option value="" disabled>Select City...</option>
                                {JORDAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Users className="w-3.5 h-3.5 text-amber-500" /> Volunteers Needed
                            </label>
                            <input type="number" name="required_volunteers" min="1" defaultValue="5" className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 outline-none text-sm font-bold text-slate-700 dark:text-slate-300" />
                        </div>

                        <div className="pt-6">
                            <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl shadow-xl shadow-blue-500/40 transition-all text-sm uppercase tracking-widest">
                                Launch Event
                            </button>
                            <Link href="/org-dashboard" className="block w-full mt-3 py-3 text-center font-black text-slate-500 hover:bg-slate-100 rounded-2xl text-[10px] uppercase tracking-widest">
                                Cancel
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </form>
      </div>
    </main>
  );
}
