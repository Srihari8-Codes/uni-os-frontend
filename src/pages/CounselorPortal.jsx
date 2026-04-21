import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'

export default function CounselorPortal() {
    const { logout, user } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [batches, setBatches] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeBatchId, setActiveBatchId] = useState(null)

    useEffect(() => {
        const fetchBatches = async () => {
            try {
                // Fetch ALL batches (not just active) — counseling happens AFTER admissions close
                const res = await api.get('/api/counseling/batches')
                const fetchedBatches = Array.isArray(res.data) ? res.data : [res.data]
                // Sort by id descending so latest batch is first
                fetchedBatches.sort((a, b) => b.id - a.id)
                setBatches(fetchedBatches)

                if (fetchedBatches.length > 0) {
                    // Extract ID from URL if present: /counselor/dashboard/11
                    const pathParts = location.pathname.split('/')
                    const idFromUrl = pathParts.length > 3 ? parseInt(pathParts[pathParts.length - 1]) : null
                    
                    if (idFromUrl && fetchedBatches.find(b => b.id === idFromUrl)) {
                        setActiveBatchId(idFromUrl)
                    } else {
                        const latestId = fetchedBatches[0].id
                        setActiveBatchId(latestId)
                        if (location.pathname === '/counselor' || location.pathname === '/counselor/') {
                            navigate(`/counselor/dashboard/${latestId}`, { replace: true })
                        }
                    }
                }
            } catch (err) {
                console.error("Error fetching batches for counselor", err)
            } finally {
                setLoading(false)
            }
        }
        fetchBatches()
    }, [navigate, location.pathname])

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    if (loading) return <div className="p-8 text-center text-gray-500">Initializing Portal...</div>

    return (
        <div className="flex flex-col min-h-screen bg-[#f5f7fb] font-sans">

            {/* ── TOP NAVIGATION ───────────────────────────────────────── */}
            <header className="bg-[#1a3c8f] text-white shadow-md relative z-10 shrink-0">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

                    {/* Left - Branding */}
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                            </svg>
                        </div>
                        <div>
                            <span className="font-bold text-base tracking-wide leading-none block">UniAdmin</span>
                            <span className="text-[10px] text-blue-200 uppercase tracking-widest font-semibold">Counselor Portal</span>
                        </div>
                    </div>

                    {/* Center - Batch Selector (Optional) */}
                    <div className="hidden md:flex items-center gap-2 bg-blue-900/50 border border-blue-800 rounded-xl px-4 py-1.5 shadow-inner">
                        <span className="text-xs font-semibold text-blue-200">Active Batch:</span>
                        <select
                            value={activeBatchId || ''}
                            onChange={e => {
                                setActiveBatchId(e.target.value)
                                navigate(`/counselor/dashboard/${e.target.value}`)
                            }}
                            className="bg-transparent text-white text-sm font-bold focus:outline-none appearance-none pr-4 cursor-pointer"
                        >
                            {batches.map(b => (
                                <option key={b.id} value={b.id} className="text-gray-900">{b.name || `Batch ${b.id}`}</option>
                            ))}
                            {batches.length === 0 && <option value="">No Active Batches</option>}
                        </select>
                        <svg className="w-4 h-4 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>

                    {/* Right - Profile & Logout */}
                    <div className="flex items-center gap-4">
                        <div className="hidden sm:block text-right">
                            <div className="text-xs font-semibold leading-tight">{user?.email?.split('@')[0] ?? 'Counselor'}</div>
                            <div className="text-[10px] text-blue-200 font-medium">Admissions Office</div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-bold text-sm">
                            C
                        </div>
                        <button onClick={handleLogout} className="ml-2 p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition" title="Logout">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        </button>
                    </div>

                </div>
            </header>

            {/* ── WORKSPACE ────────────────────────────────────────────── */}
            <main className="flex-1 w-full max-w-7xl mx-auto overflow-hidden shadow-2xl rounded-t-[2.5rem] mt-6 bg-white flex flex-col relative">
                <div className="flex-1 overflow-y-auto w-full relative">
                    {!activeBatchId ? (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8">
                            <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            <h2 className="text-xl font-bold text-gray-700">No Admissions Batch Active</h2>
                            <p className="text-sm text-gray-500 mt-2 max-w-sm">There are currently no active batches open for admissions counseling. Please wait for the system administrator to open a new batch.</p>
                        </div>
                    ) : (
                        <Outlet />
                    )}
                </div>
            </main>
        </div>
    )
}
