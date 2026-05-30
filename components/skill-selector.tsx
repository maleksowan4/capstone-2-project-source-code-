"use client"

import * as React from "react"
import { Search, Sparkles, AlertCircle, CheckCircle, Zap } from "lucide-react"

interface Skill {
  id: number
  skill_name: string
}

interface SkillSelectorProps {
  skills: Skill[]
}

export function SkillSelector({ skills }: SkillSelectorProps) {
  const [selectedSkills, setSelectedSkills] = React.useState<Record<number, number>>({})
  const [search, setSearch] = React.useState("")

  const cycleState = (id: number) => {
    setSelectedSkills(prev => {
      const currentState = prev[id] || 0
      const nextState = (currentState + 1) % 4
      const next = { ...prev }
      if (nextState === 0) {
        delete next[id]
      } else {
        next[id] = nextState
      }
      return next
    })
  }

  const filteredSkills = skills.filter(s => 
    s.skill_name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search skills..." 
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto p-1 custom-scrollbar">
        {filteredSkills.map(skill => {
          const state = selectedSkills[skill.id] || 0
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => cycleState(skill.id)}
              className={`
                group px-3 py-2 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center gap-2 select-none
                ${state === 0 ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:border-blue-300' : ''}
                ${state === 1 ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 shadow-sm' : ''}
                ${state === 2 ? 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 shadow-sm' : ''}
                ${state === 3 ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 shadow-sm' : ''}
              `}
            >
              <div className={`
                w-2 h-2 rounded-full
                ${state === 0 ? 'bg-slate-200 dark:bg-slate-700 group-hover:bg-slate-300' : ''}
                ${state === 1 ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : ''}
                ${state === 2 ? 'bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.5)]' : ''}
                ${state === 3 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : ''}
              `}></div>
              {skill.skill_name}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-[10px] font-black uppercase tracking-[0.15em]">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Standard (1.0x)
        </div>
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
            Critical (2.0x)
        </div>
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            Bonus (0.5x)
        </div>
      </div>

      {/* Hidden Inputs for Form Submission */}
      {Object.entries(selectedSkills).map(([id, state]) => {
        let weight = 1.0
        if (state === 2) weight = 2.0
        if (state === 3) weight = 0.5
        return (
          <React.Fragment key={id}>
            <input type="hidden" name="skills[]" value={id} />
            <input type="hidden" name={`weights[${id}]`} value={weight} />
          </React.Fragment>
        )
      })}
    </div>
  )
}
