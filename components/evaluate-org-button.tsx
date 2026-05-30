'use client';

import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function EvaluateOrgButton({ eventId, orgId, orgName }: { eventId: number, orgId: number, orgName: string }) {
    const [isOpen, setIsOpen] = useState(false);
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
                setIsOpen(false);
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
        <>
            <button 
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
            >
                <Star className="w-3.5 h-3.5 fill-current" />
                Evaluate
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-lg w-full text-left">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-xl font-black text-slate-900 dark:text-white">Evaluate {orgName}</h2>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Feedback for the Organization</p>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {['organization', 'communication', 'event_quality'].map(metric => (
                                <div key={metric} className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">{metric.replace('_', ' ')}</label>
                                    <select name={`rating_${metric}`} required defaultValue="5" className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1 font-bold text-sm">
                                        {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} Stars</option>)}
                                    </select>
                                </div>
                            ))}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-4">Feedback / Comments</label>
                                <textarea name="comment" rows={3} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm font-medium outline-none resize-none" placeholder="Share your experience working with this organization..."></textarea>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <button type="button" onClick={() => setIsOpen(false)} className="flex-1 py-3 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                                <button type="submit" disabled={loading} className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                                    {loading ? 'Submitting...' : 'Submit Evaluation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
