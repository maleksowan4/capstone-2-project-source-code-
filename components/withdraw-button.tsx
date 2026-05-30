"use client"

import React from 'react';

export function WithdrawButton({ eventId }: { eventId: number }) {
    const handleWithdraw = (e: React.FormEvent) => {
        if (!confirm('Are you sure you want to withdraw your application?')) {
            e.preventDefault();
        }
    };

    return (
        <form action="/api/events/withdraw" method="POST" onSubmit={handleWithdraw}>
            <input type="hidden" name="event_id" value={eventId} />
            <button type="submit" className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all">
                Withdraw
            </button>
        </form>
    );
}
