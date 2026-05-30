'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function EvaluateOrgClient({ eventId, orgId }: { eventId: number, orgId: number }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        const data = {
            event_id: eventId,
            org_id: orgId,
            rating_organization: parseInt(formData.get('rating_organization') as string),
            rating_communication: parseInt(formData.get('rating_communication') as string),
            rating_event_quality: parseInt(formData.get('rating_event_quality') as string),
            comment: formData.get('comment')
        };
        
        try {
            const res = await fetch('/api/event-ratings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                router.refresh();
            } else {
                alert('Failed to submit rating.');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-8 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> Rate Organization
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                {['organization', 'communication', 'event_quality'].map(metric => (
                    <div key={metric} className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">{metric.replace('_', ' ')}</label>
                        <select name={`rating_${metric}`} required defaultValue="5" className="bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-lg px-3 py-1 font-bold text-sm">
                            {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} Stars</option>)}
                        </select>
                    </div>
                ))}
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-4">Feedback</label>
                    <textarea name="comment" rows={2} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none resize-none" placeholder="How was your experience?"></textarea>
                </div>
                <button type="submit" disabled={loading} className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                    {loading ? 'Submitting...' : 'Submit Rating'}
                </button>
            </form>
        </div>
    );
}
