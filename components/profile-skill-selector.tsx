"use client"

import * as React from "react"
import { Check, Search } from "lucide-react"

interface Skill {
  id: number
  skill_name: string
}

interface ProfileSkillSelectorProps {
  allSkills: Skill[]
  initialSkillIds: number[]
}

export function ProfileSkillSelector({ allSkills, initialSkillIds }: ProfileSkillSelectorProps) {
  const [selectedIds, setSelectedIds] = React.useState<number[]>(initialSkillIds)
  const [search, setSearch] = React.useState("")

  const toggleSkill = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const filtered = allSkills.filter(s => 
    s.skill_name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search skills..." 
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:border-blue-500 outline-none text-sm font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1 custom-scrollbar">
        {filtered.map(skill => {
          const isSelected = selectedIds.includes(skill.id)
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => toggleSkill(skill.id)}
              className={`
                px-3 py-1.5 rounded-lg border text-xs font-bold transition-all duration-200 flex items-center gap-1.5
                ${isSelected 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-blue-400'
                }
              `}
            >
              {isSelected && <Check className="w-3 h-3" />}
              {skill.skill_name}
            </button>
          )
        })}
      </div>

      {/* Hidden inputs for form submission */}
      {selectedIds.map(id => (
        <input key={id} type="hidden" name="skills[]" value={id} />
      ))}
    </div>
  )
}
