"use client"

import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, usePathname } from 'next/navigation';
import { Calendar as CalendarIcon, MapPin, Bookmark, Eye, Check, Sparkles, ArrowRight } from 'lucide-react';
import { ScoredEvent } from '@/lib/types';
import { ApplyButton } from '@/components/apply-button';

/**
 * EventCard Component
 * -------------------
 * This component displays a single event opportunity.
 * It takes the 'event' data as a prop and renders it.
 */
export function EventCard({ event }: { event: ScoredEvent }) {
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const getDetailsLink = () => {
        const sp = new URLSearchParams(searchParams.toString());
        sp.set('details', String(event.id));
        if (pathname.includes('/volunteer-dashboard')) {
            return `?${sp.toString()}`;
        }
        return `/volunteer-dashboard?${sp.toString()}`;
    };

    const isApplied = (event.applications?.length ?? 0) > 0;
    
    // Calculate how full the event is
    const applicantCount = event._count?.applications ?? 0;
    const requiredVolunteers = event.required_volunteers ?? 1;
    const progress = Math.min(100, Math.floor((applicantCount / requiredVolunteers) * 100));

    // Choose an image based on the event title or custom banner image
    let imageUrl = "/images/tech.png";
    if (event.banner_image && event.banner_image.trim() !== "") {
        const banner = event.banner_image.trim();
        if (banner.startsWith("http://") || banner.startsWith("https://") || banner.startsWith("/")) {
            imageUrl = banner;
        } else {
            imageUrl = "/" + banner;
        }
    } else {
        const title = (event.title || '').toLowerCase();
        if (title.includes("clean") || title.includes("community")) imageUrl = "/images/community.png";
        if (title.includes("tree") || title.includes("nature") || title.includes("plant")) imageUrl = "/images/nature.png";
    }

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group h-full relative">
            
            {/* Event Image */}
            <div className="h-40 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                <Image src={imageUrl} alt={event.title} fill className="object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <p className="text-white text-[10px] font-bold uppercase tracking-wider">{event.location || 'TBA'}</p>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-4 flex flex-col flex-grow">
                {/* Header: Org Name & Title */}
                <div className="flex gap-3 mb-3 items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center text-xs font-bold shrink-0 border border-slate-700 dark:border-slate-600">
                        {event.org?.name ? event.org.name[0].toUpperCase() : 'O'}
                    </div>
                    <div className="flex-grow min-w-0">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight truncate">{event.title}</h3>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">by {event.org?.name || 'Unknown'}</p>
                    </div>
                    <div className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-slate-800 border border-blue-500/20 flex items-center gap-1.5 self-start cursor-help shrink-0" title={event.safeReason || event.saferReason || 'Match Score calculated by S.A.F.E. Match engine'}>
                        <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse shrink-0" />
                        <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 tracking-tight">{event.safeScore ?? event.saferScore ?? 0}% Match</span>
                    </div>
                </div>

                {/* Details Bar */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-2.5 mb-4 flex justify-between items-center border border-slate-100 dark:border-slate-800 shrink-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                        <CalendarIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> {new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="h-3 w-[1px] bg-slate-200 dark:bg-slate-700 shrink-0 mx-1"></div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium overflow-hidden">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" /> <span className="truncate">{event.location || 'TBA'}</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-5 mt-auto">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                        <span className="uppercase tracking-wider">Volunteers</span>
                        <span className="text-blue-600 dark:text-blue-400">{progress}% filled</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex shrink-0">
                        <div className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 shrink-0">
                    <Link href={getDetailsLink()} className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors border border-slate-200 dark:border-slate-700 flex justify-center items-center gap-1.5 whitespace-nowrap">
                        <Eye className="w-3.5 h-3.5" /> Details
                    </Link>
                    <div className="flex-[1.5] flex">
                        <ApplyButton eventId={event.id} initiallyApplied={isApplied} />
                    </div>
                </div>
            </div>
        </div>
    );
}
