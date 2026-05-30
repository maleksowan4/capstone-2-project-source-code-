'use client';

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { EventCard } from './event-card';

export function RecommendedSlider({ events }: { events: any[] }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (!events || events.length === 0) return null;

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -360,
        behavior: 'smooth',
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 360,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="relative mb-8 transition-all duration-300 w-full bg-transparent">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Top Recommended</h3>
          <p className="text-slate-550 dark:text-slate-400 text-[11px] font-semibold mt-1">High compatibility volunteer opportunities personalized just for you.</p>
        </div>
        
        {/* Navigation Buttons to scroll horizontal list */}
        {events.length > 1 && (
          <div className="flex items-center gap-2">
            <button 
              onClick={scrollLeft} 
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all hover:scale-105 active:scale-95"
              aria-label="Scroll Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button 
              onClick={scrollRight} 
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all hover:scale-105 active:scale-95"
              aria-label="Scroll Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal scrollable row showing multiple events side-by-side */}
      <div 
        ref={scrollContainerRef}
        className="flex gap-6 overflow-x-auto pb-4 scroll-smooth snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {events.map((event: any) => (
          <div key={event.id} className="w-[280px] min-w-[280px] max-w-[280px] flex-shrink-0 snap-start">
            <EventCard event={event} />
          </div>
        ))}
      </div>
      
      {/* Hide default scrollbars visually via style tag to ensure maximum cross-browser elegance */}
      <style jsx global>{`
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
