"use client"

import * as React from "react"

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

interface AvailabilitySelectorProps {
  initialDays: string[]
}

export function AvailabilitySelector({ initialDays }: AvailabilitySelectorProps) {
  const [selectedDays, setSelectedDays] = React.useState<string[]>(initialDays)

  const toggleDay = (day: string) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
      {DAYS.map(day => {
        const isSelected = selectedDays.includes(day)
        return (
          <button
            key={day}
            type="button"
            onClick={() => toggleDay(day)}
            className={`
              py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-wider transition-all duration-200
              ${isSelected 
                ? 'bg-slate-900 dark:bg-blue-600 border-slate-900 dark:border-blue-600 text-white shadow-lg' 
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-blue-400'
              }
            `}
          >
            {day.substring(0, 3)}
          </button>
        )
      })}
      {/* Hidden inputs for form submission */}
      {selectedDays.map(day => (
        <input key={day} type="hidden" name="availability_days[]" value={day} />
      ))}
    </div>
  )
}
