"use client"

import * as React from "react"
import { ProfileSkillSelector } from './profile-skill-selector'
import { AvailabilitySelector } from './availability-selector'
import { User, Sparkles, Calendar, CheckCircle, ShieldCheck, Mail, Loader2 } from 'lucide-react'

export function ProfileDashboardClient({ user, allSkills, initialSkillIds, initialDays }: any) {
    const [name, setName] = React.useState(user.name)
    const [bio, setBio] = React.useState(user.bio || '')
    const [saving, setSaving] = React.useState(false)
    const [lastSaved, setLastSaved] = React.useState<Date | null>(null)

    // Skill & Availability state (we'll need to lift these up or use a ref)
    // For simplicity, we'll use a trick: any change to the form triggers a debounced save
    const formRef = React.useRef<HTMLFormElement>(null)

    const triggerSave = React.useCallback(async () => {
        if (!formRef.current) return
        setSaving(true)
        
        try {
            const formData = new FormData(formRef.current)
            await fetch('/api/profile/update', {
                method: 'POST',
                body: formData
            })
            setLastSaved(new Date())
        } catch (err) {
            console.error("Auto-save failed", err)
        } finally {
            setSaving(false)
        }
    }, [])

    // Debounced save effect
    React.useEffect(() => {
        const timeout = setTimeout(() => {
            // Only save if something actually changed from the initial props
            // (Simple check for now: just debounce the trigger)
            triggerSave()
        }, 2000)
        return () => clearTimeout(timeout)
    }, [name, bio, triggerSave])

    return (
        <form ref={formRef} action="/api/profile/update" method="POST" className="group">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200/60 dark:border-slate-800 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden relative">
                
                {/* Header Section - FIXED COLORS */}
                <div className="bg-[#0F172A] dark:bg-[#020617] px-10 py-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border-b border-white/5">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                        <div className="relative group/avatar">
                            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-blue-500/40 transform group-hover/avatar:rotate-3 transition-transform">
                                {name[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-white dark:bg-slate-800 shadow-lg flex items-center justify-center text-blue-600">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                        </div>
                        <div className="text-center md:text-left">
                            {/* Force text white regardless of theme for the dark header */}
                            <h1 className="text-3xl font-black text-white dark:text-white tracking-tight mb-1" style={{ color: '#FFFFFF' }}>{name}</h1>
                            <div className="flex flex-wrap justify-center md:justify-start items-center gap-4">
                                <span className="text-sm font-bold text-slate-400 flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-blue-400" /> {user.email}
                                </span>
                                <span className="h-4 w-px bg-slate-800"></span>
                                <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest">
                                    {user.role} Account
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 flex flex-col items-end gap-2">
                        {saving ? (
                            <div className="flex items-center gap-2 text-blue-400 text-[10px] font-black uppercase tracking-widest bg-blue-500/10 px-4 py-2 rounded-full border border-blue-500/20">
                                <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                            </div>
                        ) : lastSaved ? (
                            <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 px-4 py-2 rounded-full border border-emerald-500/20">
                                <CheckCircle className="w-3 h-3" /> All changes saved
                            </div>
                        ) : (
                            <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest px-4 py-2">
                                Auto-save enabled
                            </div>
                        )}
                    </div>
                </div>

                {/* Dashboard Inner Grid */}
                <div className="p-1 gap-px bg-slate-100 dark:bg-slate-800 grid grid-cols-1 lg:grid-cols-3">
                    
                    {/* Column 1: Identity & Bio */}
                    <div className="bg-white dark:bg-slate-900 p-10 space-y-8">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <User className="w-3.5 h-3.5" /> Identity Profile
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Display Name</label>
                                    <input 
                                        type="text" 
                                        name="name" 
                                        value={name} 
                                        onChange={(e) => setName(e.target.value)}
                                        required 
                                        className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-bold transition-all" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Manifesto / Bio</label>
                                    <textarea 
                                        name="bio" 
                                        value={bio} 
                                        onChange={(e) => setBio(e.target.value)}
                                        rows={6} 
                                        className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 focus:border-blue-500 outline-none text-slate-900 dark:text-white font-medium resize-none leading-relaxed" 
                                        placeholder="Tell us about your mission..."
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Column 2: Skills Selection */}
                    <div className="bg-white dark:bg-slate-900 p-10 space-y-8 border-x border-slate-100 dark:border-slate-800">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5" /> S.A.F.E.R. Skills
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
                                Tags define your expertise. Changes are saved automatically.
                            </p>
                            {/* We add an onClick to trigger save on interactions */}
                            <div onClick={() => setTimeout(triggerSave, 500)}>
                                <ProfileSkillSelector allSkills={allSkills} initialSkillIds={initialSkillIds} />
                            </div>
                        </div>
                    </div>

                    {/* Column 3: Availability */}
                    <div className="bg-white dark:bg-slate-900 p-10 space-y-8">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black text-blue-500 dark:text-blue-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5" /> Weekly Availability
                            </h3>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold leading-relaxed">
                                Ready to impact? Select your active days.
                            </p>
                            <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800" onClick={() => setTimeout(triggerSave, 500)}>
                                <AvailabilitySelector initialDays={initialDays} />
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </form>
    )
}
