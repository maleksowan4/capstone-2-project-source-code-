'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, FileText, CheckCircle, Clock, Star, Users, MapPin, Calendar, Award } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { useRouter } from 'next/navigation';

export function ManageEventClient({ event, eventId }: { event: any, eventId: string }) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'completed'>(
        event.status === 'completed' ? 'completed' : 'pending'
    );
    const [isCompleting, setIsCompleting] = useState(false);
    const [evaluatingUser, setEvaluatingUser] = useState<any | null>(null);

    const pendingApps = event.applications.filter((a: any) => a.status === 'pending');
    const approvedApps = event.applications.filter((a: any) => a.status === 'approved');

    // Helper: Mark Event as Completed
    const handleCompleteEvent = async () => {
        if (!confirm('Are you sure you want to mark this event as completed? This will move it to the Evaluation phase.')) return;
        setIsCompleting(true);
        try {
            const formData = new FormData();
            formData.set('event_id', eventId);
            formData.set('title', event.title);
            formData.set('description', event.description);
            formData.set('location', event.location ?? '');
            formData.set('status', 'completed');

            const res = await fetch('/api/events/update', {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: formData,
            });

            if (res.ok) {
                router.refresh();
                setActiveTab('completed');
            } else {
                let message = 'Failed to complete event.';
                try {
                    const data = await res.json();
                    if (data?.error) {
                        message = data.error;
                    }
                } catch {
                    if (res.status) {
                        message = `Failed to complete event. Server returned ${res.status}.`;
                    }
                }
                alert(message);
            }
        } catch (e) {
            console.error(e);
            alert('Error completing event.');
        } finally {
            setIsCompleting(false);
        }
    };

    // Helper: Mark Attendance
    const handleAttendance = async (userId: number, status: 'present' | 'absent') => {
        try {
            const res = await fetch('/api/attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ event_id: parseInt(eventId), user_id: userId, status })
            });
            if (res.ok) {
                router.refresh();
            } else {
                alert('Failed to mark attendance.');
            }
        } catch (e) {
            console.error(e);
        }
    };

    // Export to Excel
    const exportExcel = () => {
        const data = approvedApps.map((app: any) => ({
            Name: app.user.name,
            Email: app.user.email,
            Status: app.status,
            AppliedAt: new Date(app.applied_at).toLocaleString()
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Volunteers");
        XLSX.writeFile(workbook, `${event.title.replace(/\s+/g, '_')}_Volunteers.xlsx`);
    };

    // Export to PDF
    const exportPDF = () => {
        const doc = new jsPDF();
        doc.text(`Approved Volunteers - ${event.title}`, 14, 15);
        
        const tableColumn = ["Name", "Email", "Applied At"];
        const tableRows: any[] = [];
        
        approvedApps.forEach((app: any) => {
            const rowData = [
                app.user.name,
                app.user.email,
                new Date(app.applied_at).toLocaleDateString()
            ];
            tableRows.push(rowData);
        });
        
        (doc as any).autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 20,
        });
        
        doc.save(`${event.title.replace(/\s+/g, '_')}_Volunteers.pdf`);
    };

    const getAttendance = (userId: number) => {
        return event.attendance.find((a: any) => a.user_id === userId);
    };

    const getFeedback = (userId: number) => {
        return event.feedback.find((f: any) => f.volunteer_id === userId);
    };

    return (
        <div>
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Manage: {event.title}</h1>
                    <div className="flex gap-4 text-sm font-bold text-slate-500">
                        <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {event.applications.length} Applicants</span>
                        <span className="flex items-center gap-1"><CheckCircle className="w-4 h-4" /> {approvedApps.length} Approved</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase tracking-widest text-white ${event.status === 'open' ? 'bg-emerald-500' : 'bg-indigo-500'}`}>
                            {event.status}
                        </span>
                    </div>
                </div>
                
                {event.status === 'open' && (
                    <button 
                        onClick={handleCompleteEvent} 
                        disabled={isCompleting}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm rounded-xl shadow-lg shadow-indigo-500/30 transition-all uppercase tracking-widest disabled:opacity-50"
                    >
                        {isCompleting ? 'Completing...' : 'Mark Event as Completed'}
                    </button>
                )}
            </div>

            {/* TABS */}
            <div className="flex gap-2 mb-6 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto">
                <button 
                    onClick={() => setActiveTab('pending')}
                    className={`px-6 py-3 text-sm font-black uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'pending' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Pending ({pendingApps.length})
                </button>
                <button 
                    onClick={() => setActiveTab('approved')}
                    className={`px-6 py-3 text-sm font-black uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'approved' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Approved ({approvedApps.length})
                </button>
                <button 
                    onClick={() => setActiveTab('completed')}
                    disabled={event.status !== 'completed'}
                    className={`px-6 py-3 text-sm font-black uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap ${activeTab === 'completed' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed'}`}
                >
                    Evaluation
                </button>
            </div>

            {/* TAB CONTENTS */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden min-h-[400px]">
                
                {/* PENDING TAB */}
                {activeTab === 'pending' && (
                    pendingApps.length === 0 ? (
                        <div className="py-20 text-center"><p className="text-slate-500 dark:text-slate-400 font-medium italic">No pending applications.</p></div>
                    ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {pendingApps.map((app: any) => (
                                <ApplicationRow key={app.id} app={app} eventId={eventId} />
                            ))}
                        </div>
                    )
                )}

                {/* APPROVED TAB */}
                {activeTab === 'approved' && (
                    <div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <button onClick={exportExcel} className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-bold text-xs rounded-lg transition-colors">
                                <FileText className="w-4 h-4" /> Excel
                            </button>
                            <button onClick={exportPDF} className="flex items-center gap-2 px-4 py-2 bg-rose-100 text-rose-700 hover:bg-rose-200 font-bold text-xs rounded-lg transition-colors">
                                <Download className="w-4 h-4" /> PDF
                            </button>
                        </div>
                        {approvedApps.length === 0 ? (
                            <div className="py-20 text-center"><p className="text-slate-500 dark:text-slate-400 font-medium italic">No approved applications.</p></div>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {approvedApps.map((app: any) => (
                                    <ApplicationRow key={app.id} app={app} eventId={eventId} hideActions />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* COMPLETED TAB */}
                {activeTab === 'completed' && (
                    <div className="p-6">
                        <h3 className="text-lg font-black text-slate-800 dark:text-white mb-6">Volunteer Evaluation</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {approvedApps.map((app: any) => {
                                const att = getAttendance(app.user_id);
                                const fdbk = getFeedback(app.user_id);
                                return (
                                    <div key={app.id} className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 bg-slate-50 dark:bg-slate-800/20">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="font-bold text-slate-900 dark:text-white">{app.user.name}</h4>
                                                <p className="text-xs text-slate-500">{app.user.email}</p>
                                            </div>
                                        </div>
                                        
                                        {!att ? (
                                            <div>
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Mark Attendance</p>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleAttendance(app.user_id, 'present')} className="flex-1 py-2 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-bold text-xs rounded-lg transition-colors text-center">Present</button>
                                                    <button onClick={() => handleAttendance(app.user_id, 'absent')} className="flex-1 py-2 bg-rose-100 text-rose-700 hover:bg-rose-200 font-bold text-xs rounded-lg transition-colors text-center">Absent</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <div className="flex items-center gap-2 mb-4">
                                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Attendance:</span>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${att.status === 'present' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>{att.status}</span>
                                                </div>
                                                
                                                {att.status === 'present' && !fdbk && (
                                                    <button onClick={() => setEvaluatingUser(app.user)} className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-colors flex justify-center items-center gap-2">
                                                        <Star className="w-4 h-4" /> Evaluate Volunteer
                                                    </button>
                                                )}
                                                {fdbk && (
                                                    <div className="text-xs font-bold text-emerald-600 bg-emerald-50 p-2 rounded-lg text-center flex items-center justify-center gap-2">
                                                        <CheckCircle className="w-4 h-4" /> Evaluation Submitted
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Evaluation Modal */}
            {evaluatingUser && (
                <EvaluationModal 
                    user={evaluatingUser} 
                    eventId={eventId} 
                    onClose={() => setEvaluatingUser(null)} 
                    onSuccess={() => {
                        setEvaluatingUser(null);
                        router.refresh();
                    }}
                />
            )}
        </div>
    );
}

function ApplicationRow({ app, eventId, hideActions = false }: any) {
    return (
        <div className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <h4 className="text-lg font-black text-slate-900 dark:text-white">{app.user?.name || 'Unknown'}</h4>
                    <Link href={`/profile/${app.user_id}`} className="text-[10px] font-bold text-blue-500 hover:text-blue-600 uppercase tracking-widest bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md">
                        View Profile
                    </Link>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{app.user?.email || 'No email provided'}</p>
                <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                    app.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50' :
                    app.status === 'rejected' ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/50' :
                    'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50'
                }`}>
                    {app.status}
                </span>
            </div>

            {!hideActions && app.status === 'pending' && (
                <div className="flex gap-2">
                    <form action={`/api/applications/${app.id}`} method="POST">
                        <input type="hidden" name="event_id" value={eventId} />
                        <input type="hidden" name="status" value="approved" />
                        <button type="submit" className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-lg shadow-sm transition-colors">
                            Approve
                        </button>
                    </form>
                    <form action={`/api/applications/${app.id}`} method="POST">
                        <input type="hidden" name="event_id" value={eventId} />
                        <input type="hidden" name="status" value="rejected" />
                        <button type="submit" className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-lg shadow-sm transition-colors">
                            Reject
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

function EvaluationModal({ user, eventId, onClose, onSuccess }: any) {
    const [loading, setLoading] = useState(false);
    
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        const data = {
            event_id: parseInt(eventId),
            volunteer_id: user.id,
            rating_commitment: parseInt(formData.get('rating_commitment') as string),
            rating_punctuality: parseInt(formData.get('rating_punctuality') as string),
            rating_skill: parseInt(formData.get('rating_skill') as string),
            rating_teamwork: parseInt(formData.get('rating_teamwork') as string),
            rating_impact: parseInt(formData.get('rating_impact') as string),
            comment: formData.get('comment')
        };
        
        try {
            const res = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (res.ok) {
                onSuccess();
            } else {
                alert('Failed to submit evaluation.');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-lg w-full">
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6">Evaluate {user.name}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {['commitment', 'punctuality', 'skill', 'teamwork', 'impact'].map(metric => (
                        <div key={metric} className="flex justify-between items-center">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">{metric}</label>
                            <select name={`rating_${metric}`} required defaultValue="5" className="bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-lg px-3 py-1 font-bold text-sm">
                                {[1,2,3,4,5].map(v => <option key={v} value={v}>{v} Stars</option>)}
                            </select>
                        </div>
                    ))}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 mt-4">Additional Comments</label>
                        <textarea name="comment" rows={3} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none resize-none" placeholder="Great job today!"></textarea>
                    </div>
                    <div className="flex gap-2 pt-4">
                        <button type="button" onClick={onClose} className="flex-1 py-3 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                        <button type="submit" disabled={loading} className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50">
                            {loading ? 'Submitting...' : 'Submit Evaluation'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
