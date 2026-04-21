import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'

export default function ApplicantDashboard() {
    const navigate = useNavigate()
    const { batchCode } = useParams()
    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/api/applicant/applications')
            .then(res => setApplications(res.data))
            .catch(err => {
                console.error(err)
                if (err.response?.status === 403 || err.response?.status === 401) {
                    navigate('/login')
                }
            })
            .finally(() => setLoading(false))
    }, [])

    const getStatusBadge = (status) => {
        const map = {
            'SUBMITTED': { bg: 'bg-yellow-50 border-yellow-200 text-yellow-700', label: 'Submitted' },
            'ELIGIBLE': { bg: 'bg-green-50 border-green-200 text-green-700', label: 'Eligible' },
            'INELIGIBLE': { bg: 'bg-red-50 border-red-200 text-red-700', label: 'Ineligible' },
            'SELECTED': { bg: 'bg-blue-50 border-blue-200 text-blue-700', label: 'Selected' },
            'WAITLISTED': { bg: 'bg-orange-50 border-orange-200 text-orange-700', label: 'Waitlisted' },
            'COMPLETED': { bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', label: 'Completed' },
        }
        const s = map[status] || { bg: 'bg-gray-50 border-gray-200 text-gray-700', label: status }
        return <span className={`px-3 py-1 rounded-full text-xs font-bold border ${s.bg}`}>{s.label}</span>
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('applicantUser')
        if (batchCode) {
            navigate(`/apply/${batchCode}`)
        } else if (applications.length > 0 && applications[0].batchCode) {
            navigate(`/apply/${applications[0].batchCode}`)
        } else {
            navigate('/')
        }
    }

    const handleNewApplication = () => {
        if (batchCode) {
            navigate(`/apply/${batchCode}`)
        } else if (applications.length > 0 && applications[0].batchCode) {
            navigate(`/apply/${applications[0].batchCode}`)
        } else {
            navigate('/')
        }
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
        </div>
    )

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /></svg>
                        </div>
                        <span className="font-bold text-gray-900 text-lg">Applicant <span className="font-light text-gray-500">Portal</span></span>
                    </div>
                    <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-600 font-medium transition">
                        Log Out
                    </button>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-6 py-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900">My Applications</h1>
                        <p className="text-gray-500 mt-1">Track all your submitted applications in one place.</p>
                    </div>
                    <button
                        onClick={handleNewApplication}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-blue-500/20 transition-transform hover:-translate-y-0.5 flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                        New Application
                    </button>
                </div>

                {applications.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No applications yet</h3>
                        <p className="text-gray-500 mb-6">Start by submitting your first application.</p>
                        <button
                            onClick={() => navigate(-1)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-xl shadow transition"
                        >
                            Apply Now
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {applications.map(app => (
                            <div key={app.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md hover:border-blue-100 transition-all flex items-center justify-between group">
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                                        {app.fullName?.[0]?.toUpperCase() || '?'}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{app.fullName || 'Draft Application'}</h3>
                                        <p className="text-sm text-gray-400 mt-0.5">{app.email || 'No email provided'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    {app.schoolMarks && (
                                        <div className="text-right hidden sm:block">
                                            <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">Marks</div>
                                            <div className="text-lg font-bold text-gray-900">{app.schoolMarks}/600</div>
                                        </div>
                                    )}
                                    <div className="text-right hidden sm:block">
                                        <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">Applied</div>
                                        <div className="text-sm font-semibold text-gray-700">{app.createdAt ? new Date(app.createdAt).toLocaleDateString() : '—'}</div>
                                    </div>
                                    {getStatusBadge(app.status)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}
