import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'
import FacultySidebar from '../components/FacultySidebar'

/* ── Main Component ────────────────────────── */
export default function FacultyDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)
    const [offerings, setOfferings] = useState([])
    const [enrollmentRequests, setEnrollmentRequests] = useState([])
    const [loadState, setLoadState] = useState('loading')
    const [error, setError] = useState('')
    const [activePage, setActivePage] = useState('Dashboard')

    useEffect(() => { loadData() }, [])

    const loadData = async () => {
        setLoadState('loading')
        try {
            const [profRes, offRes, reqRes] = await Promise.all([
                api.get('/api/faculty/profile'),
                api.get('/api/faculty/my-offerings'),
                api.get('/api/faculty/enrollment-requests')
            ])
            setProfile(profRes.data)
            setOfferings(offRes.data || [])
            setEnrollmentRequests(reqRes.data || [])
            setLoadState('done')
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Failed to load faculty portal.')
            setLoadState('error')
        }
    }

    const handleAction = async (requestId, action) => {
        try {
            await api.post(`/api/faculty/enrollment-requests/${requestId}/${action}`)
            // refresh data
            loadData()
        } catch (err) {
            alert('Action failed: ' + (err.response?.data?.error || err.message))
        }
    }

    const handleProceedToExam = async (offeringId) => {
        if (!window.confirm("Are you sure? This will lock the offering and trigger AI exam scheduling.")) return;
        try {
            await api.post(`/api/faculty/proceed-to-exam/${offeringId}`)
            alert("Success! Subject locked. AI Agent is now scheduling exams.")
            loadData()
        } catch (err) {
            alert("Failed to proceed: " + (err.response?.data?.error || err.message))
        }
    }

    const handleLogout = () => { logout(); navigate('/login') }

    const sidebarItems = [
        { icon: '📊', label: 'Dashboard' },
        { icon: '📚', label: 'Subject Offerings' },
        { icon: '📋', label: 'Attendance' },
        { icon: '⚙️', label: 'Settings' },
    ]

    /* Loading */
    if (loadState === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                    <p className="text-sm font-medium text-gray-500">Loading faculty portal...</p>
                </div>
            </div>
        )
    }

    /* Error */
    if (loadState === 'error') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
                <div className="bg-white rounded-xl border border-red-100 shadow-sm p-8 text-center max-w-md">
                    <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">Error Loading Portal</h3>
                    <p className="text-sm text-gray-500 mb-4">{error}</p>
                    <button onClick={loadData} className="bg-blue-600 text-white font-semibold text-sm px-5 py-2 rounded-lg hover:bg-blue-700 transition">Retry</button>
                </div>
            </div>
        )
    }

    const p = profile || {}
    const firstName = p.fullName?.split(' ').pop() || 'Professor'
    const activeOffs = offerings.filter(o => o.active)
    const draftOffs = offerings.filter(o => !o.active)

    return (
        <div className="flex min-h-screen bg-[#f5f7fb] font-sans">
            {/* ── Sidebar ──────────────────── */}
            <FacultySidebar activePage="Dashboard" profile={p} />

            {/* ── Main Content ──────────────── */}
            <main className="flex-1 ml-[240px] p-8">
                <div className="max-w-6xl mx-auto flex flex-col gap-6">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Faculty Dashboard</h1>
                            <p className="text-sm text-gray-500 mt-1 font-medium">Welcome back, {firstName}. Here's what's happening today.</p>
                        </div>
                        <button onClick={() => navigate('/faculty/courses')}
                            className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition shadow-md flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                            Create Subject Offering
                        </button>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Active Subjects */}
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253" />
                                    </svg>
                                </div>
                                <span className="bg-green-50 text-green-600 text-[10px] font-extrabold px-2 py-0.5 rounded border border-green-200 uppercase">Active</span>
                            </div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">My Active Subjects</div>
                            <div className="text-3xl font-extrabold text-gray-900">{p.activeSubjects || 0}</div>
                            <div className="text-xs text-gray-400 mt-1">Courses Taught</div>
                            {activeOffs.length > 0 && (
                                <div className="mt-4 flex flex-col gap-1.5">
                                    {activeOffs.slice(0, 3).map(o => (
                                        <div key={o.id} className="flex items-center justify-between text-xs">
                                            <span className="text-gray-700 font-semibold">{o.subjectName}</span>
                                            <span className="text-gray-400">{o.enrolledCount || 0} Students</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Total Students */}
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                                    <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                                <span className="bg-amber-50 text-amber-600 text-[10px] font-extrabold px-2 py-0.5 rounded border border-amber-200 uppercase">Students</span>
                            </div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Students</div>
                            <div className="text-3xl font-extrabold text-gray-900">{p.totalStudents || 0}</div>
                            <div className="text-xs text-gray-400 mt-1">Across all active offerings</div>
                        </div>

                        {/* Offering Status */}
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                                    <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Subject Offering Status</div>
                            <div className="flex items-center gap-6 mt-3">
                                <div className="text-center">
                                    <div className="text-2xl font-extrabold text-green-600">{p.activeSubjects || 0}</div>
                                    <div className="text-[10px] text-gray-400 font-semibold mt-0.5 uppercase">Approved</div>
                                </div>
                                <div className="w-px h-10 bg-gray-100" />
                                <div className="text-center">
                                    <div className="text-2xl font-extrabold text-gray-500">{p.draftSubjects || 0}</div>
                                    <div className="text-[10px] text-gray-400 font-semibold mt-0.5 uppercase">Drafts</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subject Offering Lifecycle Table */}
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-sm font-bold text-gray-900">Subject Offering Lifecycle</h3>
                            <button className="text-[11px] font-bold text-[#1a4cd2]" onClick={() => navigate('/faculty/courses')}>View History</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subject Code</th>
                                        <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subject Name</th>
                                        <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Credits</th>
                                        <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Slot</th>
                                        <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Students</th>
                                        <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {offerings.length === 0 ? (
                                        <tr><td colSpan="6" className="py-8 text-center text-gray-400 italic text-sm">No subject offerings yet. Create one to get started.</td></tr>
                                    ) : offerings.map(o => (
                                        <tr key={o.id} className="group hover:bg-gray-50 transition">
                                            <td className="py-3.5">
                                                <span className="text-[#1a4cd2] text-sm font-bold">{`CS${String(o.id).padStart(3, '0')}`}</span>
                                            </td>
                                            <td className="py-3.5 text-sm font-semibold text-gray-800">{o.subjectName}</td>
                                            <td className="py-3.5 text-sm text-gray-600 font-mono">{o.credits}</td>
                                            <td className="py-3.5">
                                                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-200">Slot {o.slot}</span>
                                            </td>
                                            <td className="py-3.5 text-sm font-semibold text-gray-700">{o.enrolledCount || 0}</td>
                                            <td className="py-3.5 flex items-center gap-3">
                                                {o.active ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />Approved
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />Draft
                                                    </span>
                                                )}

                                                {o.active && (
                                                    <button
                                                        onClick={() => handleProceedToExam(o.id)}
                                                        disabled={o.lockedForExam || (o.enrolledCount === 0)}
                                                        className={`ml-auto px-2.5 py-1 rounded text-[10px] font-bold transition
                                                            ${o.lockedForExam
                                                                ? 'bg-gray-100 text-gray-400 border border-gray-200'
                                                                : 'bg-[#1a4cd2] text-white hover:bg-blue-700 shadow-sm'}`}
                                                    >
                                                        {o.lockedForExam ? '🔒 Exam Started' : '🚀 Proceed to Exam'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Enrollment Requests (Phase 2) */}
                    {enrollmentRequests.length > 0 && (
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-sm font-bold text-gray-900">Pending Enrollment Requests</h3>
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    {enrollmentRequests.length} Pending
                                </span>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left flex-col">
                                    <thead>
                                        <tr className="border-b border-gray-100">
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Student Name</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Roll No</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subject Requested</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {enrollmentRequests.map(req => (
                                            <tr key={req.id} className="group hover:bg-gray-50 transition">
                                                <td className="py-3 text-sm font-semibold text-gray-800">{req.studentName}</td>
                                                <td className="py-3 text-sm text-gray-600">{req.rollNumber}</td>
                                                <td className="py-3 text-sm font-semibold text-gray-700">{req.subjectName}</td>
                                                <td className="py-3 flex justify-end gap-2">
                                                    <button onClick={() => handleAction(req.id, 'approve')} className="bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white px-3 py-1.5 rounded text-xs font-bold transition">
                                                        Approve
                                                    </button>
                                                    <button onClick={() => handleAction(req.id, 'reject')} className="bg-red-50 text-red-600 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded text-xs font-bold transition">
                                                        Reject
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between py-4 border-t border-gray-200 text-xs text-gray-400">
                        <span>© 2024 University Academic Management System. All rights reserved.</span>
                        <div className="flex gap-4">
                            <button className="hover:text-[#1a4cd2] transition font-semibold">Documentation</button>
                            <button className="hover:text-[#1a4cd2] transition font-semibold">Support Portal</button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
