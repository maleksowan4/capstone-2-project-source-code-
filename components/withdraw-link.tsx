"use client"

import React from 'react';

export function WithdrawLink({ eventId }: { eventId: number }) {
    const handleWithdraw = (e: React.FormEvent) => {
        if (!confirm('Are you sure you want to withdraw?')) {
            e.preventDefault();
        }
    };

    return (
        <form action="/api/events/withdraw" method="POST" onSubmit={handleWithdraw}>
            <input type="hidden" name="event_id" value={eventId} />
            <button type="submit" className="w-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors">
                Withdraw Application
            </button>
        </form>
    );
}
