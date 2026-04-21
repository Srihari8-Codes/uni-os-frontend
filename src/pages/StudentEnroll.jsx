import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../auth/AuthContext'

export default function StudentEnroll() {
    const { user } = useAuth()
    const [offerings, setOfferings] = useState([])
    const [fetching, setFetching] = useState(true)
    const [selectedId, setSelectedId] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })

    // Load available offerings on mount
    useEffect(() => {
        api.get('/api/student/available-offerings')
            .then(({ data }) => {
                setOfferings(data)
                if (data.length > 0) setSelectedId(String(data[0].id))
            })
            .catch((err) => console.error('Failed to load offerings', err))
            .finally(() => setFetching(false))
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage({ text: '', type: '' })

        try {
            // Get student identity from /auth/me
            const meRes = await api.get('/auth/me')
            const me = meRes.data
            const studentId = me.id ?? me.userId ?? me.studentId

            if (!studentId) throw new Error('Could not determine studentId from /auth/me')

            // POST /api/student/request-enrollment
            await api.post('/api/student/request-enrollment', { offeringId: selectedId })

            setMessage({ text: 'Enrollment requested successfully! Awaiting faculty approval.', type: 'success' })
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || err.message || 'Failed to enroll',
                type: 'error',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-gray-950">
            {/* Background glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mb-3">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-white">Enroll in Course</h1>
                        <p className="text-sm text-gray-400 mt-1">Join a new subject offering</p>
                    </div>

                    {fetching ? (
                        <div className="flex justify-center py-8">
                            <div className="w-8 h-8 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                        </div>
                    ) : offerings.length === 0 ? (
                        <div className="text-center py-6 text-gray-500 italic text-sm">
                            No offerings available right now. Check back later.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label htmlFor="offeringSelect" className="block text-sm font-medium text-gray-300 mb-1.5">
                                    Select Course Offering
                                </label>
                                <select
                                    id="offeringSelect"
                                    value={selectedId}
                                    onChange={(e) => setSelectedId(e.target.value)}
                                    required
                                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition appearance-none"
                                >
                                    {offerings.map((o) => (
                                        <option key={o.id} value={String(o.id)}>
                                            {o.subjectName} — Slot {o.slot} • {o.credits} cr • Cap {o.capacity}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Selected offering detail card */}
                            {selectedId && (() => {
                                const off = offerings.find((o) => String(o.id) === selectedId)
                                if (!off) return null
                                return (
                                    <div className="bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 space-y-1 text-xs text-gray-400">
                                        <div className="flex justify-between">
                                            <span>Slot</span>
                                            <span className="text-white font-medium">{off.slot}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Credits</span>
                                            <span className="text-white font-medium">{off.credits}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Capacity</span>
                                            <span className="text-white font-medium">{off.capacity}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Status</span>
                                            <span className={off.active ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                                                {off.active ? 'Active' : 'Pending'}
                                            </span>
                                        </div>
                                    </div>
                                )
                            })()}

                            {message.text && (
                                <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                    {message.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Request Enrollment…
                                    </>
                                ) : (
                                    'Request Enrollment'
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
