import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function CounselingActionModal({ candidate, batchId, initialPrograms = [], onClose, onSuccess }) {
    const [department, setDepartment] = useState('')
    const [programs, setPrograms] = useState(initialPrograms)
    const [fees, setFees] = useState('4500.00')
    const [notes, setNotes] = useState('')
    const [transcriptVerified, setTranscriptVerified] = useState(false)
    const [identityVerified, setIdentityVerified] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [credentials, setCredentials] = useState(null)
    const [loadingPrograms, setLoadingPrograms] = useState(false)
    const [photo, setPhoto] = useState(null)
    const [photoPreview, setPhotoPreview] = useState(null)
    const [parentName, setParentName] = useState('')
    const [parentEmail, setParentEmail] = useState('')
    const [parentPhone, setParentPhone] = useState('')

    useEffect(() => {
        // If initialPrograms is provided, use it. Otherwise, we can still fallback to fetching if needed,
        // but since the dashboard now provides it, we can keep it simple.
        if (initialPrograms && initialPrograms.length > 0) {
            setPrograms(initialPrograms)
        }
    }, [initialPrograms])

    const handlePhotoChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                setPhoto(reader.result)
                setPhotoPreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleReject = async () => {
        if (!window.confirm('Are you sure you want to REJECT this candidate? This will immediately trigger a waitlist top-up if a vacancy exists.')) return

        setSubmitting(true)
        try {
            await api.post(`/api/counseling/reject/${candidate.id}`)
            onSuccess()
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Error rejecting candidate.'
            alert(errorMsg)
            console.error(err)
        } finally {
            setSubmitting(false)
        }
    }

    const handleApprove = async () => {
        if (!department) return alert('Please select a finalized department.')
        if (!transcriptVerified || !identityVerified) return alert('Please complete required verifications.')

        setSubmitting(true)
        try {
            const res = await api.post(`/api/counseling/finalize/${candidate.id}`, {
                department,
                fees: parseFloat(fees),
                notes,
                profilePhoto: photo,
                parentName,
                parentEmail,
                parentPhone
            })
            if (res.data?.credentials) {
                setCredentials(res.data.credentials)
            } else {
                onSuccess()
            }
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Error finalizing enrollment.'
            alert(errorMsg)
            console.error(err)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

            {/* Slide-over Panel */}
            <div className="relative w-full max-w-md h-full bg-gray-50 shadow-2xl flex flex-col animate-slide-in-right transform transition-transform border-l border-gray-200">

                {/* Header */}
                <div className="bg-[#1a4cd2] px-6 py-5 flex items-center justify-between text-white shrink-0 shadow-sm relative z-10">
                    <div>
                        <h2 className="text-lg font-bold tracking-tight">Counseling Action</h2>
                        <p className="text-[11px] text-blue-200 font-medium">Finalizing Enrollment for Student</p>
                    </div>
                    <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-blue-100 hover:text-white">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-7 relative">

                    {credentials ? (
                        <div className="flex flex-col items-center justify-center p-8 text-center mt-10">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Enrollment Finalized!</h3>
                            <p className="text-sm text-gray-500 mb-6">The student's portal credentials have been generated.</p>

                            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-left w-full space-y-3 mb-8 shadow-sm">
                                <div>
                                    <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Portal Login Email</div>
                                    <div className="text-sm font-extrabold text-blue-900 font-mono">{credentials.email}</div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Temporary Password</div>
                                    <div className="text-sm font-extrabold text-blue-900 font-mono bg-white inline-block px-2 py-1 rounded border border-blue-200">{credentials.password}</div>
                                </div>
                                <div>
                                    <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Student ID Register No.</div>
                                    <div className="text-sm font-extrabold text-blue-900 font-mono">{credentials.studentId}</div>
                                </div>
                            </div>

                            <button onClick={onSuccess} className="w-full bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm py-3 rounded-lg transition shadow-md">
                                Done & Return
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Student Card & Photo Upload */}
                            <div className="flex flex-col gap-4">
                                <div className="bg-white border text-left border-gray-200 rounded-xl p-4 shadow-sm flex gap-4 items-center">
                                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-orange-100 border border-orange-200 flex items-center justify-center text-lg font-extrabold text-orange-600 shadow-sm shrink-0">
                                        {photoPreview ? (
                                            <img src={photoPreview} alt="Student" className="w-full h-full object-cover" />
                                        ) : (
                                            candidate.initials
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest mb-0.5">RANK #{candidate.rank}</div>
                                        <div className="text-base font-extrabold text-gray-900 leading-tight block">{candidate.fullName}</div>
                                        <div className="flex items-center gap-3 mt-1.5 text-xs font-semibold text-gray-500">
                                            <span className="flex items-center gap-1">ID: 2024-{candidate.id}</span>
                                            <span className="flex items-center gap-1">{candidate.score} Score</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-blue-50/50 border-2 border-dashed border-blue-200 rounded-xl p-4 text-center">
                                    <label className="cursor-pointer block">
                                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                                        <div className="flex flex-col items-center gap-1.5">
                                            <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-tight">
                                                {photo ? 'Change Student Photo' : 'Upload Student Photo'}
                                            </span>
                                            <p className="text-[10px] text-blue-400 font-medium px-4">Required for ID card and student portal profile</p>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Form Group 1 */}
                            <div>
                                <label className="block text-xs font-bold text-gray-900 mb-2">Finalized Department <span className="text-red-500">*</span></label>
                                <select
                                    value={department}
                                    onChange={e => setDepartment(e.target.value)}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-shadow shadow-sm disabled:bg-gray-50"
                                >
                                    <option value="">Select from batch-offered programs...</option>
                                    {programs.map((op, idx) => (
                                        <option key={idx} value={op.program.name}>
                                            {op.program.name}
                                        </option>
                                    ))}
                                </select>
                                <div className="text-[10px] font-bold text-orange-600 mt-2 flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    Note: Some departments are reaching capacity limits.
                                </div>
                            </div>

                            {/* Form Group 2 */}
                            <div>
                                <label className="block text-xs font-bold text-gray-900 mb-2">Finalized Enrollment Fees (₹) <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">₹</span>
                                    <input
                                        type="number"
                                        value={fees}
                                        onChange={e => setFees(e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg pl-8 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-shadow shadow-sm font-semibold text-gray-900"
                                    />
                                </div>
                                <div className="text-[10px] text-gray-400 mt-2 font-medium">Enter the final fee amount based on scholarships or category adjustments.</div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-900 mb-2">Counselor Notes</label>
                                <textarea
                                    rows="4"
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    placeholder="Add specific observation or discussion points from the session..."
                                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-shadow shadow-sm resize-none"
                                ></textarea>
                            </div>

                            {/* Form Group 3.5: Parent Contact */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-900 mb-2">Parent's Full Name <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                        </span>
                                        <input
                                            type="text"
                                            value={parentName}
                                            onChange={e => setParentName(e.target.value)}
                                            placeholder="e.g. John Doe"
                                            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-shadow shadow-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-900 mb-2">Parent's Email Address <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 01-2 2v10a2 2 0 012 2z" /></svg>
                                        </span>
                                        <input
                                            type="email"
                                            value={parentEmail}
                                            onChange={e => setParentEmail(e.target.value)}
                                            placeholder="e.g. parent@example.com"
                                            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-shadow shadow-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-900 mb-2">Parent's Phone (for AI Calls) <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                        </span>
                                        <input
                                            type="tel"
                                            value={parentPhone}
                                            onChange={e => setParentPhone(e.target.value)}
                                            placeholder="e.g. +1234567890"
                                            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-shadow shadow-sm"
                                        />
                                    </div>
                                    <div className="text-[10px] text-blue-500 mt-2 font-medium italic">Used for automated daily attendance alerts and real-time AI voice calls.</div>
                                </div>
                            </div>

                            {/* Form Group 4 */}
                            <div>
                                <label className="block text-xs font-bold text-gray-900 mb-3">Required Verifications</label>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors shadow-sm">
                                        <input type="checkbox" checked={transcriptVerified} onChange={e => setTranscriptVerified(e.target.checked)} className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                                        <span className="text-xs font-bold text-gray-700">Official Transcript Verified</span>
                                    </label>
                                    <label className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors shadow-sm">
                                        <input type="checkbox" checked={identityVerified} onChange={e => setIdentityVerified(e.target.checked)} className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                                        <span className="text-xs font-bold text-gray-700">Identity Documents Authenticated</span>
                                    </label>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                {!credentials && (
                    <div className="border-t border-gray-200 bg-white p-5 flex flex-col gap-3 shrink-0">
                        <div className="flex gap-3">
                            <button onClick={handleReject} disabled={submitting} className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm py-3 rounded-lg transition border border-red-200 flex items-center justify-center gap-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                Reject Candidate
                            </button>
                            <button onClick={handleApprove} disabled={submitting} className="flex-1 bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm py-3 rounded-lg transition shadow-md flex items-center justify-center gap-2">
                                {submitting ? 'Submitting...' : <>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Approve & Finalize
                                </>}
                            </button>
                        </div>
                        <button onClick={onClose} disabled={submitting} className="w-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 font-bold text-xs py-2 rounded-lg transition">
                            Cancel & Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
