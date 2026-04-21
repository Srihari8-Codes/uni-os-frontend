import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function PublicAdmissionsPage() {
    const { batchCode } = useParams()
    const navigate = useNavigate()
    const [batch, setBatch] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // Auth modal state
    const [showAuthModal, setShowAuthModal] = useState(false)
    const [authMode, setAuthMode] = useState('signup') // 'signup' or 'login'
    const [authEmail, setAuthEmail] = useState('')
    const [authPassword, setAuthPassword] = useState('')
    const [authError, setAuthError] = useState(null)
    const [authLoading, setAuthLoading] = useState(false)
    const [applyMode, setApplyMode] = useState('chat') // 'chat' or 'form'

    // Check if already logged in as applicant
    const [applicantUser, setApplicantUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('applicantUser')) } catch { return null }
    })

    useEffect(() => {
        api.get(`/batches/public/${batchCode}`)
            .then(res => setBatch(res.data))
            .catch(err => setError(err.response?.data || 'Failed to load admission details.'))
            .finally(() => setLoading(false))
    }, [batchCode])

    // After auth success, start the application
    const startApplication = async (token, user) => {
        try {
            if (applyMode === 'chat') {
                const payload = {
                    fullName: 'Applicant',
                    email: `draft-${Date.now()}@temp.com`,
                    academicScore: 0.0,
                    schoolMarks: 0.0,
                    documentsVerified: false,
                    status: 'SUBMITTED',
                    batch: { id: batch.id },
                    applicationData: JSON.stringify({})
                }
                // Use the token directly for this request
                const res = await api.post('/applications', payload, {
                    headers: { Authorization: `Bearer ${token}` }
                })

                // Link the application to the applicant user
                try {
                    await api.post(`/applications/${res.data.id}/link-applicant`, { userId: user.id }, {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                } catch (e) {
                    // If endpoint doesn't exist yet, that's fine — the app still works
                    console.warn('Could not link applicant user to application:', e)
                }

                navigate(`/apply/${batchCode}/chat/${res.data.id}`)
            } else {
                navigate(`/apply/${batchCode}/form`)
            }
        } catch (err) {
            console.error(err)
            alert('Failed to start application.')
        }
    }

    const handleAuth = async (e) => {
        e.preventDefault()
        setAuthLoading(true)
        setAuthError(null)

        try {
            let res
            if (authMode === 'signup') {
                res = await api.post('/auth/signup-applicant', {
                    email: authEmail,
                    password: authPassword,
                    universityId: batch.universityId || 1
                })
            } else {
                res = await api.post('/auth/login', {
                    email: authEmail,
                    password: authPassword
                })
            }

            const { token, user } = res.data
            localStorage.setItem('token', token)
            localStorage.setItem('applicantUser', JSON.stringify(user))
            setApplicantUser(user)
            setShowAuthModal(false)

            // Start the application
            await startApplication(token, user)
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data || err.message || 'Authentication failed'
            setAuthError(typeof msg === 'string' ? msg : JSON.stringify(msg))
        } finally {
            setAuthLoading(false)
        }
    }

    const handleApplyClick = (mode) => {
        setApplyMode(mode)
        if (applicantUser) {
            // Already logged in, start the application right away
            const token = localStorage.getItem('token')
            startApplication(token, applicantUser)
        } else {
            setShowAuthModal(true)
        }
    }

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-blue-600 font-semibold">Loading Admissions Portal...</div>
    if (error) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Admissions Not Available</h2>
            <p className="text-gray-600">{error}</p>
            <Link to="/" className="mt-8 text-blue-600 hover:underline font-semibold">Return to Homepage</Link>
        </div>
    )

    // Calculate days remaining
    const today = new Date()
    const deadlineStr = batch.applicationDeadline || '2022-06-30'
    const deadlineDate = new Date(deadlineStr)
    const diffTime = deadlineDate - today
    const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))

    return (
        <div className="min-h-screen bg-gray-50 font-sans flex flex-col">

            {/* Minimal Header */}
            <header className="bg-white px-8 py-5 flex items-center justify-between border-b border-gray-100 shadow-sm sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded flex flex-shrink-0 items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /></svg>
                    </div>
                    <span className="font-bold text-gray-900 text-lg tracking-tight text-blue-900 border-l pl-3 ml-1 border-gray-200">EduGlobal <span className="font-light">University</span></span>
                </div>
                <div className="hidden md:flex items-center gap-8 text-xs font-bold text-gray-600 uppercase tracking-widest">
                    <a href="#" className="hover:text-blue-600 transition">Programs</a>
                    <a href="#" className="hover:text-blue-600 transition">Campus Life</a>
                    <a href="#" className="hover:text-blue-600 transition">Help Center</a>
                    {applicantUser ? (
                        <div className="flex items-center gap-3">
                            <button onClick={() => navigate(`/applicant/${batchCode}/dashboard`)} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-full transition normal-case text-sm font-semibold tracking-normal flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                My Applications
                            </button>
                            <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('applicantUser'); setApplicantUser(null) }} className="text-gray-400 hover:text-red-500 transition normal-case text-xs tracking-normal">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button onClick={() => { setAuthMode('login'); setShowAuthModal(true) }} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full shadow-lg shadow-blue-500/30 transition-transform hover:-translate-y-0.5 normal-case text-sm tracking-normal">
                            Applicant Login
                        </button>
                    )}
                </div>
            </header>

            {/* Minimal & Advanced Hero Section */}
            <div className="bg-white flex flex-col items-center text-center pt-32 pb-24 px-6 relative overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-50/50 rounded-full blur-3xl opacity-70 -z-10 pointer-events-none"></div>

                <div className="inline-flex items-center gap-2.5 bg-white border border-gray-200 text-gray-800 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase mb-8 shadow-sm transition-transform hover:scale-105 cursor-default">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                    {batch.startYear}-{batch.startYear + batch.duration} Admissions Open
                </div>

                <div className="mb-4">
                    <h2 className="text-blue-600 font-extrabold tracking-widest uppercase text-sm md:text-base flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /></svg>
                        EduGlobal University
                    </h2>
                </div>

                <h1 className="text-6xl md:text-8xl font-black text-gray-900 tracking-tighter leading-[1.1] mb-8 relative max-w-4xl">
                    Begin Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Journey.</span>
                </h1>

                <p className="max-w-2xl text-gray-500 text-xl mb-12 leading-relaxed font-light">
                    Join the {batch.name || 'Batch'} and shape your future with our world-class {batch.programName || 'Undergraduate'} program. Step into a community of continuous innovation.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/80 backdrop-blur-xl border border-gray-100 p-2 pl-6 rounded-full shadow-2xl shadow-blue-900/5">
                    <div className="flex items-center gap-3 text-sm text-gray-700 font-medium pr-5 border-r border-gray-100">
                        <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider leading-none mb-1">Deadline</span>
                            <span className="text-gray-900 font-bold leading-none">{deadlineDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-700 font-medium pr-5">
                       <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                        </div>
                        <div className="flex flex-col text-left">
                            <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider leading-none mb-1">Time Left</span>
                            <span className="text-gray-900 font-bold leading-none">{daysRemaining} Days</span>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 pl-2 mt-2 sm:mt-0">
                        <button onClick={() => handleApplyClick('form')} className="bg-gray-900 hover:bg-gray-800 text-white font-semibold px-8 py-3.5 rounded-full transition-all hover:scale-105 shadow-lg whitespace-nowrap text-sm">
                            Standard Form
                        </button>
                        <button onClick={() => handleApplyClick('chat')} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3.5 rounded-full transition-all hover:scale-105 shadow-lg shadow-blue-600/30 whitespace-nowrap flex items-center justify-center gap-2 text-sm border-none">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                            Apply via AI Chat
                        </button>
                    </div>
                </div>
            </div>

            {/* Application Flow */}
            <div className="max-w-4xl mx-auto w-full px-6 py-16">
                <div className="flex items-center justify-between relative">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -z-10 -mt-0.5"></div>
                    {[
                        { step: 1, label: 'Apply', sub: 'Submit Form' },
                        { step: 2, label: 'Review', sub: 'Verification' },
                        { step: 3, label: 'Interview', sub: 'Expert Talk' },
                        { step: 4, label: 'Admission', sub: 'Welcome Aboard' }
                    ].map((s, idx) => (
                        <div key={idx} className="flex flex-col items-center bg-gray-50 px-2 group">
                            <div className="w-10 h-10 rounded-full bg-white border-4 border-gray-100 text-blue-600 font-extrabold flex items-center justify-center text-sm shadow-sm z-10 mx-auto transition-colors group-hover:border-blue-100 group-hover:bg-blue-50">
                                {s.step}
                            </div>
                            <div className="mt-3 text-center">
                                <div className="text-xs font-bold text-gray-900 uppercase tracking-wide">{s.label}</div>
                                <div className="text-[10px] text-gray-400 mt-0.5">{s.sub}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Info Cards */}
            <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 w-full mb-16">
                {/* Eligibility Summary */}
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-colors">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-50">
                        <div className="w-8 h-8 rounded bg-blue-50 text-blue-600 flex items-center justify-center"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                        <h2 className="text-xl font-extrabold text-gray-900">Eligibility Summary</h2>
                    </div>
                    <div className="space-y-6">
                        {[
                            { title: 'Academic Grades', desc: `Minimum ${batch.minAcademicCutoff || 75}% aggregate in High School (12+2) or equivalent.` },
                            { title: 'Entrance Exams', desc: `Valid score in JEE Mains, SAT, or the ${batch.entranceExam || 'University Entrance Test'}.` },
                            { title: 'Age Limit', desc: `Candidate must be between 17 and 21 years of age as of July 1st, ${batch.startYear}.` },
                        ].map(item => (
                            <div key={item.title} className="flex gap-4">
                                <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg></div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 mb-0.5">{item.title}</h4>
                                    <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Document Requirements */}
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-colors flex flex-col">
                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-50">
                        <div className="w-8 h-8 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg></div>
                        <h2 className="text-xl font-extrabold text-gray-900">Required Documents</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 flex-1 content-start">
                        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex items-start gap-3 hover:bg-white hover:border-indigo-100 transition-colors shadow-sm">
                            <svg className="w-5 h-5 text-indigo-300 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            <div>
                                <div className="text-xs font-bold text-gray-900">12th Board Exam Result</div>
                                <div className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Required (OCR Verified)</div>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 bg-blue-50/50 p-4 border border-blue-100 rounded-xl flex items-start gap-3">
                        <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <p className="text-xs text-blue-800 leading-relaxed font-medium">Please ensure all documents are scanned in high-resolution (min 300 DPI) and uploaded in PDF or JPG format. Maximum file size is 5MB per document.</p>
                    </div>
                </div>
            </div>

            {/* Bottom CTA Banner */}
            <div className="bg-[#124cd2] text-white py-24 relative overflow-hidden flex flex-col items-center justify-center text-center px-6 mt-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-700 to-indigo-900 opacity-90 -z-10"></div>
                <div className="absolute -left-40 -bottom-40 w-[400px] h-[400px] rounded-full bg-white/5 blur-3xl -z-10"></div>
                <div className="absolute -right-20 -top-20 w-[300px] h-[300px] rounded-full bg-white/5 blur-3xl -z-10"></div>

                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Ready to start your journey?</h2>
                <p className="text-blue-100 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
                    Submit your application today and secure your chance to join the prestigious {batch.batchCode.split('-')[0]} Batch of {batch.startYear}.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button onClick={() => handleApplyClick('form')} className="bg-white text-blue-700 hover:bg-gray-50 px-10 py-4 rounded-full font-bold shadow-xl shadow-black/10 transition-transform hover:-translate-y-1 z-10">Apply Now</button>
                    <button className="bg-white/10 hover:bg-white/20 border border-white/30 text-white px-10 py-4 rounded-full font-bold backdrop-blur-sm transition-all z-10">Download Brochure</button>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-50 py-12 px-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-start gap-8 z-10 relative">
                <div className="max-w-xs">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-blue-600 rounded flex flex-shrink-0 items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /></svg>
                        </div>
                        <span className="font-bold text-gray-900 text-lg tracking-tight text-blue-900 border-l pl-3 ml-1 border-gray-200">EduGlobal</span>
                    </div>
                    <p className="text-sm text-gray-500 leading-relaxed mb-6">
                        Committed to excellence in education and research.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-12 w-full md:w-auto text-sm">
                    <div>
                        <h4 className="font-bold text-gray-900 mb-5">Contact Us</h4>
                        <ul className="space-y-4 text-gray-500">
                            <li>admissions@eduglobal.edu</li>
                            <li>+1 (555) 234-5678</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 mb-5">Quick Links</h4>
                        <ul className="space-y-4 text-gray-500 font-medium">
                            <li><a href="#" className="hover:text-blue-600">Scholarships</a></li>
                            <li><a href="#" className="hover:text-blue-600">Financial Aid</a></li>
                            <li><a href="#" className="hover:text-blue-600">Virtual Tour</a></li>
                        </ul>
                    </div>
                </div>
            </footer>

            <div className="bg-white py-4 px-8 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center text-[10px] text-gray-400 uppercase tracking-widest font-semibold z-10 relative">
                <div>&copy; {today.getFullYear()} EduGlobal University. All rights reserved.</div>
                <div className="flex gap-6 mt-2 sm:mt-0">
                    <a href="#" className="hover:text-gray-600">Privacy Policy</a>
                    <a href="#" className="hover:text-gray-600">Terms of Service</a>
                </div>
            </div>

            {/* ========== AUTH MODAL ========== */}
            {showAuthModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAuthModal(false)}></div>
                    <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-10 mx-4 animate-[fadeIn_0.2s_ease]">
                        {/* Close button */}
                        <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </div>
                            <div>
                                <h2 className="text-2xl font-extrabold text-gray-900">{authMode === 'signup' ? 'Create Account' : 'Welcome Back'}</h2>
                                <p className="text-sm text-gray-500">{authMode === 'signup' ? 'Sign up as an applicant to start.' : 'Log in to your applicant account.'}</p>
                            </div>
                        </div>

                        {authError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm mb-4 font-medium">{authError}</div>
                        )}

                        <form onSubmit={handleAuth} className="flex flex-col gap-5">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Email Address</label>
                                <input
                                    required type="email"
                                    value={authEmail}
                                    onChange={e => setAuthEmail(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-3.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 focus:outline-none transition-all text-gray-900"
                                    placeholder="you@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Password</label>
                                <input
                                    required type="password"
                                    value={authPassword}
                                    onChange={e => setAuthPassword(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-3.5 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 focus:outline-none transition-all text-gray-900"
                                    placeholder="••••••••"
                                    minLength={4}
                                />
                            </div>
                            <button disabled={authLoading} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 mt-2">
                                {authLoading ? 'Please wait...' : authMode === 'signup' ? 'Create Account & Apply' : 'Log In & Apply'}
                            </button>
                        </form>

                        <div className="text-center mt-6">
                            {authMode === 'signup' ? (
                                <p className="text-sm text-gray-500">Already have an account? <button onClick={() => { setAuthMode('login'); setAuthError(null) }} className="text-blue-600 font-bold hover:underline">Log in</button></p>
                            ) : (
                                <p className="text-sm text-gray-500">Don't have an account? <button onClick={() => { setAuthMode('signup'); setAuthError(null) }} className="text-blue-600 font-bold hover:underline">Sign up</button></p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
