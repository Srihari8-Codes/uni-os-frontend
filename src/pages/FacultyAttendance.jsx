import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'
import FacultySidebar from '../components/FacultySidebar'

export default function FacultyAttendance() {
    const { logout } = useAuth()
    const navigate = useNavigate()
    const [profile, setProfile] = useState({})
    const [offerings, setOfferings] = useState([])
    const [selectedOffering, setSelectedOffering] = useState('')
    const [students, setStudents] = useState([])
    const [attendanceData, setAttendanceData] = useState({})
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])

    const [loading, setLoading] = useState(false)
    const [savingEligibility, setSavingEligibility] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [message, setMessage] = useState({ text: '', type: '' })
    const [eligibilityData, setEligibilityData] = useState({})
    const [absentToday, setAbsentToday] = useState([])
    const [fetchingAbsences, setFetchingAbsences] = useState(false)

    useEffect(() => {
        api.get('/api/faculty/profile').then(res => setProfile(res.data)).catch(console.error)

        api.get('/api/faculty/my-offerings')
            .then(({ data }) => {
                const active = data.filter(o => o.active)
                setOfferings(active)
                if (active.length > 0) {
                    setSelectedOffering(String(active[0].id))
                }
            })
            .catch(err => console.error(err))
            .finally(() => setFetching(false))

        fetchAbsences()
    }, [])

    const fetchAbsences = async () => {
        setFetchingAbsences(true)
        try {
            const { data } = await api.get('/api/faculty/attendance/absent-today')
            setAbsentToday(data)
        } catch (err) {
            console.error("Error fetching today's absences", err)
        } finally {
            setFetchingAbsences(false)
        }
    }

    useEffect(() => {
        if (!selectedOffering) return;
        setFetching(true)
        setMessage({ text: '', type: '' })
        api.get(`/api/faculty/attendance/${selectedOffering}`)
            .then(({ data }) => {
                setStudents(data)

                const initAttData = {}
                const initEligData = {}
                data.forEach(s => {
                    initAttData[s.studentId] = true
                    initEligData[s.studentId] = s.examEligible
                })
                setAttendanceData(initAttData)
                setEligibilityData(initEligData)
            })
            .catch(err => {
                console.error(err)
                setStudents([])
            })
            .finally(() => setFetching(false))
    }, [selectedOffering])

    const handleLogout = () => { logout(); navigate('/login') }

    const sidebarItems = [
        { icon: '📊', label: 'Dashboard', path: '/faculty/dashboard' },
        { icon: '📚', label: 'Subject Offerings', path: '/faculty/courses' },
        { icon: '📋', label: 'Attendance', path: '/faculty/attendance' },
        { icon: '⚙️', label: 'Settings', path: '/faculty/settings' },
    ]

    const handleCheckboxChange = (studentId) => {
        setAttendanceData(prev => ({ ...prev, [studentId]: !prev[studentId] }))
    }

    const handleEligibilityChange = (studentId) => {
        setEligibilityData(prev => ({ ...prev, [studentId]: !prev[studentId] }))
    }

    const saveEligibility = async () => {
        setSavingEligibility(true)
        setMessage({ text: '', type: '' })
        try {
            const eligibleStudentIds = Object.keys(eligibilityData)
                .filter(id => eligibilityData[id])
                .map(id => Number(id))

            await api.post('/api/faculty/exam-eligibility', {
                offeringId: Number(selectedOffering),
                eligibleStudentIds
            })
            setMessage({ text: 'Exam eligibility updated!', type: 'success' })
        } catch (err) {
            setMessage({ text: 'Failed to update eligibility', type: 'error' })
        } finally {
            setSavingEligibility(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage({ text: '', type: '' })

        try {
            const records = students.map(s => ({
                studentId: s.studentId,
                present: attendanceData[s.studentId]
            }))

            await api.post('/api/faculty/mark-attendance', {
                offeringId: Number(selectedOffering),
                date,
                records
            })
            setMessage({ text: 'Attendance marked successfully!', type: 'success' })

            // Refresh stats
            const { data } = await api.get(`/api/faculty/attendance/${selectedOffering}`)
            setStudents(data)
            fetchAbsences()
        } catch (err) {
            setMessage({
                text: err.response?.data?.error || err.message || 'Failed to mark attendance',
                type: 'error',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen bg-[#f5f7fb] font-sans">
            {/* ── Sidebar ──────────────────── */}
            {/* ── Sidebar ──────────────────── */}
            <FacultySidebar activePage="Attendance" profile={profile} />

            {/* ── Main Content ──────────────── */}
            <main className="flex-1 ml-[240px] p-8">
                <div className="max-w-5xl mx-auto flex flex-col gap-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Class Attendance</h1>
                            <p className="text-sm text-gray-500 mt-1 font-medium">Mark attendance and monitor student percentages.</p>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Subject Offering</label>
                                    <select
                                        value={selectedOffering}
                                        onChange={e => setSelectedOffering(e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#1a4cd2] outline-none transition"
                                    >
                                        {offerings.length === 0 && <option value="">No Active Offerings</option>}
                                        {offerings.map(o => (
                                            <option key={o.id} value={o.id}>
                                                {o.subjectName} (Slot {o.slot}) - CS{String(o.id).padStart(3, '0')}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={e => setDate(e.target.value)}
                                        required
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#1a4cd2] outline-none transition"
                                    />
                                </div>
                            </div>

                            {fetching ? (
                                <div className="py-10 text-center text-sm font-semibold text-gray-400">Loading student list...</div>
                            ) : students.length === 0 ? (
                                <div className="py-10 text-center text-sm font-semibold text-gray-400">No students enrolled in this offering.</div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto border border-gray-100 rounded-xl mb-6">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="bg-gray-50 border-b border-gray-100">
                                                    <th className="py-3 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Mark</th>
                                                    <th className="py-3 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Student Details</th>
                                                    <th className="py-3 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Attendance %</th>
                                                    <th className="py-3 px-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center">Exam Eligible</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {students.map(s => (
                                                    <tr key={s.studentId} className="group hover:bg-gray-50/50 transition">
                                                        <td className="py-3 px-4 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={attendanceData[s.studentId] || false}
                                                                onChange={() => handleCheckboxChange(s.studentId)}
                                                                className="w-4 h-4 text-[#1a4cd2] rounded border-gray-300 focus:ring-[#1a4cd2] cursor-pointer"
                                                            />
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <div className="text-sm font-bold text-gray-800">{s.studentName}</div>
                                                            <div className="text-[10px] text-gray-400 font-mono">{s.rollNumber}</div>
                                                        </td>
                                                        <td className="py-3 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-xs font-bold px-2 py-0.5 rounded ${s.percentage >= 80 ? 'bg-green-100 text-green-700' :
                                                                    s.percentage >= 60 ? 'bg-amber-100 text-amber-700' :
                                                                        'bg-red-100 text-red-700'
                                                                    }`}>
                                                                    {s.percentage.toFixed(1)}%
                                                                </span>
                                                                <span className="text-[10px] text-gray-400">
                                                                    ({s.presentClasses}/{s.totalClasses})
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={eligibilityData[s.studentId] || false}
                                                                onChange={() => handleEligibilityChange(s.studentId)}
                                                                className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500 cursor-pointer"
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {message.text && (
                                        <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                            <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`} />
                                            {message.text}
                                        </div>
                                    )}

                                    <div className="flex justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={saveEligibility}
                                            disabled={savingEligibility}
                                            className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-sm px-6 py-2.5 rounded-lg transition shadow-sm flex items-center gap-2 disabled:opacity-50"
                                        >
                                            {savingEligibility ? <span className="w-4 h-4 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" /> : '📋 Update Eligibility'}
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg transition shadow-md flex items-center gap-2 disabled:bg-indigo-300"
                                        >
                                            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '✅ Submit Attendance'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </form>
                    </div>

                    {/* Today's Absences & AI Reasons */}
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 tracking-tight">Real-time Absence Insights</h2>
                                <p className="text-xs text-gray-400 mt-1 font-medium italic">Reasons collected autonomously by the calling system</p>
                            </div>
                            <button onClick={fetchAbsences} className="p-2 hover:bg-gray-50 rounded-lg text-blue-500 transition shadow-sm border border-gray-100">
                                <svg className={`w-4 h-4 ${fetchingAbsences ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            </button>
                        </div>

                        {fetchingAbsences ? (
                            <div className="py-6 text-center text-xs font-semibold text-gray-400">Updating reasons...</div>
                        ) : absentToday.length === 0 ? (
                            <div className="py-6 text-center text-xs font-semibold text-gray-400">No absences recorded yet today.</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {absentToday.map((abs, idx) => (
                                    <div key={idx} className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex gap-4 items-start shadow-sm transition-all hover:shadow-md">
                                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-blue-500 shadow-sm shrink-0 border border-blue-100">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-extrabold text-blue-500 uppercase tracking-widest mb-0.5">{abs.subject}</div>
                                            <div className="text-sm font-bold text-gray-900 mb-1">{abs.studentName}</div>
                                            <div className="text-xs text-gray-600 leading-relaxed font-medium bg-white/60 p-2 rounded-lg border border-white">
                                                <span className="text-blue-600 font-bold mr-1">Reason:</span>
                                                {abs.reason}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Diagnostics & Debugging (Admin/Dev) ──────────────── */}
                    <div className="mt-12 pt-8 border-t border-gray-200">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="text-[10px] font-black uppercase tracking-widest text-red-500 bg-red-50 px-2 py-0.5 rounded">Danger Zone</span>
                            <h3 className="text-sm font-bold text-gray-700">Developer Diagnostics</h3>
                        </div>
                        <div className="bg-white border border-red-100 rounded-xl p-6 shadow-sm flex flex-col md:flex-row gap-6 items-center justify-between">
                            <div className="space-y-4 flex-1 w-full">
                                <div className="flex gap-2">
                                    <input 
                                        id="debugStudentName"
                                        placeholder="Search student for phone check..."
                                        className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                                    />
                                    <button 
                                        onClick={async () => {
                                            const name = document.getElementById('debugStudentName').value;
                                            if(!name) return;
                                            try {
                                                const { data } = await api.get(`/api/faculty/debug/check-student/${name}`);
                                                alert(JSON.stringify(data, null, 2));
                                            } catch (err) { alert('Check failed'); }
                                        }}
                                        className="bg-blue-600 text-white text-[10px] font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                                    >
                                        Check Data
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-400 font-medium">Verify if student4 has a valid parent phone number in the database.</p>
                            </div>
                            
                            <div className="h-px md:h-12 w-full md:w-px bg-gray-100" />

                            <button
                                onClick={async () => {
                                    if(!window.confirm("This will delete ALL attendance records for today. Proceed?")) return;
                                    try {
                                        await api.delete('/api/faculty/debug/clear-today');
                                        alert("Attendance cleared. Please refresh the page.");
                                        window.location.reload();
                                    } catch (err) { alert('Clear failed'); }
                                }}
                                className="whitespace-nowrap bg-red-50 text-red-600 border border-red-200 hover:bg-red-600 hover:text-white font-bold text-[10px] px-6 py-3 rounded-lg transition"
                            >
                                Reset Today's Attendance
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
