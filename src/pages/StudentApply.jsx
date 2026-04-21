import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function StudentApply() {
    const [batches, setBatches] = useState([])
    const [form, setForm] = useState({
        fullName: '',
        email: '',
        academicScore: '',
        documentsVerified: false,
        batchId: '',
    })
    const [status, setStatus] = useState('idle') // 'idle' | 'loading' | 'success' | 'error'
    const [errorMsg, setErrorMsg] = useState('')

    // Load active batches on mount (public endpoint — no token needed)
    useEffect(() => {
        api.get('/batches/active')
            .then(({ data }) => {
                setBatches(data)
                if (data.length > 0) {
                    setForm((prev) => ({ ...prev, batchId: String(data[0].id) }))
                }
            })
            .catch((err) => console.error('Failed to load batches', err))
    }, [])

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setStatus('loading')
        setErrorMsg('')

        try {
            await api.post('/applications', {
                fullName: form.fullName,
                email: form.email,
                academicScore: Number(form.academicScore),
                documentsVerified: form.documentsVerified,
                batch: { id: Number(form.batchId) },
            })
            setStatus('success')
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                'Submission failed. Please try again.'
            setErrorMsg(msg)
            setStatus('error')
        }
    }

    /* ── Success Screen ─────────────────────────────────────────────── */
    if (status === 'success') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4 bg-gray-950">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl" />
                    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
                </div>

                <div className="relative text-center max-w-md">
                    <div className="mx-auto w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center mb-6">
                        <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Application Submitted</h2>
                    <p className="text-gray-400 leading-relaxed">
                        Application submitted.{' '}
                        <span className="text-emerald-400 font-medium">Processing automatically.</span>
                    </p>
                    <p className="text-gray-600 text-sm mt-4">You'll receive a confirmation at {form.email}</p>
                </div>
            </div>
        )
    }

    /* ── Form ───────────────────────────────────────────────────────── */
    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-gray-950">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-lg">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">
                    <div className="flex items-center gap-3 mb-7">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white">Student Application</h1>
                            <p className="text-sm text-gray-400">University OS Admissions</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Full Name */}
                        <div>
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-300 mb-1.5">
                                Full Name
                            </label>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                required
                                value={form.fullName}
                                onChange={handleChange}
                                placeholder="Jane Doe"
                                className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="applyEmail" className="block text-sm font-medium text-gray-300 mb-1.5">
                                Email Address
                            </label>
                            <input
                                id="applyEmail"
                                name="email"
                                type="email"
                                required
                                value={form.email}
                                onChange={handleChange}
                                placeholder="jane@example.com"
                                className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                            />
                        </div>

                        {/* Academic Score + Batch — two columns */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="academicScore" className="block text-sm font-medium text-gray-300 mb-1.5">
                                    Academic Score
                                </label>
                                <input
                                    id="academicScore"
                                    name="academicScore"
                                    type="number"
                                    required
                                    min={0}
                                    max={100}
                                    value={form.academicScore}
                                    onChange={handleChange}
                                    placeholder="85"
                                    className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="batchId" className="block text-sm font-medium text-gray-300 mb-1.5">
                                    Batch
                                </label>
                                <select
                                    id="batchId"
                                    name="batchId"
                                    value={form.batchId}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition appearance-none"
                                >
                                    {batches.length === 0 && (
                                        <option value="" disabled>Loading batches…</option>
                                    )}
                                    {batches.map((b) => (
                                        <option key={b.id} value={String(b.id)}>
                                            {b.name || `Batch ${b.id}`}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Documents Verified */}
                        <label className="flex items-center gap-3 cursor-pointer group">
                            <div className="relative">
                                <input
                                    id="documentsVerified"
                                    name="documentsVerified"
                                    type="checkbox"
                                    checked={form.documentsVerified}
                                    onChange={handleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-5 h-5 rounded border border-gray-600 bg-gray-800 peer-checked:bg-indigo-600 peer-checked:border-indigo-600 transition-colors flex items-center justify-center">
                                    {form.documentsVerified && (
                                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                                Documents have been verified
                            </span>
                        </label>

                        {/* Error */}
                        {status === 'error' && (
                            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-3 py-2.5">
                                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {errorMsg}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={status === 'loading' || batches.length === 0}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-2 mt-1"
                        >
                            {status === 'loading' ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Submitting…
                                </>
                            ) : (
                                'Submit Application'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
