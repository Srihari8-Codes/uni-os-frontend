import React, { useState, useEffect } from 'react'
import axios from 'axios'

const api = axios.create({
    baseURL: 'http://103.249.82.251:8009',
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
})

const ExamScheduleDashboard = () => {
    const [exams, setExams] = useState([])
    const [loading, setLoading] = useState(true)
    const [triggering, setTriggering] = useState(false)

    useEffect(() => {
        fetchExams()
    }, [])

    const fetchExams = async () => {
        try {
            const res = await api.get('/api/course-exams')
            setExams(res.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const triggerScheduling = async () => {
        setTriggering(true)
        try {
            await api.post('/api/admin/automation/trigger-exam-scheduling')
            alert('Exam scheduling triggered! Refreshing list...')
            fetchExams()
        } catch (err) {
            alert('Trigger failed')
        } finally {
            setTriggering(false)
        }
    }

    return (
        <div className="p-8 bg-white rounded-3xl shadow-xl border border-gray-100 min-h-[600px]">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Exam Schedules</h1>
                    <p className="text-gray-500 font-medium mt-1">Global subject examination allocation & AI content management</p>
                </div>
                <button 
                    onClick={triggerScheduling}
                    disabled={triggering}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-blue-200 flex items-center gap-2"
                >
                    {triggering ? 'Processing...' : (
                        <>
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            Auto-Schedule Pending Exams
                        </>
                    )}
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {exams.length === 0 ? (
                        <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                            <p className="text-gray-400 font-bold">No active exam schedules found.</p>
                        </div>
                    ) : exams.map(exam => (
                        <div key={exam.id} className="p-6 rounded-3xl border border-gray-100 hover:border-blue-100 hover:shadow-2xl hover:shadow-blue-500/5 transition-all bg-white group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-50 rounded-2xl group-hover:bg-blue-600 transition-colors">
                                    <svg className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                </div>
                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest italic shadow-sm">
                                    {exam.status}
                                </span>
                            </div>
                            <h3 className="text-lg font-black text-gray-900 group-hover:text-blue-600 transition-colors">{exam.subjectOffering.subjectName}</h3>
                            <div className="mt-4 space-y-2.5">
                                <div className="flex items-center gap-3 text-gray-500 font-bold text-xs bg-gray-50 p-3 rounded-2xl border border-gray-100">
                                    <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-7h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                    <span>{exam.examHall.name} (Cap: {exam.examHall.capacity})</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-500 font-bold text-xs bg-gray-50 p-3 rounded-2xl border border-gray-100">
                                    <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    <span>{new Date(exam.startTime).toLocaleString()}</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-500 font-bold text-xs bg-gray-50 p-3 rounded-2xl border border-gray-100">
                                    <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                    <span>10 AI Questions Generated</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default ExamScheduleDashboard
