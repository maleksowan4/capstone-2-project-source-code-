import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import prisma from '@/lib/prisma';
import Link from 'next/link';

export default async function EvaluationPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>,
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  const resolvedParams = await params;
  const targetUserId = resolvedParams.id;
  const resolvedSearchParams = await searchParams;
  const success = resolvedSearchParams.success === 'true';

  // Fetch target user
  const targetUser = await prisma.user.findUnique({
    where: { id: parseInt(targetUserId, 10) },
    select: { name: true, role: true },
  });

  if (!targetUser) {
    redirect('/volunteer-dashboard');
  }

  return (
    <main className="bg-slate-50 min-h-screen text-slate-900 pb-12 font-sans">
      <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm">
        <Link href={session.role === 'organization' ? '/org-dashboard' : '/volunteer-dashboard'} className="flex items-center gap-2 text-slate-900 hover:text-blue-600 font-bold text-sm">
            &larr; Back to Dashboard
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-8 pt-12">
        <div className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Submit Evaluation</h1>
            <p className="text-slate-500 font-medium">Leave feedback for {targetUser.name}.</p>
        </div>

        {success && (
            <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 text-sm font-bold">
                Evaluation submitted successfully. Thank you!
            </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <form action={`/api/evaluate`} method="POST" className="space-y-6">
                <input type="hidden" name="target_id" value={targetUserId} />
                
                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-4">Rating</label>
                    <div className="flex gap-4">
                        {[1, 2, 3, 4, 5].map(rating => (
                            <label key={rating} className="flex-1 cursor-pointer">
                                <input type="radio" name="rating" value={rating} required className="peer sr-only" />
                                <div className="py-4 text-center border-2 border-slate-100 rounded-xl peer-checked:border-blue-500 peer-checked:bg-blue-50 peer-checked:text-blue-700 font-black text-lg transition-all hover:border-blue-200">
                                    {rating}
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Feedback</label>
                    <textarea name="feedback" rows={5} required className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all resize-none" placeholder="Share your experience..."></textarea>
                </div>

                <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-95">
                    Submit Evaluation
                </button>
            </form>
        </div>
      </div>
    </main>
  );
}
