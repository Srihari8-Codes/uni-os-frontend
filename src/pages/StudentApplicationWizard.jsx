import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'

// --- SVGs ---
const CheckIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
const UploadIcon = () => <svg className="w-8 h-8 text-blue-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
const AcademicIcon = () => <svg className="w-8 h-8 text-blue-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>
const CertificateIcon = () => <svg className="w-8 h-8 text-blue-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>

const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

export default function StudentApplicationWizard() {
    const { batchCode } = useParams()
    const navigate = useNavigate()
    const [batch, setBatch] = useState(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [step, setStep] = useState(1)

    // Form Data State
    const [formData, setFormData] = useState({
        // Step 1: Personal Info
        fullName: '', dob: '', email: '', phone: '', gender: '', nationality: '',
        street: '', city: '', state: '', zip: '',
        // Step 2: Academic
        highSchool: '', passingYear: '', gpa: '',
        // Step 3: Documents
        docId: false, docIdName: '', docIdContent: null,
        docTranscripts: false, docTranscriptsName: '', docTranscriptsContent: null,
        docCategory: false, docCategoryName: '', docCategoryContent: null,
        declaration: false
    })

    useEffect(() => {
        api.get(`/batches/public/${batchCode}`)
            .then(res => setBatch(res.data))
            .catch(err => {
                alert('Invalid batch or admissions closed.')
                navigate('/')
            })
            .finally(() => setLoading(false))
    }, [batchCode, navigate])

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-blue-600 font-semibold">Loading Form...</div>
    if (!batch) return null

    const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }))
    const nextStep = () => setStep(s => Math.min(s + 1, 3))
    const prevStep = () => setStep(s => Math.max(s - 1, 1))

    const handleFileChange = async (e, field) => {
        const file = e.target.files[0]
        if (!file) return

        // Validation: 5MB limit
        if (file.size > 5 * 1024 * 1024) {
            alert("File size exceeds 5MB limit.")
            return
        }

        try {
            const base64 = await toBase64(file)
            setFormData(prev => ({
                ...prev,
                [field]: true,
                [`${field}Name`]: file.name,
                [`${field}Content`]: base64
            }))
        } catch (err) {
            console.error("File conversion error:", err)
            alert("Failed to process file.")
        }
    }

    const handleSubmit = async () => {
        if (!formData.declaration) return alert('Please accept the declaration.')
        setSubmitting(true)
        try {
            const payload = {
                fullName: formData.fullName || 'Applicant',
                email: formData.email || 'applicant@example.com',
                academicScore: 0.0, // Initial placeholder, filled by OCR agent
                schoolMarks: 0.0,
                documentsVerified: false,
                batch: { id: batch.id },
                applicationData: JSON.stringify(formData)
            }
            
            const token = localStorage.getItem('token');
            const reqConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
            const res = await api.post('/applications', payload, reqConfig)

            const applicantUser = JSON.parse(localStorage.getItem('applicantUser') || 'null');
            if (token && applicantUser) {
                try {
                    await api.post(`/applications/${res.data.id}/link-applicant`, { userId: applicantUser.id }, reqConfig)
                } catch (e) {
                    console.warn('Could not link applicant user to application:', e)
                }
            }

            // Redirect to success
            navigate(`/apply/success/${res.data.id}`)
        } catch (err) {
            alert('Failed to submit application.')
            console.error(err)
            setSubmitting(false)
        }
    }

    const STEPS = [
        { id: 1, label: 'Personal Info' },
        { id: 2, label: 'Academic History' },
        { id: 3, label: 'Document Upload' }
    ]

    return (
        <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
            {/* Header & Progress */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 py-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Applying for {batch.programName || batch.name}</h1>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mt-1">{batch.duration}-Year Undergraduate Admission</p>
                        </div>
                        <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase border border-blue-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                            Step {step} of 3: {STEPS[step - 1].label}
                        </div>
                    </div>

                    {/* Progress Bar UI */}
                    <div className="flex items-center justify-between w-full max-w-2xl mx-auto mt-8 relative">
                        <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gray-100 -z-10 -translate-y-1/2"></div>
                        <div className="absolute top-1/2 left-0 h-[2px] bg-blue-600 transition-all duration-300 -z-10 -translate-y-1/2" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>

                        {STEPS.map((s, idx) => (
                            <div key={s.id} className="flex flex-col items-center group relative cursor-pointer" onClick={() => step > s.id && setStep(s.id)}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors shadow-sm ${step > s.id ? 'bg-blue-600 text-white border border-blue-600' :
                                    step === s.id ? 'bg-blue-600 text-white ring-4 ring-blue-100 border border-blue-600' :
                                        'bg-white text-gray-400 border-2 border-gray-200'
                                    }`}>
                                    {step > s.id ? <CheckIcon /> : s.id}
                                </div>
                                <div className={`absolute top-10 whitespace-nowrap text-[11px] font-bold ${step === s.id ? 'text-blue-700' : step > s.id ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {s.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Main Form Content */}
            <main className="flex-1 py-12 px-6">
                <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">

                    {/* Step 1: Personal Information */}
                    {step === 1 && (
                        <div className="animate-fade-in">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Personal Information</h2>
                            <p className="text-sm text-gray-500 mb-8 pb-6 border-b border-gray-100">Please provide your legal details as mentioned in your official identification documents.</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Full Name <span className="text-red-500">*</span></label>
                                    <input type="text" placeholder="John Doe" value={formData.fullName} onChange={e => handleInputChange('fullName', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Date of Birth <span className="text-red-500">*</span></label>
                                    <input type="date" value={formData.dob} onChange={e => handleInputChange('dob', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Email Address <span className="text-red-500">*</span></label>
                                    <input type="email" placeholder="john.doe@example.com" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Phone Number <span className="text-red-500">*</span></label>
                                    <input type="tel" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Gender <span className="text-red-500">*</span></label>
                                    <select value={formData.gender} onChange={e => handleInputChange('gender', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition bg-white text-gray-900">
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Nationality <span className="text-red-500">*</span></label>
                                    <select value={formData.nationality} onChange={e => handleInputChange('nationality', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition bg-white text-gray-900">
                                        <option value="">Select Nationality</option>
                                        <option value="United States">United States</option>
                                        <option value="United Kingdom">United Kingdom</option>
                                        <option value="India">India</option>
                                        <option value="Canada">Canada</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2 mt-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Permanent Address <span className="text-red-500">*</span></label>
                                    <input type="text" placeholder="Street Address" value={formData.street} onChange={e => handleInputChange('street', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition mb-3 text-gray-900" />
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        <input type="text" placeholder="City" value={formData.city} onChange={e => handleInputChange('city', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                        <input type="text" placeholder="State/Province" value={formData.state} onChange={e => handleInputChange('state', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                        <input type="text" placeholder="ZIP Code" value={formData.zip} onChange={e => handleInputChange('zip', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Academic History */}
                    {step === 2 && (
                        <div className="animate-fade-in">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Academic History</h2>
                            <p className="text-sm text-gray-500 mb-8 pb-6 border-b border-gray-100">Provide details of your most recent higher education.</p>

                            <div className="space-y-6 max-w-2xl">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">Passing Year <span className="text-red-500">*</span></label>
                                        <input type="number" placeholder="2024" value={formData.passingYear} onChange={e => handleInputChange('passingYear', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 mb-2 uppercase tracking-wide">12th Board Total Marks (Max: 600) <span className="text-red-500">*</span></label>
                                        <input type="number" placeholder="Eg. 450" value={formData.schoolMarks || ''} onChange={e => handleInputChange('schoolMarks', e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-900" />
                                        <p className="text-[10px] text-red-500 font-bold mt-2 leading-tight uppercase tracking-wide">⚠️ Important: Make sure you enter the exact same marks as in your uploaded marksheet. Mismatches mark you ineligible.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Document Upload */}
                    {step === 3 && (
                        <div className="animate-fade-in">
                            <div className="border-4 border-blue-50 rounded-2xl p-6 md:p-10 mb-6 bg-white shadow-[0_0_40px_-10px_rgba(0,0,0,0.05)]">
                                <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Upload Documents</h2>
                                <p className="text-sm text-gray-500 mb-8">Please upload clear scanned copies of the following original documents. Max file size: 5MB per file.</p>

                                <div className="space-y-6">
                                    {/* 12th Board Result - Single Document Path */}
                                    <div className="border border-dashed border-gray-300 rounded-xl p-6 relative group hover:border-blue-400 transition-colors bg-gray-50 hover:bg-white cursor-pointer" onClick={() => document.getElementById('file-transcripts').click()}>
                                        <input type="file" id="file-transcripts" hidden onChange={e => handleFileChange(e, 'docTranscripts')} accept="image/*,.pdf" />
                                        <div className="absolute top-4 right-4">{formData.docTranscripts && <span className="text-green-500 bg-green-50 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Uploaded</span>}</div>
                                        <div className="flex justify-between items-baseline mb-4">
                                            <h4 className="text-[11px] font-bold text-gray-800 tracking-widest uppercase">12th Board Exam Result <span className="text-red-500">*</span></h4>
                                            <span className="text-[10px] text-gray-400 font-mono">PDF or Image only</span>
                                        </div>
                                        <div className="flex flex-col items-center justify-center p-4">
                                            <AcademicIcon />
                                            {formData.docTranscripts ? (
                                                <div className="text-sm font-semibold text-blue-600 truncate max-w-xs">{formData.docTranscriptsName}</div>
                                            ) : (
                                                <div className="text-sm font-medium text-gray-700 font-bold group-hover:text-blue-600">Click to upload marksheet</div>
                                            )}
                                            <div className="text-[10px] text-gray-400 mt-1 uppercase tracking-tight font-bold">12th Standard Original Marksheet or Provisional Result</div>
                                        </div>
                                    </div>
                                </div>

                                <label className="flex items-start gap-3 mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg cursor-pointer">
                                    <input type="checkbox" className="mt-1 w-4 h-4 text-blue-600" checked={formData.declaration} onChange={e => handleInputChange('declaration', e.target.checked)} />
                                    <span className="text-xs text-gray-600 leading-relaxed font-medium">I hereby declare that the information provided is true and correct to the best of my knowledge. I understand that any false information may lead to the rejection of my application.</span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer Navigation */}
            <footer className="bg-white border-t border-gray-200 py-4 px-6 md:px-12 flex justify-between items-center sticky bottom-0 z-50">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" /></svg>
                    AUTO-SAVED AT {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex gap-4 items-center">
                    {step > 1 && <button onClick={prevStep} className="text-sm font-bold text-gray-500 hover:text-gray-800 transition py-2" disabled={submitting}>Back</button>}
                    <button className="text-sm font-bold text-gray-700 hover:text-gray-900 transition py-2 mx-4" disabled={submitting}>Save as Draft</button>
                    {step < 3 ? (
                        <button onClick={nextStep} className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg transition-transform hover:-translate-y-0.5 shadow-md flex items-center gap-2">
                            Next Step
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                        </button>
                    ) : (
                        <button onClick={handleSubmit} disabled={submitting} className="bg-[#1a4cd2] hover:bg-blue-700 text-white font-bold text-sm px-6 py-2.5 rounded-lg transition-transform hover:-translate-y-0.5 shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                            {submitting ? 'Submitting...' : 'Submit Application'}
                            <svg className="w-4 h-4 -rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                        </button>
                    )}
                </div>
            </footer>
        </div>
    )
}
