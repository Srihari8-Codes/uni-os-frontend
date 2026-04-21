import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../auth/AuthContext'

export default function AdmissionsDashboard() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [batch, setBatch] = useState(null)
    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('All')

    const [batchPhase, setBatchPhase] = useState(null)
    const [activeTab, setActiveTab] = useState('Applicants')
    const [occupancyData, setOccupancyData] = useState([])
    const [simulating, setSimulating] = useState(false)

    const fetchData = async () => {
        try {
            const [batchRes, appsRes] = await Promise.all([
                api.get(`/batches/${id}`),
                api.get(`/admissions/batch/${id}`)
            ])
            setBatch(batchRes.data)
            setApplications(appsRes.data || [])

            // Determine batch phase from application statuses
            const apps = appsRes.data || []
            const hasExamScheduled = apps.some(a => a.status === 'EXAM_SCHEDULED')
            const hasExamResults = apps.some(a => ['EXAM_PASSED', 'EXAM_FAILED', 'WAITLISTED', 'EXAM_ABSENT'].includes(a.status))
            
            if (hasExamResults) setBatchPhase('RESULTS_PROCESSED')
            else if (hasExamScheduled) setBatchPhase('EXAMS_SCHEDULED')
            else setBatchPhase(batchRes.data.status)

            if (batchRes.data.status === 'ACTIVE' || batchRes.data.status === 'CLOSED') {
                fetchOccupancy()
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const fetchOccupancy = async () => {
        try {
            const res = await api.get(`/admissions/batches/${id}/occupancy`)
            setOccupancyData(res.data || [])
        } catch (err) {
            console.error('Failed to fetch occupancy:', err)
        }
    }

    useEffect(() => {
        fetchData()
        const interval = setInterval(() => {
            api.get(`/admissions/batch/${id}`).then(res => setApplications(res.data || [])).catch(() => { })
            if (activeTab === 'Entrance Exam Schedules') fetchOccupancy()
        }, 10000)
        return () => clearInterval(interval)
    }, [id, activeTab])

    const handleSimulateApplicants = async () => {
        if (!window.confirm('Generate 1000 simulated applicants for this batch? (60% Eligible, 40% Ineligible)')) return
        setSimulating(true)
        try {
            await api.post(`/api/simulation/applicants/${id}`)
            alert('✅ 1000 applicants generated successfully!')
            fetchData()
        } catch (err) {
            alert('Simulation failed: ' + (err.response?.data || err.message))
        } finally {
            setSimulating(false)
        }
    }

    const handleSimulateExamScores = async () => {
        if (!window.confirm('Simulate entrance exam results for all scheduled students? (75% Pass, 15% Waitlist, 10% Fail)')) return
        setSimulating(true)
        try {
            await api.post(`/api/simulation/exam-scores/${id}`)
            alert('✅ Exam results simulated successfully!')
            fetchData()
        } catch (err) {
            alert('Simulation failed: ' + (err.response?.data || err.message))
        } finally {
            setSimulating(false)
        }
    }

    const handleRetryScheduling = async () => {
        if (!window.confirm('Manually trigger exam scheduling and hall ticket dispatch?')) return
        try {
            await api.post(`/batches/${id}/agent/generate-exam-schedule`)
            await api.post(`/batches/${id}/agent/approve-exam-schedule`)
            alert('Scheduling and Hall Tickets triggered successfully!')
            fetchData()
        } catch (err) {
            alert('Failed to retry: ' + (err.response?.data?.error || err.message))
        }
    }

    const handleCloseAdmissions = async () => {
        if (!window.confirm('Close admissions and schedule exams?')) return
        try {
            await api.patch(`/batches/${id}/status`, { status: 'ACTIVE' })
            setBatch(b => ({ ...b, status: 'ACTIVE' }))
            alert('Admissions Closed. Agent is scheduling exams...')
            setTimeout(fetchData, 3000)
        } catch (err) {
            alert('Failed to close admissions: ' + (err.response?.data?.error || err.message))
        }
    }

    const handleExportPassed = () => {
        const passed = applications.filter(a => a.status === 'EXAM_PASSED');
        if (passed.length === 0) {
            alert('No applicants have passed the entrance exam yet.');
            return;
        }

        const headers = ['Full Name', 'Email', '12th Marks', 'Entrance Exam Marks'];
        const csvRows = passed.map(a => [
            `"${a.fullName || 'N/A'}"`,
            `"${a.email || 'N/A'}"`,
            a.schoolMarks || 0,
            a.academicScore || 0
        ].join(','));

        const csvString = [headers.join(','), ...csvRows].join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Batch_${id}_Passed_Applicants.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'ELIGIBLE':
            case 'SELECTED': return 'bg-green-100 text-green-700 border-green-200'
            case 'INELIGIBLE':
            case 'REJECTED': return 'bg-red-100 text-red-700 border-red-200'
            case 'SUBMITTED': return 'bg-amber-100 text-amber-700 border-amber-200'
            case 'EXAM_SCHEDULED': return 'bg-blue-100 text-blue-700 border-blue-200'
            case 'EXAM_PASSED': return 'bg-emerald-100 text-emerald-700 border-emerald-200'
            case 'EXAM_FAILED': return 'bg-red-100 text-red-700 border-red-200'
            case 'EXAM_ABSENT': return 'bg-gray-100 text-gray-500 border-gray-200'
            case 'WAITLISTED': return 'bg-purple-100 text-purple-700 border-purple-200'
            case 'COUNSELING_PENDING': return 'bg-indigo-100 text-indigo-700 border-indigo-200'
            case 'ADMISSION_OFFERED': return 'bg-teal-100 text-teal-700 border-teal-200'
            case 'ENROLLED': return 'bg-green-100 text-green-700 border-green-200'
            case 'REJECTED_AT_COUNSELING': return 'bg-rose-100 text-rose-700 border-rose-200'
            default: return 'bg-gray-100 text-gray-700 border-gray-200'
        }
    }

    if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>
    if (!batch) return <div className="p-8 text-center text-red-500">Batch not found.</div>

    const total = applications.length
    const eligible = applications.filter(a => a.status === 'ELIGIBLE' || a.status === 'SELECTED').length
    const ineligible = applications.filter(a => a.status === 'INELIGIBLE' || a.status === 'REJECTED').length
    const examScheduled = applications.filter(a => a.status === 'EXAM_SCHEDULED').length
    const examPassed = applications.filter(a => a.status === 'EXAM_PASSED').length

    const filteredApps = applications.filter(a => {
        if (filter === 'All') return true
        if (filter === 'Eligible') return a.status === 'ELIGIBLE' || a.status === 'SELECTED'
        if (filter === 'Pending') return a.status === 'SUBMITTED' || a.status === 'WAITLISTED'
        if (filter === 'Rejected') return ['INELIGIBLE', 'REJECTED', 'REJECTED_AT_COUNSELING'].includes(a.status)
        if (filter === 'Exam') return ['EXAM_SCHEDULED', 'EXAM_PASSED', 'EXAM_FAILED', 'WAITLISTED', 'EXAM_ABSENT', 'EXAM_IN_PROGRESS'].includes(a.status)
        if (filter === 'Counseling') return ['COUNSELING_PENDING', 'ADMISSION_OFFERED'].includes(a.status)
        return true
    })

    const publicUrl = `${window.location.origin}/apply/${batch?.batchCode || batch?.id}`

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
            {/* Sidebar */}
            <aside className="w-56 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
                <div className="p-5 border-b border-gray-100 flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">U</span>
                    </div>
                    <span className="font-bold text-gray-900 tracking-tight text-sm">UniAdmin OS</span>
                </div>
                <div className="px-4 py-6">
                    <nav className="space-y-1">
                        <button onClick={() => navigate('/admin/dashboard')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Overview</button>
                        <button onClick={() => setActiveTab('Applicants')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${activeTab === 'Applicants' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Applicants</button>
                        <button onClick={() => setActiveTab('Schedules')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${activeTab === 'Schedules' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Exam Schedules</button>
                        <button onClick={() => setActiveTab('Counseling')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${activeTab === 'Counseling' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>Counseling</button>
                    </nav>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-800">Admissions Monitoring</h1>
                    <div className="flex items-center gap-3">
                        <button onClick={handleExportPassed} className="text-sm font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-lg hover:bg-emerald-100 transition-all">Export Passed (.csv)</button>
                        <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-gray-600 border px-4 py-2 rounded-lg hover:bg-gray-50">View Public Page</a>
                        {batch.status === 'ADMISSIONS_OPEN' && (
                            <button onClick={handleCloseAdmissions} className="text-sm font-bold text-red-600 bg-red-50 border px-4 py-2 rounded-lg hover:bg-red-100">Close Admissions</button>
                        )}
                        {batch.status === 'ACTIVE' && eligible > 0 && examScheduled === 0 && (
                            <button onClick={handleRetryScheduling} className="text-sm font-bold text-blue-600 bg-blue-50 border px-4 py-2 rounded-lg hover:bg-blue-100">Retry Scheduling</button>
                        )}
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6">
                    {/* Simulation Controls - Removed per user request */}


                    {activeTab === 'Applicants' ? (
                        <>
                            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                                {[
                                    { label: 'Total', value: total, color: 'blue' },
                                    { label: 'Eligible', value: eligible, color: 'green' },
                                    { label: 'Ineligible', value: ineligible, color: 'red' },
                                    { label: 'Scheduled', value: examScheduled, color: 'indigo' },
                                    { label: 'Passed', value: examPassed, color: 'emerald' },
                                ].map(s => (
                                    <div key={s.label} className="bg-white rounded-xl border p-5 shadow-sm">
                                        <div className="text-xs font-bold text-gray-500 mb-1 tracking-wider uppercase">{s.label}</div>
                                        <div className={`text-3xl font-black text-${s.color}-600`}>{s.value}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                <div className="p-4 border-b flex gap-2">
                                    {['All', 'Eligible', 'Pending', 'Rejected', 'Exam', 'Counseling'].map(f => (
                                        <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-bold ${filter === f ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}>{f}</button>
                                    ))}
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="bg-gray-50 text-gray-500 border-b">
                                                <th className="px-6 py-4 font-bold uppercase text-[10px]">Applicant</th>
                                                <th className="px-6 py-4 font-bold uppercase text-[10px]">ID</th>
                                                <th className="px-6 py-4 font-bold uppercase text-[10px]">Status</th>
                                                <th className="px-6 py-4 font-bold uppercase text-[10px]">Portal Login</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {filteredApps.map(app => (
                                                <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 font-bold text-gray-800">{app.fullName}</td>
                                                    <td className="px-6 py-4 font-mono text-gray-400">APP-{app.id}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusStyle(app.status)}`}>{app.status}</span>
                                                    </td>
                                                    <td className="px-6 py-4 font-mono text-[10px] text-gray-500">
                                                        {app.examPassword ? (
                                                            <div className="flex flex-col">
                                                                <span className="text-blue-600 font-bold">ID: APP-{app.id}</span>
                                                                <span className="text-gray-400">Key: {app.examPassword}</span>
                                                            </div>
                                                        ) : '--'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : activeTab === 'Counseling' ? (
                        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-500 border-b">
                                            <th className="px-6 py-4 font-bold uppercase text-[10px]">Candidate</th>
                                            <th className="px-6 py-4 font-bold uppercase text-[10px]">Status</th>
                                            <th className="px-6 py-4 font-bold uppercase text-[10px]">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {applications.filter(a => ['COUNSELING_PENDING', 'ADMISSION_OFFERED', 'ENROLLED'].includes(a.status)).map(app => (
                                            <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-gray-800">{app.fullName}</div>
                                                    <div className="text-[10px] text-gray-400">APP-{app.id}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusStyle(app.status)}`}>{app.status}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {app.status === 'COUNSELING_PENDING' && (
                                                        <div className="flex gap-2">
                                                            <button 
                                                                onClick={async () => {
                                                                    if(confirm('Approve for admission?')) {
                                                                        await api.post(`/admissions/applications/${app.id}/finalize-counseling?action=ADMIT`);
                                                                        fetchData();
                                                                    }
                                                                }}
                                                                className="px-3 py-1 bg-green-600 text-white rounded text-xs font-bold hover:bg-green-700"
                                                            >
                                                                Admit
                                                            </button>
                                                            <button 
                                                                onClick={async () => {
                                                                    if(confirm('Reject this candidate?')) {
                                                                        await api.post(`/admissions/applications/${app.id}/finalize-counseling?action=REJECT`);
                                                                        fetchData();
                                                                    }
                                                                }}
                                                                className="px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded text-xs font-bold hover:bg-red-100"
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                                    {app.status === 'ADMISSION_OFFERED' && <span className="text-xs text-blue-600 font-bold italic">Admission Letter Sent</span>}
                                                    {app.status === 'ENROLLED' && <span className="text-xs text-green-600 font-bold italic">Student Enrolled</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : ( 
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {occupancyData.length > 0 ? occupancyData.map((room, idx) => {
                                const percentage = Math.min(100, (room.occupied / room.capacity) * 100);
                                return (
                                    <div key={idx} className="bg-white rounded-xl border p-6 shadow-sm">
                                        <h4 className="font-bold text-gray-900">{room.roomName}</h4>
                                        <p className="text-xs text-gray-500 mb-4">Capacity: {room.capacity}</p>
                                        <div className="flex justify-between text-sm font-bold mb-2">
                                            <span>Occupancy</span>
                                            <span className="text-blue-600">{room.occupied} / {room.capacity}</span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500 transition-all" style={{ width: `${percentage}%` }}></div>
                                        </div>
                                    </div>
                                );
                            }) : (
                                <div className="col-span-full py-20 text-center text-gray-400">No occupancy data available. Admissions may not be closed yet.</div>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}
