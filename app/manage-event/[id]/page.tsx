import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { ManageEventClient } from '@/components/manage-event-client';

export default async function ManageEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params;
  const eventId = resolvedParams.id;

  const session = await getSession();

  // Only orgs can manage
  if (!session || session.role !== 'organization') {
    redirect('/login');
  }

  // Fetch the event and ensure it belongs to the logged-in org
  const event = await prisma.event.findFirst({
    where: {
      id: parseInt(eventId, 10),
      org_id: session.id,
    },
    include: {
      attendance: true,
      feedback: true,
      applications: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { applied_at: 'desc' },
      },
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <main className="bg-slate-50 dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 pb-12 font-sans transition-colors duration-500">
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center shadow-sm fixed top-0 left-0 right-0 w-full z-50">
        <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Volu<span className="text-blue-600">Net</span></span>
        <div className="flex items-center gap-6">
            <Link href="/org-dashboard" className="text-sm font-black text-blue-600 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 rounded-full border border-blue-100 dark:border-blue-900">
                Dashboard
            </Link>
            <ThemeToggle />
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-8 pt-28">
        <ManageEventClient event={event} eventId={eventId} />
      </div>
    </main>
  );
}
