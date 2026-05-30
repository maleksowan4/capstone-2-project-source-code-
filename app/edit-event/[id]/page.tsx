import { redirect, notFound } from 'next/navigation';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { EventBannerUpload } from '@/components/event-banner-upload';

export default async function EditEventPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>,
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await getSession();
  
  if (!session || session.role !== 'organization') {
    redirect('/login');
  }

  const resolvedParams = await params;
  const eventId = resolvedParams.id;
  const resolvedSearchParams = await searchParams;
  const success = resolvedSearchParams.success === 'updated';

  const event = await prisma.event.findFirst({
    where: {
      id: parseInt(eventId, 10),
      org_id: session.id,
    },
  });
  
  if (!event) {
      notFound();
  }

  return (
    <main className="bg-slate-50 min-h-screen text-slate-900 pb-12 font-sans">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        <div className="flex items-center gap-6">
            <Link href="/org-dashboard" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Dashboard
            </Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-8 pt-28">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <h1 className="text-2xl font-black text-slate-900 mb-2">Edit Event</h1>
            <p className="text-slate-500 font-medium text-sm mb-8">Update the details for &quot;{event.title}&quot;.</p>

            {success && (
                <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 text-sm font-bold">
                    Event updated successfully!
                </div>
            )}

            <form action="/api/events/update" method="POST" encType="multipart/form-data" className="space-y-6">
                <input type="hidden" name="event_id" value={event.id} />
                
                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Event Title *</label>
                    <input type="text" name="title" defaultValue={event.title} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Description</label>
                    <textarea name="description" defaultValue={event.description ?? undefined} rows={4} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all resize-none"></textarea>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Event Banner Image</label>
                    <EventBannerUpload defaultImage={event.banner_image} />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Location</label>
                    <input type="text" name="location" defaultValue={event.location ?? undefined} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all" />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Status</label>
                    <select name="status" defaultValue={event.status} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all bg-white">
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>

                <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                    <button type="submit" className="px-8 py-3 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow-lg shadow-slate-900/20 transition-all transform active:scale-95">
                        Save Changes
                    </button>
                </div>
            </form>
        </div>
      </div>
    </main>
  );
}
