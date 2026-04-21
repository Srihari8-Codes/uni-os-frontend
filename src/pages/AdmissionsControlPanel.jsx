import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../api/axios'

// --- Icons ---
const CopyIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
const CheckIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
const AlertIcon = () => <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
const InfoIcon = () => <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>

export default function AdmissionsControlPanel() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [batch, setBatch] = useState(null)
    const [loading, setLoading] = useState(true)
    const [deadline, setDeadline] = useState('')
    const [isOpening, setIsOpening] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [copied, setCopied] = useState(false)

    const fetchBatchData = () => {
        setLoading(true)
        api.get(`/batches/${id}`).then(res => {
            setBatch(res.data)
            if (res.data.applicationDeadline) {
                setDeadline(res.data.applicationDeadline)
            }
        }).catch(err => {
            console.error("Failed to fetch batch:", err)
        }).finally(() => setLoading(false))
    }

    useEffect(() => {
        fetchBatchData()
    }, [id, navigate])

    if (loading) return <div className="p-8 text-center text-gray-500">Loading control panel...</div>
    if (!batch) return <div className="p-8 text-center text-red-500">Batch not found.</div>

    const code = (batch.batchCode && batch.batchCode !== 'undefined') ? batch.batchCode : (batch.id || id)
    const publicUrl = `${window.location.origin}/apply/${code}`

    const handleCopy = () => {
        navigator.clipboard.writeText(publicUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleOpenAdmissions = async () => {
        if (!deadline) {
            alert('Please select an application deadline before opening admissions.')
            return
        }
        setIsOpening(true)
        try {
            await api.post(`/batches/${id}/open-admissions`, { deadline })
            setBatch(prev => ({ ...prev, status: 'ADMISSIONS_OPEN', applicationDeadline: deadline }))
        } catch (err) {
            alert(err.response?.data || 'Failed to open admissions')
        } finally {
            setIsOpening(false)
        }
    }

    const handleDeleteBatch = async () => {
        if (!window.confirm('Are you sure you want to permanently delete this batch and all its applications? This action cannot be undone.')) {
            return
        }
        setIsDeleting(true)
        try {
            await api.delete(`/batches/${id}`)
            navigate('/admin/dashboard')
        } catch (err) {
            alert(err.response?.data || 'Failed to delete batch')
            setIsDeleting(false)
        }
    }

    // Parse JSON fields safely for summary
    const parseList = (jsonStr) => {
        if (Array.isArray(jsonStr)) return jsonStr
        try { return JSON.parse(jsonStr || '[]') } catch { return [] }
    }
    const programCount = batch.offeredPrograms?.length || 0
    const documentReqs = parseList(batch.documentRequirements).length

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-6 font-sans">

            {/* Header / Nav */}
            <div className="w-full max-w-5xl mb-6">
                <button onClick={() => navigate('/admin/dashboard')} className="text-gray-500 hover:text-gray-800 flex items-center gap-1 text-sm font-medium mb-4">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Back to Dashboard
                </button>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <span className="hover:underline cursor-pointer">Academic Batches</span>
                    <span>›</span>
                    <span className="font-semibold text-blue-600">Control Panel</span>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="w-full max-w-5xl bg-white border border-blue-200 shadow-sm rounded-xl p-8 relative overflow-hidden">
                {/* Border accent */}
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>

                {/* Batch Header */}
                <div className="flex justify-between items-start mb-8 pb-6 border-b border-gray-100">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{batch.name}</h1>
                            <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold tracking-wider uppercase border border-gray-200">
                                {batch.status === 'CREATED' ? 'CONFIGURED' : batch.status}
                            </span>
                        </div>
                        <p className="text-gray-500 text-sm">
                            {batch.programName || 'Degree Program'} • Regular {batch.duration}-Year Program
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            className="px-4 py-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-100 transition flex items-center gap-2"
                            onClick={fetchBatchData}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                            Refresh
                        </button>
                        <button
                            className="px-4 py-2 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-100 transition flex items-center gap-2"
                            onClick={handleDeleteBatch}
                            disabled={isDeleting}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            {isDeleting ? 'Deleting...' : 'Delete Batch'}
                        </button>
                        <button
                            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition flex items-center gap-2"
                            onClick={() => navigate(`/admin/batch/${id}/edit`)}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            Edit Config
                        </button>
                        <button 
                            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition flex items-center gap-2"
                            onClick={() => window.open(publicUrl, '_blank')}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            Preview Form
                        </button>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Column: Settings */}
                    <div className="flex-1 space-y-8">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded flex items-center justify-center">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </div>
                            Admission Portal Settings
                        </h2>

                        {/* URL Field */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Public Application URL</label>
                            <div className="flex gap-2">
                                <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-mono text-sm text-gray-600 truncate">
                                    {publicUrl}
                                </div>
                                <button onClick={handleCopy} className={`px-4 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 rounded-lg flex items-center justify-center transition-colors ${copied ? 'bg-green-50 text-green-600 border-green-200' : ''}`}>
                                    {copied ? <CheckIcon /> : <CopyIcon />}
                                </button>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">This URL will become active only after the admissions are officially opened.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6 border-b border-gray-100 pb-8">
                            {/* Portal State */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Portal Access State</label>
                                <div className={`border rounded-lg p-3 flex items-center gap-3 ${batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                                    <div className={`w-10 h-6 rounded-full relative transition-colors ${batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'bg-green-500' : 'bg-gray-300'}`}>
                                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'left-5' : 'left-1'}`}></div>
                                    </div>
                                    <div>
                                        <div className={`text-sm font-bold tracking-wider ${batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'text-green-700' : 'text-gray-400'}`}>
                                            {batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'OPEN' : 'CLOSED'}
                                        </div>
                                        <div className={`text-[10px] uppercase tracking-wide ${batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'text-green-600' : 'text-gray-400'}`}>
                                            {batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? 'Public Access Enabled' : 'Public Access Disabled'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Application Deadline */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Application Deadline <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    value={deadline}
                                    onChange={(e) => setDeadline(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>

                        {/* Warning Box */}
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-3">
                            <AlertIcon className="text-amber-500 mt-0.5" />
                            <div>
                                <h4 className="font-bold text-amber-900 text-sm">Pre-Activation Warning</h4>
                                <p className="text-amber-800 text-sm mt-1 leading-relaxed">
                                    Opening admissions will allow students to apply to this batch. Ensure all scholarship and fee configurations are verified before proceeding. This action will be logged.
                                </p>
                            </div>
                        </div>

                        {/* Main CTA */}
                        {batch.status === 'ADMISSIONS_OPEN' || batch.status === 'ACTIVE' ? (
                            <button
                                disabled
                                className="w-full bg-green-500 text-white font-bold text-sm tracking-wide py-4 rounded-xl shadow-lg shadow-green-500/20 flex items-center justify-center gap-2 uppercase opacity-100 cursor-default"
                            >
                                <CheckIcon />
                                Admissions Are Open
                            </button>
                        ) : (
                            <button
                                onClick={handleOpenAdmissions}
                                disabled={isOpening || !deadline}
                                className="w-full bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm tracking-wide py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5 -rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                                {isOpening ? 'Opening...' : 'Open Admissions'}
                            </button>
                        )}
                    </div>

                    {/* Right Column: Checklist & Summary */}
                    <div className="w-full lg:w-80 space-y-6">

                        {/* Checklist */}
                        <div className="border border-blue-100 bg-white rounded-xl p-6 shadow-sm">
                            <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">Activation Checklist</h3>
                            <div className="space-y-5">
                                <div className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5"><CheckIcon /></div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-900">Fee Structure Verified</div>
                                        <div className="text-[11px] text-gray-500">Tuition, Reg & Sem Fees defined</div>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5"><CheckIcon /></div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-900">Seat Matrix Defined</div>
                                        <div className="text-[11px] text-gray-500">Total {batch.seatCapacity || 0} intakes</div>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5"><CheckIcon /></div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-900">Form Fields Locked</div>
                                        <div className="text-[11px] text-gray-500">{documentReqs} Required docs collected</div>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex flex-shrink-0 mt-0.5"></div>
                                    <div>
                                        <div className="text-sm font-bold text-gray-400">Payment Gateway Live</div>
                                        <div className="text-[11px] text-gray-400">Requires portal activation</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Summary Block */}
                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
                                <div className="bg-blue-200 text-blue-700 rounded-full p-1"><InfoIcon /></div>
                                Summary
                            </h3>
                            <div className="space-y-3 mb-5">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Academic Year</span>
                                    <span className="font-bold text-gray-900">
                                        {batch.startYear ? `${batch.startYear} - ${parseInt(batch.startYear) + parseInt(batch.duration || 4)}` : 'Not Set'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Departments</span>
                                    <span className="font-bold text-gray-900">{programCount} Programs</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Intake Capacity</span>
                                    <span className="font-bold text-gray-900">{batch.seatCapacity || batch.intakeCapacity || 0} Seats</span>
                                </div>
                            </div>
                            <div className="w-full h-32 bg-gray-200 rounded-lg overflow-hidden relative">
                                <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80" alt="University Campus" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-8 flex gap-6 text-[11px] text-gray-400 font-semibold tracking-wider uppercase mb-2">
                <a href="#" className="hover:text-gray-600 transition">Documentation</a>
                <a href="#" className="hover:text-gray-600 transition">System Status</a>
                <a href="#" className="hover:text-gray-600 transition">Contact Support</a>
            </div>
            <div className="text-[10px] text-gray-400">UniGate System v2.4.0-build.82 • Enterprise Edition</div>

        </div>
    )
}
