"use client";

import { useState } from 'react';
import { Check, ArrowRight, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function ApplyButton({ eventId, initiallyApplied }: { eventId: number; initiallyApplied: boolean }) {
    const [applied, setApplied] = useState(initiallyApplied);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleApply = async (e: React.MouseEvent) => {
        e.preventDefault();
        if (applied || loading) return;

        setLoading(true);
        try {
            const res = await fetch('/api/events/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ event_id: eventId }),
            });

            if (res.ok) {
                setApplied(true);
                // Refresh the server-side router to ensure data stays completely in sync
                router.refresh();
            } else {
                console.error("Apply failed with response status:", res.status);
            }
        } catch (err) {
            console.error("Apply error:", err);
        } finally {
            setLoading(false);
        }
    };

    if (applied) {
        return (
            <button 
                disabled 
                className="w-full py-2 rounded-lg bg-emerald-500 text-white font-bold text-xs transition-all flex justify-center items-center gap-1.5 shadow-sm cursor-not-allowed opacity-90"
            >
                <Check className="w-3.5 h-3.5" /> Applied
            </button>
        );
    }

    return (
        <button 
            onClick={handleApply}
            disabled={loading}
            className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-505 text-white font-bold text-xs transition-colors shadow-sm flex justify-center items-center gap-1.5"
        >
            {loading ? (
                <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Applying...
                </>
            ) : (
                <>
                    Apply Now <ArrowRight className="w-3.5 h-3.5" />
                </>
            )}
        </button>
    );
}
