import { useParams, Link } from 'react-router-dom'
import api from '../api/axios'
import { useState } from 'react'

export default function ApplicationSuccess() {
    const { id } = useParams()

    // Simulate generic data since this relies on successful submission logic
    const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

    const steps = [
        { id: 1, title: 'Submission Received', desc: `Completed on ${today}`, completed: true },
        { id: 2, title: 'Eligibility Review', desc: 'Our team is currently verifying your documents and academic credentials. This usually takes 5-7 business days.', completed: false, active: true },
        { id: 3, title: 'Admissions Decision', desc: 'You will receive an email notifying you whether you have been selected for the entrance exam or not.', completed: false, active: false }
    ]

    const [downloading, setDownloading] = useState(false)

    const handleDownloadPdf = async () => {
        setDownloading(true)
        try {
            const res = await api.get(`/applications/${id}/pdf`, { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([res.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `Application_${id}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.parentNode.removeChild(link)
        } catch (err) {
            console.error("PDF Download failed:", err)
            alert(`Failed to download application PDF. Status: ${err.response?.status || 'Unknown'}`)
        } finally {
            setDownloading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#242424] flex items-center justify-center p-6 font-sans">
            <div className="w-full max-w-3xl">
                <h1 className="text-gray-400 text-xl font-bold mb-4 ml-2">Application Submission Confirmation</h1>

                <div className="bg-[#f0f4f8] rounded-tl-xl rounded-tr-xl rounded-b-xl w-full p-10 md:p-14 border-t-[8px] border-gray-100 flex flex-col items-center">

                    {/* Success Icon */}
                    <div className="w-12 h-12 rounded-full bg-green-100 text-green-500 border border-green-200 flex items-center justify-center mb-6 shadow-sm">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </div>

                    {/* Headlines */}
                    <h2 className="text-3xl font-extrabold text-[#1a202c] tracking-tight mb-2 text-center">Application Submitted Successfully!</h2>
                    <p className="text-[#4a5568] text-center text-sm font-medium mb-10 max-w-md leading-relaxed">
                        Great job<span className="font-bold text-blue-600">!</span> Your application for the upcoming semester has been received by our admissions team.
                    </p>

                    {/* Info Card */}
                    <div className="bg-white rounded-xl shadow-[0_4px_20px_-5px_rgba(0,0,0,0.05)] border border-gray-100 p-6 flex justify-between items-center w-full max-w-2xl mb-8">
                        <div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Application ID</div>
                            <div className="text-sm font-bold text-gray-900 tracking-wider">APP-2024-{String(id).padStart(4, '0')}</div>
                        </div>
                        <div className="text-center">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Current Status</div>
                            <div className="inline-flex items-center gap-1.5 border border-blue-200 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                                Submitted
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Submission Date</div>
                            <div className="text-sm font-bold text-gray-900">{today}</div>
                        </div>
                    </div>

                    {/* Timeline Box */}
                    <div className="bg-white rounded-xl shadow-[0_4px_30px_-5px_rgba(0,0,0,0.05)] border border-gray-100 p-8 w-full max-w-2xl mb-10 text-left relative overflow-hidden">
                        <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2 mb-8">
                            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            What happens next?
                        </h3>

                        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent hidden"></div>

                        {/* Simulating vertical stepper */}
                        <div className="relative border-l-2 border-gray-100 ml-3 space-y-8 pb-4">
                            {steps.map((step) => (
                                <div key={step.id} className="relative pl-8">
                                    {/* Circle marker */}
                                    <div className={`absolute -left-[11px] top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center bg-white
                                        ${step.completed ? 'border-green-500 bg-green-500' : step.active ? 'border-blue-500 ring-4 ring-blue-50' : 'border-gray-200'}
                                    `}>
                                        {step.completed && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                        {step.active && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                                    </div>

                                    <div>
                                        <h4 className={`text-sm font-bold mb-1 ${step.completed || step.active ? 'text-gray-900' : 'text-gray-400'}`}>{step.title}</h4>
                                        <p className={`text-xs leading-relaxed ${step.completed || step.active ? 'text-gray-500' : 'text-gray-400'}`}>{step.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 mb-10 w-full justify-center">
                        <button 
                            onClick={handleDownloadPdf}
                            disabled={downloading}
                            className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm px-8 py-3.5 rounded-lg transition-transform hover:-translate-y-0.5 shadow-lg shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            {downloading ? 'Generating PDF...' : 'Download Application PDF'}
                        </button>
                    </div>

                    {/* Footer note */}
                    <p className="text-xs text-gray-500 text-center font-medium">
                        Questions? Contact our admissions office at <a href="mailto:admissions@university.edu" className="text-blue-600 hover:underline">admissions@university.edu</a> or call +1 (555) 012-3456
                    </p>
                </div>
            </div>
        </div>
    )
}
