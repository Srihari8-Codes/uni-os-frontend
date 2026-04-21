import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import CounselingActionModal from '../components/CounselingActionModal'

const PAGE_SIZE = 10

export default function CounselingDashboard() {
    const { id: batchId } = useParams()
    const [pending, setPending] = useState([])
    const [waitlisted, setWaitlisted] = useState([])
    const [enrolled, setEnrolled] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [selectedCandidate, setSelectedCandidate] = useState(null)
    const [offeredPrograms, setOfferedPrograms] = useState([])
    const [activeTab, setActiveTab] = useState('PASSED')
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')

    useEffect(() => {
        setPage(1)
        setSearch('')
        fetchAll()
    }, [batchId])

    const fetchAll = async () => {
        if (!batchId) return
        setLoading(true)
        setError(null)
        try {
            const res = await api.get(`/api/counseling/batch/${batchId}`)
            console.log(`>>> [CounselingDashboard] Data for batch ${batchId}:`, res.data)
            setPending(res.data.pending || [])
            setWaitlisted(res.data.waitlisted || [])
            setEnrolled(res.data.enrolled || [])
            if (res.data.batch?.offeredPrograms) {
                setOfferedPrograms(res.data.batch.offeredPrograms)
            }
        } catch (err) {
            console.error('Error fetching counseling data:', err)
            setError(err.response?.status === 403
                ? 'Access denied. Make sure you are logged in as Admin or Counselor.'
                : 'Failed to load counseling data. Is the backend running?')
        } finally {
            setLoading(false)
        }
    }

    const openModal = (candidate, rank) => {
        const initials = candidate.fullName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '??'
        setSelectedCandidate({
            ...candidate,
            rank: String(rank).padStart(3, '0'),
            initials,
            score: candidate.examScore ?? '—'
        })
    }

    const handleSuccess = () => {
        setSelectedCandidate(null)
        fetchAll()
    }

    const year = new Date().getFullYear()
    const getCounselingToken = (id) => `CLG-${year}-${String(id).padStart(4, '0')}`

    const totalPassed = pending.length
    const totalWaitlisted = waitlisted.length
    const totalEnrolled = enrolled.length
    const totalAll = totalPassed + totalWaitlisted + totalEnrolled
    const completionPct = totalAll > 0 ? Math.round((totalEnrolled / totalAll) * 100) : 0

    const tabData = activeTab === 'PASSED' ? pending : activeTab === 'WAITLISTED' ? waitlisted : enrolled
    const filteredData = search.trim()
        ? tabData.filter(c => {
            const q = search.toLowerCase()
            const token = getCounselingToken(c.id).toLowerCase()
            return c.fullName?.toLowerCase().includes(q) ||
                c.email?.toLowerCase().includes(q) ||
                token.includes(q)
        })
        : tabData
    const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE))
    const pageData = filteredData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-gray-500">Loading counseling data...</p>
            </div>
        </div>
    )

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
            <div className="bg-white rounded-xl border border-red-100 shadow-sm p-8 text-center max-w-md">
                <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Error Loading Data</h3>
                <p className="text-sm text-gray-500 mb-4">{error}</p>
                <button onClick={fetchAll} className="bg-blue-600 text-white font-semibold text-sm px-5 py-2 rounded-lg hover:bg-blue-700 transition">Retry</button>
            </div>
        </div>
    )

    return (
        <div className="p-8 font-sans bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto flex flex-col gap-6">

                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Administration › Counseling Management</div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Counseling Management Dashboard</h1>
                        <p className="text-sm text-gray-500 mt-1 font-medium">Manage final program selection and enrollment for qualified candidates.</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="bg-white border border-gray-200 text-gray-700 font-bold text-sm px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm hover:bg-gray-50 transition">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            Export Data
                        </button>
                        <button className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-lg shadow-md transition-transform hover:-translate-y-0.5 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                            New Entry
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Total to Counsel</div>
                        <div className="text-3xl font-extrabold text-gray-900">{totalAll.toLocaleString()}</div>
                        <div className="mt-4 flex items-center text-[11px] font-bold text-green-600 bg-green-50 w-fit px-2 py-0.5 rounded border border-green-100">
                            <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                            +{totalPassed} passed
                        </div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Completed</div>
                        <div className="text-3xl font-extrabold text-gray-900">{totalEnrolled.toLocaleString()}</div>
                        <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden mt-4">
                            <div className="bg-blue-600 h-full rounded-full transition-all" style={{ width: `${completionPct}%` }}></div>
                        </div>
                        <div className="text-[10px] font-medium text-gray-400 mt-2">{completionPct}% of total candidates finalized</div>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Exam Passed</div>
                        <div className="flex items-baseline gap-2">
                            <div className="text-3xl font-extrabold text-emerald-600">{totalPassed}</div>
                            {totalWaitlisted > 0 && <span className="text-xs font-bold text-amber-500">+{totalWaitlisted} waitlisted</span>}
                        </div>
                        <div className="mt-4 flex gap-2">
                            <span className="text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">Pass ≥ 60</span>
                            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Wait 50-59</span>
                        </div>
                    </div>
                    <div className="bg-white border-2 border-[#1a4cd2] rounded-xl p-6 shadow-md shadow-blue-500/10 relative overflow-hidden">
                        <div className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-2">Average Exam Score</div>
                        <div className="text-3xl font-extrabold text-gray-900">
                            {pending.length > 0
                                ? (pending.reduce((s, c) => s + (c.examScore || 0), 0) / pending.filter(c => c.examScore).length).toFixed(1)
                                : '—'} <span className="text-sm text-gray-400 font-semibold">/ 100</span>
                        </div>
                        <div className="text-[10px] font-medium text-gray-400 mt-4">Average score of exam-passed candidates</div>
                        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-blue-50/50 rounded-full border-4 border-white/50 blur-sm pointer-events-none"></div>
                    </div>
                </div>

                {/* Table Card */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex flex-col gap-3">
                        <div className="flex items-center gap-1 flex-wrap">
                            {[
                                { key: 'PASSED', label: `Passed Candidates (${totalPassed})`, color: 'text-gray-900 border-gray-900' },
                                { key: 'WAITLISTED', label: `Waitlisted (${totalWaitlisted})`, color: 'text-amber-600 border-amber-500' },
                                { key: 'ENROLLED', label: `Finalized (${totalEnrolled})`, color: 'text-blue-700 border-blue-600' },
                            ].map(tab => (
                                <button
                                    key={tab.key}
                                    onClick={() => { setActiveTab(tab.key); setPage(1); setSearch('') }}
                                    className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${activeTab === tab.key ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                        {/* Search bar */}
                        <div className="relative max-w-sm">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="8" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" /></svg>
                            <input
                                type="text"
                                value={search}
                                onChange={e => { setSearch(e.target.value); setPage(1) }}
                                placeholder="Search by name, email or token (e.g. CLG-2026-0042)…"
                                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            />
                            {search && (
                                <button onClick={() => { setSearch(''); setPage(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-100 text-[10px] tracking-widest text-gray-400 uppercase font-extrabold bg-gray-50/50">
                                    <th className="py-4 px-6">Rank</th>
                                    <th className="py-4 px-6">Student Name</th>
                                    <th className="py-4 px-6">Token</th>
                                    <th className="py-4 px-6">Exam Score</th>
                                    <th className="py-4 px-6">Counseling Status</th>
                                    <th className="py-4 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {pageData.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-gray-400 font-medium">
                                            {search
                                                ? `No results for "${search}". Try searching by name, email or token like CLG-2026-0042.`
                                                : activeTab === 'PASSED'
                                                    ? 'No exam-passed candidates yet. Close admissions and let the agent process results.'
                                                    : activeTab === 'WAITLISTED'
                                                        ? 'No waitlisted candidates for this batch.'
                                                        : 'No students finalized yet.'}
                                        </td>
                                    </tr>
                                ) : pageData.map((cand, idx) => {
                                    const globalRank = (page - 1) * PAGE_SIZE + idx + 1
                                    const initials = cand.fullName?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || '??'
                                    const score = cand.examScore
                                    const token = getCounselingToken(cand.id)
                                    const isCompleted = cand.status === 'COMPLETED' || cand.status === 'ENROLLED'
                                    const isWaitlisted = cand.status === 'WAITLISTED'
                                    const isOffered = cand.status === 'ADMISSION_OFFERED'
                                    const isPending = cand.status === 'COUNSELING_PENDING' || cand.status === 'EXAM_PASSED'

                                    const statusLabel = isCompleted ? 'ENROLLED' : isWaitlisted ? 'WAITLISTED' : isOffered ? 'OFFERED' : 'PENDING'
                                    const statusCss = isCompleted
                                        ? 'bg-green-50 text-green-600 border-green-200'
                                        : isWaitlisted
                                            ? 'bg-amber-50 text-amber-600 border-amber-200'
                                            : isOffered
                                                ? 'bg-blue-50 text-blue-600 border-blue-200'
                                                : 'bg-gray-100 text-gray-500 border-gray-200'

                                    return (
                                        <tr key={cand.id} className="border-b last:border-b-0 border-gray-50 hover:bg-gray-50/50 transition group">
                                            <td className="py-4 px-6 font-extrabold text-[#1a4cd2]">#{String(globalRank).padStart(3, '0')}</td>
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[11px] font-extrabold text-gray-600 shadow-sm flex-shrink-0">
                                                        {initials}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-gray-900">{cand.fullName}</div>
                                                        <div className="text-[11px] text-gray-400 font-medium">ID: 2025-{String(cand.id).padStart(4, '0')}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded">
                                                    {token}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                {score != null ? (
                                                    <>
                                                        <div className="font-bold text-gray-900">{score} <span className="text-gray-400 text-xs font-semibold">/ 100</span></div>
                                                        <div className="w-20 h-1.5 mt-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${score >= 75 ? 'bg-green-500' : score >= 60 ? 'bg-blue-500' : 'bg-amber-400'}`}
                                                                style={{ width: `${Math.min(100, score)}%` }}
                                                            ></div>
                                                        </div>
                                                    </>
                                                ) : <span className="text-gray-400">—</span>}
                                            </td>
                                            <td className="py-4 px-6 font-semibold text-gray-600">B.E/B.Tech Engineering</td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-widest uppercase border ${statusCss}`}>
                                                    {statusLabel}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {!isCompleted ? (
                                                    <button
                                                        onClick={() => openModal(cand, globalRank)}
                                                        className="text-xs font-bold text-[#1a4cd2] border border-blue-200 hover:bg-blue-50 px-4 py-1.5 rounded-lg transition bg-white shadow-sm min-w-[80px]"
                                                    >
                                                        Process
                                                    </button>
                                                ) : (
                                                    <button className="text-xs font-bold text-gray-500 border border-gray-200 hover:bg-gray-100 px-4 py-1.5 rounded-lg transition bg-gray-50 min-w-[80px]">
                                                        View Record
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer / Pagination */}
                    <div className="bg-gray-50 border-t border-gray-100 p-4 flex items-center justify-between text-sm text-gray-500">
                        <span>Showing <strong className="text-gray-900">{Math.min(tabData.length, (page - 1) * PAGE_SIZE + pageData.length)}</strong> of <strong className="text-gray-900">{tabData.length}</strong> candidates</span>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-1.5 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                            </button>
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                const p = i + 1
                                return (
                                    <button key={p} onClick={() => setPage(p)}
                                        className={`w-8 h-8 text-xs font-bold rounded transition ${page === p ? 'bg-[#1a4cd2] text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                                        {p}
                                    </button>
                                )
                            })}
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="p-1.5 rounded border border-gray-200 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {selectedCandidate && (
                <CounselingActionModal
                    candidate={selectedCandidate}
                    batchId={batchId}
                    initialPrograms={offeredPrograms}
                    onClose={() => setSelectedCandidate(null)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    )
}
