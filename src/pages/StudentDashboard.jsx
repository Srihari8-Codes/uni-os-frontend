import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'

/* ── Sidebar Item ────────────────────────────────────────────────── */
function SidebarItem({ icon, label, active, onClick }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150
                ${active
                    ? 'bg-[#1a4cd2] text-white shadow-lg shadow-blue-600/20'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'}`}
        >
            <span className="text-lg">{icon}</span>
            {label}
        </button>
    )
}

/* ── Attendance Donut SVG ────────────────────────────────────────── */
function AttendanceDonut({ percentage }) {
    const r = 54, c = 2 * Math.PI * r
    const pct = percentage || 0
    return (
        <div className="relative w-32 h-32 mx-auto">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-gray-100" />
                <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10"
                    className="stroke-[#1a4cd2]" strokeLinecap="round"
                    strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c}
                    style={{ transition: 'stroke-dashoffset 1s ease' }} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-2xl font-extrabold text-gray-900">{pct}%</div>
                    <div className="text-[10px] text-gray-400 font-semibold">Overall</div>
                </div>
            </div>
        </div>
    )
}

/* ── Exam Card ───────────────────────────────────────────────────── */
function ExamCard({ sub }) {
    const navigate = useNavigate()
    const [ticket, setTicket] = useState(null)
    const [ticketState, setTicketState] = useState('idle') // idle|loading|loaded|error|not_ready

    const fetchTicket = async () => {
        setTicketState('loading')
        try {
            const res = await api.get(`/api/student/hall-ticket/${sub.offeringId}`)
            setTicket(res.data)
            setTicketState('loaded')
        } catch (err) {
            const msg = err.response?.data?.error || ''
            setTicketState(msg.includes('not yet approved') ? 'not_ready' : 'error')
        }
    }

    return (
        <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <div className="font-bold text-gray-900 text-sm">{sub.subjectName}</div>
                    <div className="text-xs text-gray-400 mt-0.5">Slot: {sub.slot} · {sub.credits} Credits</div>
                </div>
                <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Eligible</span>
            </div>

            {ticket ? (
                <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                        <div><span className="text-gray-400 text-[10px] block font-semibold uppercase">Exam Date</span><span className="font-bold text-gray-900">{ticket.examDate}</span></div>
                        <div><span className="text-gray-400 text-[10px] block font-semibold uppercase">Room</span><span className="font-bold text-gray-900">{ticket.room}</span></div>
                        <div><span className="text-gray-400 text-[10px] block font-semibold uppercase">Seat</span><span className="font-bold text-gray-900">{ticket.seat}</span></div>
                        <div><span className="text-gray-400 text-[10px] block font-semibold uppercase">Roll No.</span><span className="font-bold text-gray-900">{ticket.rollNumber}</span></div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => {
                                const content = `HALL TICKET\n\nStudent: ${ticket.studentName}\nRoll No: ${ticket.rollNumber}\nSubject: ${ticket.subjectName}\nExam Date: ${ticket.examDate}\nRoom: ${ticket.room}\nSeat: ${ticket.seat}`
                                const blob = new Blob([content], { type: 'text/plain' })
                                const url = URL.createObjectURL(blob)
                                const a = document.createElement('a')
                                a.href = url; a.download = `HallTicket_${ticket.subjectName}.txt`; a.click()
                            }}
                            className="flex-1 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-xs py-2 rounded-lg transition text-center">
                            📥 Download Hall Ticket
                        </button>
                        <button
                            onClick={() => navigate(`/exam/${sub.offeringId}`)}
                            className="flex-1 bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-lg transition">
                            🎯 Go to Exam
                        </button>
                    </div>
                </div>
            ) : (
                <div className="mt-4 flex gap-2">
                    {ticketState === 'not_ready' ? (
                        <div className="flex-1 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-4 py-2.5 rounded-xl text-center">
                            ⏳ Awaiting admin approval of exam schedule
                        </div>
                    ) : ticketState === 'error' ? (
                        <div className="flex-1 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold px-4 py-2.5 rounded-xl text-center">
                            Hall ticket unavailable
                        </div>
                    ) : (
                        <button onClick={fetchTicket} disabled={ticketState === 'loading'}
                            className="flex-1 bg-[#1a4cd2]/10 hover:bg-[#1a4cd2]/20 text-[#1a4cd2] font-bold text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2">
                            {ticketState === 'loading'
                                ? <><span className="w-3.5 h-3.5 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" /> Loading…</>
                                : '🎫 View Hall Ticket'}
                        </button>
                    )}
                </div>
            )}
        </div>
    )
}

/* ── Main Component ─────────────────────────────────────────────── */
export default function StudentDashboard() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [profile, setProfile] = useState(null)
    const [loadState, setLoadState] = useState('loading')
    const [error, setError] = useState('')
    const [activePage, setActivePage] = useState('Dashboard')

    useEffect(() => {
        loadProfile()
    }, [])

    const loadProfile = async () => {
        setLoadState('loading')
        try {
            const res = await api.get('/api/student/profile')
            setProfile(res.data)
            setLoadState('done')
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Failed to load student profile.')
            setLoadState('error')
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const sidebarItems = [
        { icon: '📊', label: 'Dashboard' },
        { icon: '🎰', label: 'Slot Enrollment' },
        { icon: '📚', label: 'My Subjects' },
        { icon: '📋', label: 'Attendance' },
        { icon: '📝', label: 'Examination' },
        { icon: '📈', label: 'Results' },
        { icon: '⚙️', label: 'Settings' },
    ]

    /* ── Loading ──────────────────────────────────────────────────── */
    if (loadState === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                    <p className="text-sm font-medium text-gray-500">Loading your portal...</p>
                </div>
            </div>
        )
    }

    /* ── Error ────────────────────────────────────────────────────── */
    if (loadState === 'error') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
                <div className="bg-white rounded-xl border border-red-100 shadow-sm p-8 text-center max-w-md">
                    <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">Error Loading Portal</h3>
                    <p className="text-sm text-gray-500 mb-4">{error}</p>
                    <button onClick={loadProfile} className="bg-blue-600 text-white font-semibold text-sm px-5 py-2 rounded-lg hover:bg-blue-700 transition">Retry</button>
                </div>
            </div>
        )
    }

    const p = profile || {}
    const firstName = p.fullName?.split(' ')[0] || 'Student'
    const subjects = p.enrolledSubjects || []
    const earned = p.earnedCredits || 0
    const required = p.totalCreditsRequired || 140
    const pending = p.pendingSubjects || 0

    // Real attendance calculation
    const totalPresent = subjects.reduce((sum, s) => sum + (s.presentAttendance || 0), 0)
    const totalSessions = subjects.reduce((sum, s) => sum + (s.totalAttendance || 0), 0)
    const attendancePct = totalSessions > 0 ? Math.round((totalPresent / totalSessions) * 100) : 0
    const present = totalPresent
    const absent = totalSessions - totalPresent

    return (
        <div className="flex min-h-screen bg-[#f5f7fb] font-sans">

            {/* ── Sidebar ──────────────────────────────────────── */}
            <aside className="w-[240px] bg-white border-r border-gray-200 flex flex-col justify-between py-6 px-4 flex-shrink-0 fixed h-screen">
                {/* Logo */}
                <div>
                    <div className="flex items-center gap-2.5 px-2 mb-8">
                        <div className="w-9 h-9 bg-[#1a4cd2] rounded-xl flex items-center justify-center shadow-md">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422A12.083 12.083 0 0121 21H3a12.083 12.083 0 012.84-10.422L12 14z" />
                            </svg>
                        </div>
                        <span className="font-extrabold text-gray-900 text-base tracking-tight">UniPortal</span>
                    </div>

                    {/* Nav Items */}
                    <nav className="flex flex-col gap-1">
                        {sidebarItems.map(item => (
                            <SidebarItem
                                key={item.label}
                                icon={item.icon}
                                label={item.label}
                                active={activePage === item.label}
                                onClick={() => {
                                    setActivePage(item.label)
                                    if (item.label === 'Slot Enrollment') navigate('/student/enroll')
                                }}
                            />
                        ))}
                    </nav>
                </div>

                {/* User info + Logout */}
                <div className="border-t border-gray-100 pt-4 mt-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-sm font-bold text-amber-700 overflow-hidden shadow-inner">
                            {p.profilePhoto ? (
                                <img src={p.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                (p.fullName || '?')[0]
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="text-sm font-bold text-gray-900 truncate">{p.fullName || 'Student'}</div>
                            <div className="text-[11px] text-gray-400">Student</div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="mt-4 w-full flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Log Out
                    </button>
                </div>
            </aside>

            {/* ── Main Content ─────────────────────────────────── */}
            <main className="flex-1 ml-[240px] p-8">
                <div className="max-w-6xl mx-auto flex flex-col gap-6">

                    {/* Welcome Header */}
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Welcome, {firstName}</h1>
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 font-medium">
                                {p.rollNumber && (
                                    <span className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                                        Roll No: {p.rollNumber}
                                    </span>
                                )}
                                {p.batchName && (
                                    <span className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        Batch: {p.batchName}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-bold text-gray-900">{p.department || 'Engineering'}</div>
                            <div className="text-[11px] text-gray-400 mt-0.5">Current Semester</div>
                        </div>
                    </div>

                    {/* Stats Row */}
                    {activePage === 'Dashboard' && (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Total Credits Earned</div>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl font-extrabold text-gray-900">{earned}</span>
                                        <span className="text-sm text-gray-400 font-semibold">/ {required} Required</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mt-4">
                                        <div className="bg-[#1a4cd2] h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (earned / required) * 100)}%` }} />
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-3 text-[11px] font-bold text-green-600">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        {Math.round((earned / required) * 100)}% complete
                                    </div>
                                </div>
                                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Pending Subjects Count</div>
                                    <div className="text-4xl font-extrabold text-gray-900">{pending}</div>
                                    <div className="flex items-center gap-2 mt-3">
                                        <span className="bg-blue-50 text-blue-600 border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded">{subjects.length} Active Enrollments</span>
                                        <span className="text-[11px] text-gray-400 font-medium">this semester</span>
                                    </div>
                                </div>
                            </div>

                            {/* Three-Column Row */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                {/* Enrolled Subjects */}
                                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                                    <div className="flex items-center justify-between mb-5">
                                        <h3 className="text-sm font-bold text-gray-900">Enrolled Subjects</h3>
                                        <button className="text-[11px] font-bold text-[#1a4cd2]" onClick={() => setActivePage('My Subjects')}>View All</button>
                                    </div>
                                    {subjects.length === 0 ? (
                                        <p className="text-sm text-gray-400 italic py-4">No subjects enrolled yet. Visit Slot Enrollment.</p>
                                    ) : (
                                        <div className="flex flex-col gap-3">
                                            {subjects.slice(0, 5).map((sub, i) => (
                                                <div key={sub.id || i} className="flex items-center justify-between group">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-extrabold
                                                            ${i % 4 === 0 ? 'bg-blue-50 text-blue-600' : i % 4 === 1 ? 'bg-green-50 text-green-600' : i % 4 === 2 ? 'bg-purple-50 text-purple-600' : 'bg-amber-50 text-amber-600'}`}>
                                                            {'<>'}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-gray-800 group-hover:text-[#1a4cd2] transition">{sub.subjectName}</div>
                                                            <div className="text-[10px] text-gray-400">{sub.slot}</div>
                                                        </div>
                                                    </div>
                                                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{sub.credits} Cr</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Attendance Overview */}
                                <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                                    <h3 className="text-sm font-bold text-gray-900 mb-5">Attendance Overview</h3>
                                    <AttendanceDonut percentage={attendancePct} />
                                    <div className="flex items-center justify-center gap-8 mt-5">
                                        <div className="text-center">
                                            <div className="text-[10px] text-gray-400 font-semibold mb-1">Present</div>
                                            <div className="text-xl font-extrabold text-gray-900">{present}</div>
                                        </div>
                                        <div className="w-px h-8 bg-gray-100" />
                                        <div className="text-center">
                                            <div className="text-[10px] text-gray-400 font-semibold mb-1">Absent</div>
                                            <div className="text-xl font-extrabold text-red-500">{absent}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Semester Info Card */}
                                <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm flex flex-col">
                                    <div className="bg-gradient-to-br from-[#1a4cd2] to-blue-700 p-6 text-white relative">
                                        <span className="absolute top-3 right-3 bg-white/20 text-xs font-bold px-2 py-0.5 rounded text-white">ACTIVE</span>
                                        <h3 className="font-extrabold text-lg mb-1">{p.department || 'B.E. Engineering'}</h3>
                                        <p className="text-white/70 text-xs font-medium">Batch {p.batchName || '—'}</p>
                                    </div>
                                    <div className="p-5 flex flex-col gap-3 flex-1">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                            <span className="font-semibold">{p.email}</span>
                                        </div>
                                        {p.enrolledAt && (
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
                                                <span className="font-semibold">Enrolled: {new Date(p.enrolledAt).toLocaleDateString()}</span>
                                            </div>
                                        )}
                                        <div className="mt-auto pt-3 border-t border-gray-100">
                                            <button
                                                onClick={() => navigate('/student/enroll')}
                                                className="w-full bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-lg transition shadow-md"
                                            >
                                                Go to Slot Enrollment →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activePage === 'Attendance' && (
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-900 mb-5">Subject-wise Attendance</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-gray-100">
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subject</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Slot</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Sessions</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Percentage</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Eligibility</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {subjects.map(sub => (
                                            <tr key={sub.id} className="group hover:bg-gray-50 transition">
                                                <td className="py-4">
                                                    <div className="text-sm font-bold text-gray-800">{sub.subjectName}</div>
                                                </td>
                                                <td className="py-4">
                                                    <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{sub.slot}</span>
                                                </td>
                                                <td className="py-4 text-center">
                                                    <span className="text-sm font-semibold text-gray-700">{sub.presentAttendance}/{sub.totalAttendance}</span>
                                                </td>
                                                <td className="py-4 text-center">
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${sub.attendancePercentage >= 80 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {sub.attendancePercentage}%
                                                    </span>
                                                </td>
                                                <td className="py-4 text-right">
                                                    {sub.examEligible ? (
                                                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Eligible</span>
                                                    ) : (
                                                        <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Not Eligible</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activePage === 'Results' && (
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-900 mb-5">Examination Results</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-gray-100">
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subject</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Marks</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Credits</th>
                                            <th className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {subjects.filter(s => s.status !== 'REQUESTED').map(sub => (
                                            <tr key={sub.id} className="group hover:bg-gray-50 transition">
                                                <td className="py-4">
                                                    <div className="text-sm font-bold text-gray-800">{sub.subjectName}</div>
                                                </td>
                                                <td className="py-4 text-center text-sm font-bold text-gray-700">
                                                    {sub.marks !== null ? sub.marks : '—'}
                                                </td>
                                                <td className="py-4 text-center text-sm font-semibold text-gray-600">
                                                    {sub.creditsEarned ?? 0}
                                                </td>
                                                <td className="py-4 text-right">
                                                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase
                                                        ${sub.status === 'PASSED' ? 'bg-green-100 text-green-700' :
                                                            sub.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                                                        {sub.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activePage === 'My Subjects' && (
                        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm space-y-6">
                            <h3 className="text-sm font-bold text-gray-900">All Enrolled Subjects</h3>
                            {subjects.length === 0 ? (
                                <p className="text-sm text-gray-400 italic py-4">You haven't enrolled in any subjects yet.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-100">
                                                {['Subject', 'Slot', 'Credits', 'Marks', 'Exam Eligible', 'Status'].map(h => (
                                                    <th key={h} className="pb-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider pr-4">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {subjects.map(sub => (
                                                <tr key={sub.id} className="hover:bg-gray-50 transition">
                                                    <td className="py-3.5 pr-4">
                                                        <div className="text-sm font-bold text-gray-800">{sub.subjectName}</div>
                                                    </td>
                                                    <td className="py-3.5 pr-4">
                                                        <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{sub.slot}</span>
                                                    </td>
                                                    <td className="py-3.5 pr-4 text-sm font-semibold text-gray-700">{sub.credits}</td>
                                                    <td className="py-3.5 pr-4 text-sm font-bold text-gray-700">{sub.marks ?? '—'}</td>
                                                    <td className="py-3.5 pr-4 text-sm font-semibold text-blue-600">{sub.creditsEarned ?? 0} / {sub.credits}</td>
                                                    <td className="py-3.5 pr-4">
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${sub.examEligible ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                                            {sub.examEligible ? 'Yes' : 'No'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5">
                                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase
                                                            ${sub.status === 'PASSED' ? 'bg-emerald-100 text-emerald-700' :
                                                                sub.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                                                                    sub.status === 'ENROLLED' ? 'bg-blue-100 text-blue-700' :
                                                                        'bg-amber-100 text-amber-700'}`}>
                                                            {sub.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Completed subjects summary */}
                            {subjects.filter(s => s.status === 'PASSED').length > 0 && (
                                <div className="border-t border-gray-100 pt-5">
                                    <h4 className="text-sm font-bold text-gray-900 mb-3">✅ Completed Subjects</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {subjects.filter(s => s.status === 'PASSED').map(sub => (
                                            <div key={sub.id} className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-sm">
                                                <div className="font-bold text-emerald-800">{sub.subjectName}</div>
                                                <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">{sub.credits} Credits • Score: {sub.marks}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activePage === 'Examination' && (
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-gray-900">Your Exam Schedule</h3>
                            {(() => {
                                const examSubjects = subjects.filter(s =>
                                    s.examEligible && ['ENROLLED', 'PASSED'].includes(s.status)
                                )
                                if (examSubjects.length === 0) return (
                                    <div className="bg-white border border-gray-100 rounded-xl p-10 text-center shadow-sm">
                                        <div className="text-4xl mb-3">📋</div>
                                        <p className="text-gray-500 font-medium">No upcoming exams</p>
                                        <p className="text-gray-400 text-sm mt-1">Exams appear here once faculty marks you eligible and admin approves the schedule.</p>
                                    </div>
                                )
                                return examSubjects.map(sub => (
                                    <ExamCard key={sub.id} sub={sub} />
                                ))
                            })()}
                        </div>
                    )}

                    {activePage === 'Slot Enrollment' && (
                        <div className="bg-white border border-gray-100 rounded-xl p-10 text-center shadow-sm">
                            <div className="text-4xl mb-3">🎰</div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Slot Enrollment</h3>
                            <p className="text-sm text-gray-500 mb-5">Browse available subjects and request enrollment.</p>
                            <button onClick={() => navigate('/student/enroll')}
                                className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl transition">
                                Go to Slot Enrollment →
                            </button>
                        </div>
                    )}

                    {activePage === 'Settings' && (
                        <div className="bg-white border border-gray-100 rounded-xl p-12 text-center shadow-sm">
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <span className="text-2xl">⚙️</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Settings</h3>
                            <p className="text-sm text-gray-500 mt-2">Coming soon.</p>
                        </div>
                    )}

                    {/* Quick Links Footer */}
                    <div className="flex items-center justify-center gap-6 py-4 border-t border-gray-200 mt-2">
                        {['Academic Calendar', 'Exam Schedule', 'Library Access', 'Support Center'].map(link => (
                            <button key={link} className="text-xs font-semibold text-gray-400 hover:text-[#1a4cd2] transition">
                                {link}
                            </button>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    )
}
