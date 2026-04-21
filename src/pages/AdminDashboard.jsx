import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'
import AdminSidebar from '../components/AdminSidebar'

/* ─── Status badge ──────────────────────────────────────────────────── */
function StatusBadge({ status }) {
    const map = {
        COMPLETED: 'bg-emerald-100 text-emerald-700',
        'IN-PROGRESS': 'bg-blue-100 text-blue-700',
        PENDING: 'bg-amber-100 text-amber-700',
        FAILED: 'bg-red-100 text-red-700',
    }
    return (
        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${map[status] ?? 'bg-gray-100 text-gray-600'}`}>
            {status}
        </span>
    )
}

/* ─── Stat Card ─────────────────────────────────────────────────────── */
function StatCard({ label, value, sub, icon, subColor = "text-gray-400", highlight = false }) {
    return (
        <div className={`bg-white rounded-2xl border ${highlight ? 'border-indigo-200' : 'border-gray-100'} shadow-sm p-6 group hover:shadow-md transition-all`}>
            <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-2xl group-hover:bg-indigo-50 transition-colors">
                    {icon}
                </div>
            </div>
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</div>
            <div className="text-3xl font-black text-gray-900 mb-1">{value}</div>
            <div className={`text-xs font-semibold ${subColor}`}>{sub}</div>
        </div>
    )
}

/* ─── Action Modal ──────────────────────────────────────────────────── */
function ActionModal({ title, fields, onSubmit, onClose, loading }) {
    const [vals, setVals] = useState(() => Object.fromEntries(fields.map(f => [f.key, f.default ?? ''])))
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-7" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-gray-900 mb-5">{title}</h3>
                <div className="space-y-4">
                    {fields.map(f => (
                        <div key={f.key}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                            <input
                                type={f.type ?? 'text'}
                                value={vals[f.key]}
                                onChange={e => setVals(p => ({ ...p, [f.key]: e.target.value }))}
                                placeholder={f.placeholder ?? ''}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    ))}
                </div>
                <div className="flex gap-3 mt-6">
                    <button onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50 transition">Cancel</button>
                    <button
                        onClick={() => onSubmit(vals)}
                        disabled={loading}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                        {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    )
}

/* ─── Main Dashboard ────────────────────────────────────────────────── */
export default function AdminDashboard() {
    const { user } = useAuth()
    const navigate = useNavigate()

    const [activeSection, setActiveSection] = useState('dashboard')
    const [activeBatch, setActiveBatch] = useState(null)
    const [allActiveBatches, setAllActiveBatches] = useState([])
    const [stats, setStats] = useState({ students: 0, pendingApps: 0, universityName: 'Admission OS', logoUrl: '' })
    const [recentOps, setRecentOps] = useState([])
    const [logs, setLogs] = useState([])
    const [modal, setModal] = useState(null)
    const [actionLoading, setActionLoading] = useState(false)
    const [toast, setToast] = useState(null)
    const terminalRef = useRef(null)

    /* ── Load data on mount ────────────────────────────────────────── */
    const fetchData = async () => {
        try {
            const { data: batches } = await api.get('/batches')
            const list = Array.isArray(batches) ? batches : (batches ? [batches] : [])
            setAllActiveBatches(list)
            if (list.length > 0 && !activeBatch) setActiveBatch(list[0])

            const { data: metrics } = await api.get('/api/dashboard/metrics')
            setStats({
                students: metrics.totalStudents,
                pendingApps: metrics.pendingApplications,
                universityName: metrics.universityName,
                logoUrl: metrics.logoUrl || ''
            })
        } catch (err) {
            console.error("Dashboard mount fetch failed:", err)
        }
    }

    useEffect(() => {
        fetchData();

        const pollLogs = () => api.get('/orchestrator/state').then(({ data }) => {
            const arr = Array.isArray(data) ? data : (data.logs ?? [JSON.stringify(data)])
            setLogs(arr)
            setRecentOps(arr.slice(0, 5).map((l, i) => ({
                id: i,
                name: typeof l === 'string' ? l.substring(0, 55) : 'System Event',
                responsible: 'Orchestrator Agent',
                status: l.includes('FAIL') ? 'FAILED' : l.includes('PROGRESS') ? 'IN-PROGRESS' : 'COMPLETED',
            })))
        }).catch(() => { })

        pollLogs()
        const iv = setInterval(pollLogs, 8000)
        return () => clearInterval(iv)
    }, [])

    useEffect(() => { terminalRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [logs])

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type })
        setTimeout(() => setToast(null), 4000)
    }

    const doAction = async (endpoint, method = 'post', body = {}) => {
        setActionLoading(true)
        try {
            const fn = method === 'get' ? api.get : api.post
            await fn(endpoint, body)
            showToast('Action completed successfully.')
            setModal(null)
            fetchData()
        } catch (err) {
            showToast(err.response?.data?.message || err.response?.data?.error || 'Action failed.', 'error')
        } finally {
            setActionLoading(false)
        }
    }

    /* ── Section actions ───────────────────────────────────────────── */
    const SECTION_ACTIONS = {
        dashboard: [],
        batch: [
            { label: 'Create New Batch', color: 'indigo', icon: '➕', onClick: () => navigate('/admin/batch/create') },
        ],
        admissions: activeBatch && activeBatch.status === 'CREATED' ? [
            { label: 'Open Control Panel', color: 'indigo', icon: '🚀', onClick: () => navigate(`/admin/batch/${activeBatch.id}/control-panel`) },
        ] : activeBatch && (activeBatch.status === 'ADMISSIONS_OPEN' || activeBatch.status === 'ACTIVE') ? [
            { label: 'Monitoring Dashboard', color: 'blue', icon: '📊', onClick: () => navigate(`/admin/batch/${activeBatch.id}/admissions`) },
            { label: 'Manage Counseling', color: 'purple', icon: '🧑‍💼', onClick: () => navigate(`/admin/batch/${activeBatch.id}/counseling`) }
        ] : [],
    }

    const currentActions = SECTION_ACTIONS[activeSection] ?? []

    return (
        <div className="flex h-screen overflow-hidden bg-[#F8FAFC] font-sans">
            <AdminSidebar 
                activeSection={activeSection} 
                setActiveSection={setActiveSection} 
                institutionName={stats.universityName} 
                logoUrl={stats.logoUrl}
            />

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="bg-white border-b border-gray-100 h-16 flex items-center justify-between px-8 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <h1 className="text-lg font-bold text-gray-900 tracking-tight capitalize">{activeSection} Overview</h1>
                        {activeBatch && (
                            <div className="px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full flex items-center gap-2">
                                <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse" />
                                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{activeBatch.name}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-2xl px-3 py-1.5">
                            <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-[10px] font-black uppercase">
                                {user?.email?.[0] || 'A'}
                            </div>
                            <span className="text-xs font-bold text-gray-700">{user?.email?.split('@')[0]}</span>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto px-8 py-8">
                    {/* Dashboard Tab */}
                    {activeSection === 'dashboard' && (
                        <div className="space-y-8 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <StatCard label="Total Applicants" value={stats.students} sub="Enrolled Candidates" icon="👥" subColor="text-indigo-600" />
                                <StatCard label="Pending Review" value={stats.pendingApps} sub="Need Verification" icon="📋" subColor="text-amber-600" highlight={stats.pendingApps > 0} />
                                <StatCard label="Pipeline Status" value={activeBatch?.status || 'Idle'} sub="Current Active Phase" icon="⚡" subColor="text-gray-400" />
                            </div>

                            <div className="bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-8">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="font-black text-gray-900 uppercase tracking-widest text-xs">Active Admission Batches</h2>
                                    <button onClick={fetchData} className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-widest">Refresh</button>
                                </div>
                                {allActiveBatches.length === 0 ? (
                                    <div className="py-12 text-center text-gray-400 text-sm">No active batches created. Start by clicking 'Batch Setup'.</div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {allActiveBatches.map(batch => (
                                            <div
                                                key={batch.id}
                                                onClick={() => {
                                                    setActiveBatch(batch);
                                                    if (batch.status === 'CREATED') navigate(`/admin/batch/${batch.id}/control-panel`);
                                                    else navigate(`/admin/batch/${batch.id}/admissions`);
                                                }}
                                                className="group border border-gray-100 bg-gray-50/50 rounded-2xl p-6 hover:bg-white hover:border-indigo-400 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden"
                                            >
                                                <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-bl-full group-hover:bg-indigo-500/10 transition-all" />
                                                <h3 className="font-extrabold text-gray-900 group-hover:text-indigo-600 transition-colors mb-1 truncate pr-8">{batch.name}</h3>
                                                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-4">{batch.department || 'General Batch'}</div>
                                                <div className="flex items-center justify-between border-t border-gray-200/50 pt-4">
                                                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status:</span>
                                                    <StatusBadge status={batch.status} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* System Logs */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-8">
                                    <h2 className="font-black text-gray-900 uppercase tracking-widest text-xs mb-6">Agentic Pipeline Logs</h2>
                                    <div className="space-y-4">
                                        {recentOps.length === 0 ? (
                                            <div className="py-8 text-center text-gray-400 text-xs italic">Awaiting agent activity...</div>
                                        ) : recentOps.map(op => (
                                            <div key={op.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-50">
                                                <div className="flex-1 min-w-0 pr-4">
                                                    <div className="text-[13px] font-semibold text-gray-800 truncate">{op.name}</div>
                                                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">{op.responsible}</div>
                                                </div>
                                                <StatusBadge status={op.status} />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[#0F172A] rounded-3xl p-8 flex flex-col justify-between shadow-2xl">
                                    <div>
                                        <div className="flex items-center gap-2 mb-6">
                                            <div className="flex gap-1"><div className="w-2 h-2 rounded-full bg-red-400" /><div className="w-2 h-2 rounded-full bg-amber-400" /><div className="w-2 h-2 rounded-full bg-emerald-400" /></div>
                                            <span className="font-mono text-[10px] text-gray-500 ml-2">admission-agent@aos: terminal</span>
                                        </div>
                                        <div className="font-mono text-[11px] text-indigo-400 space-y-2 max-h-48 overflow-y-auto">
                                            {logs.slice(-10).map((l, i) => <div key={i}><span className="text-gray-700">➜ </span>{l}</div>)}
                                            <div ref={terminalRef} />
                                        </div>
                                    </div>
                                    <div className="mt-8 pt-8 border-t border-white/5">
                                        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-3 rounded-xl transition shadow-lg shadow-indigo-600/20 uppercase tracking-widest">Invoke Global Audit</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Batch Setup Tab & Admissions Tab */}
                    {(activeSection === 'batch' || activeSection === 'admissions') && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
                            {currentActions.map((a, i) => (
                                <button
                                    key={i}
                                    onClick={a.onClick}
                                    className="bg-white border border-gray-100 rounded-3xl p-8 hover:shadow-2xl hover:border-indigo-100 hover:-translate-y-1 transition-all text-left flex items-center gap-6 group"
                                >
                                    <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center text-3xl group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                                        {a.icon}
                                    </div>
                                    <div>
                                        <div className="font-black text-gray-900 text-sm uppercase tracking-tight">{a.label}</div>
                                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Management Loop</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {modal && <ActionModal {...modal} onClose={() => setModal(null)} onSubmit={(v) => doAction(modal.customEndpoint ? modal.customEndpoint(v) : modal.endpoint, modal.method, v)} loading={actionLoading} />}
            {toast && <div className={`fixed bottom-8 right-8 z-[100] px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-slide-in ${toast.type === 'success' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-red-600 border-red-500 text-white'}`}>
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                <span className="text-sm font-bold">{toast.msg}</span>
            </div>}
        </div>
    )
}
