import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'

// --- Icons ---
const CheckIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
const InfoIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
const AlertIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>

export default function BatchWizard() {
    const navigate = useNavigate()
    const { id } = useParams() // if editing an existing draft
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [batchId, setBatchId] = useState(id || null)

    // Form state corresponding to backend Batch model
    const [form, setForm] = useState({
        name: '',
        startYear: new Date().getFullYear(),
        duration: 4,
        description: '',
        intakeCapacity: '',
        offeredPrograms: [], // [{ program: {id, name}, subjects: [], totalCreditsRequired: 160 }]

        seatCapacity: '',
        waitlistCapacity: '',
        minAcademicCutoff: '',
        entranceExam: 'SAT Advanced',
        examWeightage: 60,
        documentRequirements: ['12th Board Exam Result'],

        tuitionFee: '',
        registrationFee: '',
        semesterFee: '',
        lateFee: 10,
        attendanceShortage: 50,
        libraryDues: 2,
        scholarships: []
    })

    const [availablePrograms, setAvailablePrograms] = useState([])
    const [activeProgramIdx, setActiveProgramIdx] = useState(0)

    const steps = [
        { num: 1, label: 'Basic Info' },
        { num: 2, label: 'Offered Programs' },
        { num: 3, label: 'Course Mapping' },
        { num: 4, label: 'Admission Rules' },
        { num: 5, label: 'Financial Policies' },
        { num: 6, label: 'Review' }
    ]

    useEffect(() => {
        api.get('/batches/programs').then(res => setAvailablePrograms(res.data)).catch(err => console.error("Failed to fetch programs:", err))
    }, [])

    useEffect(() => {
        if (id) {
            api.get(`/batches/${id}`).then(res => {
                const data = res.data;
                const parseJson = (val, fallback) => { try { return val ? (typeof val === 'string' ? JSON.parse(val) : val) : fallback } catch { return fallback } }
                
                // For offeredPrograms, we need to parse subjects JSON for each
                const programs = data.offeredPrograms?.map(bp => ({
                    ...bp,
                    subjects: parseJson(bp.subjects, [])
                })) || []

                setForm(p => ({
                    ...p,
                    ...data,
                    offeredPrograms: programs,
                    documentRequirements: parseJson(data.documentRequirements, p.documentRequirements),
                    scholarships: parseJson(data.scholarships, [])
                }))
            }).catch(console.error)
        }
    }, [id])

    const handleSaveDraft = async (nextStep = null) => {
        setLoading(true)
        try {
            const payload = { ...form }
            // serialize JSON fields
            payload.documentRequirements = JSON.stringify(form.documentRequirements)
            payload.scholarships = JSON.stringify(form.scholarships)

            // Serialize subjects in each offeredProgram
            payload.offeredPrograms = form.offeredPrograms.map(op => ({
                ...op,
                subjects: JSON.stringify(op.subjects)
            }))

            // Step 1 sets name
            if (!payload.name || payload.name.trim() === '' || payload.name === 'Batch undefined') {
                const year = payload.startYear || new Date().getFullYear();
                payload.name = `Batch ${year}`;
            }
            if (!payload.endYear) {
                const sYear = parseInt(payload.startYear) || new Date().getFullYear();
                const dur = parseInt(payload.duration) || 4;
                payload.endYear = sYear + dur;
            }

            let res;
            if (batchId) {
                res = await api.put(`/batches/${batchId}`, payload)
            } else {
                res = await api.post('/batches', payload)
                setBatchId(res.data.id)
            }
            
            // Sync form with server-side generated fields (like batchCode, IDs)
            if (res.data) {
                setForm(p => {
                    const next = { ...p };
                    // Only update non-null, non-undefined fields from server
                    Object.keys(res.data).forEach(key => {
                        if (res.data[key] !== null && res.data[key] !== undefined) {
                            next[key] = res.data[key];
                        }
                    });

                    // Preservation of complex fields with manual logic
                    next.documentRequirements = p.documentRequirements;
                    next.scholarships = p.scholarships;

                    if (res.data.offeredPrograms && res.data.offeredPrograms.length > 0) {
                        next.offeredPrograms = res.data.offeredPrograms.map((op, i) => {
                            const localOp = p.offeredPrograms.find(lop => lop.program?.id === op.program?.id);
                            return {
                                ...op,
                                subjects: localOp?.subjects || []
                            };
                        });
                    } else {
                        next.offeredPrograms = p.offeredPrograms;
                    }

                    return next;
                });
            }
            
            if (nextStep) setStep(nextStep)
        } catch (err) {
            console.error("Save Draft Error:", err.response?.data || err.message || err)
            const errorMsg = err.response?.data?.error || err.response?.data || err.message || 'Failed to save draft.';
            alert(`Error: ${errorMsg}`);
            throw err; // Propagate to handleInitialize if called from there
        } finally {
            setLoading(false)
        }
    }

    const validateStep1 = () => {
        if (!form.startYear) return "Start Year is required.";
        if (!form.intakeCapacity) return "Intake Capacity is required.";
        return null;
    }

    const handleInitialize = async () => {
        setLoading(true)
        try {
            await handleSaveDraft()
            
            // Only call initialize if it was in DRAFT mode
            // If it's already CREATED or ADMISSIONS_OPEN, we just save and return.
            if (form.status === 'DRAFT' || !form.status) {
                await api.post(`/batches/${batchId}/initialize`)
                alert('Batch initialized successfully!')
            } else {
                alert('Batch configuration updated successfully!')
            }
            
            navigate(`/admin/batch/${batchId}/control-panel`)
        } catch (err) {
            console.error(err)
            alert('Operation failed. Please check system logs.')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target
        setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
    }

    // Step 2 specific (Programs)
    const toggleProgram = (prog) => {
        const exists = form.offeredPrograms.find(p => p.program.id === prog.id)
        if (exists) {
            setForm(p => ({
                ...p,
                offeredPrograms: p.offeredPrograms.filter(op => op.program.id !== prog.id)
            }))
        } else {
            // Fetch templates for this program automatically
            api.get(`/batches/templates`, { params: { programName: prog.name } }).then(res => {
                setForm(p => ({
                    ...p,
                    offeredPrograms: [...p.offeredPrograms, {
                        program: prog,
                        subjects: res.data || [],
                        totalCreditsRequired: 160
                    }]
                }))
            }).catch(() => {
                setForm(p => ({
                    ...p,
                    offeredPrograms: [...p.offeredPrograms, {
                        program: prog,
                        subjects: [],
                        totalCreditsRequired: 160
                    }]
                }))
            })
        }
    }

    // Step 3 specific (Subjects per program)
    const addSubject = (progIdx) => {
        const newProgs = [...form.offeredPrograms]
        newProgs[progIdx].subjects.push({ name: '', credits: 3, prerequisites: [], mandatory: true })
        setForm(p => ({ ...p, offeredPrograms: newProgs }))
    }
    const updateSubject = (progIdx, subIdx, field, val) => {
        const newProgs = [...form.offeredPrograms]
        newProgs[progIdx].subjects[subIdx][field] = val
        setForm(p => ({ ...p, offeredPrograms: newProgs }))
    }
    const removeSubject = (progIdx, subIdx) => {
        const newProgs = [...form.offeredPrograms]
        newProgs[progIdx].subjects = newProgs[progIdx].subjects.filter((_, i) => i !== subIdx)
        setForm(p => ({ ...p, offeredPrograms: newProgs }))
    }

    // Step 3 specific
    const renderStepContent = () => {
        switch (step) {
            case 1: return (
                <div className="space-y-8 animate-fadeIn">
                    <h2 className="text-2xl font-bold text-gray-900">Initialize New Academic Batch</h2>
                    <p className="text-gray-500 text-sm -mt-6">Configure the core parameters for a new cohort of students.</p>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            Batch Parameters
                        </h3>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Batch Name / Year Label</label>
                                <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="e.g. Batch of 2026" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Start Year (Admission Year)</label>
                                <input type="number" name="startYear" value={form.startYear} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Cycle Duration (Years)</label>
                                <div className="flex items-center gap-3">
                                    <input type="number" name="duration" value={form.duration} onChange={handleChange} className="w-24 border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                                    <span className="text-sm text-gray-500">Years</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Intake Capacity (Global)</label>
                                <input type="number" name="intakeCapacity" value={form.intakeCapacity} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="e.g. 600" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Expected Graduation Year</label>
                                <input type="number" disabled value={parseInt(form.startYear || 0) + parseInt(form.duration || 0)} className="w-full border border-gray-200 bg-gray-50 rounded-lg p-2.5 text-gray-500" />
                            </div>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mt-8">
                            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            Administrative Notes
                        </h3>
                        <div>
                            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none text-gray-900" placeholder="Enter any specific notes for this batch cohort..." />
                        </div>
                    </div>
                </div>
            )
            case 2: return (
                <div className="space-y-8 animate-fadeIn">
                    <h2 className="text-2xl font-bold text-gray-900">Program Portfolio Selection</h2>
                    <p className="text-gray-500 text-sm -mt-6">Select the academic programs that will be offered under this batch.</p>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                            {availablePrograms.map(prog => {
                                const isSelected = form.offeredPrograms.find(op => op.program.id === prog.id)
                                return (
                                    <button 
                                        key={prog.id} 
                                        onClick={() => toggleProgram(prog)} 
                                        className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${isSelected ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-600/10' : 'border-gray-200 hover:border-gray-300'}`}
                                    >
                                        <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                                            {isSelected && <CheckIcon />}
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-gray-900">{prog.name}</div>
                                            <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">{prog.code}</div>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                        {form.offeredPrograms.length === 0 && (
                            <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg flex items-center gap-3 text-amber-700 text-sm">
                                <AlertIcon />
                                Please select at least one program to continue.
                            </div>
                        )}
                    </div>
                </div>
            )
            case 3: return (
                <div className="space-y-8 animate-fadeIn">
                    <div className="flex justify-between items-end">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Per-Program Course Mapping</h2>
                            <p className="text-gray-500 text-sm">Configure mandatory subjects and credit requirements for each program.</p>
                        </div>
                    </div>

                    {form.offeredPrograms.length > 0 ? (
                        <>
                            {/* Program Tabs */}
                            <div className="flex gap-2 border-b border-gray-200 overflow-x-auto pb-0">
                                {form.offeredPrograms.map((op, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveProgramIdx(idx)}
                                        className={`px-6 py-3 text-sm font-bold transition-all border-b-2 whitespace-nowrap ${activeProgramIdx === idx ? 'border-blue-600 text-blue-600 bg-blue-50/30' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                                    >
                                        {op.program.name}
                                    </button>
                                ))}
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                                    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                        Subjects for {form.offeredPrograms[activeProgramIdx].program.name}
                                    </h3>
                                    <div className="flex items-center gap-4">
                                        <div className="text-xs font-bold text-gray-500 uppercase">
                                            Total Credits: <span className="text-blue-600 text-sm">{form.offeredPrograms[activeProgramIdx].subjects.reduce((sum, s) => sum + (s.credits || 0), 0)}</span> / 160
                                        </div>
                                        <button onClick={() => addSubject(activeProgramIdx)} className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 hover:bg-blue-700 transition-colors shadow-sm">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                            Add Subject
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                    <table className="w-full text-left text-sm text-gray-600">
                                        <thead className="sticky top-0 bg-white z-10 shadow-sm shadow-gray-100">
                                            <tr className="uppercase text-[10px] text-gray-400 font-extrabold border-b border-gray-100">
                                                <th className="pb-3 pt-2 pl-2">Subject Name</th>
                                                <th className="pb-3 pt-2 w-24">Credits</th>
                                                <th className="pb-3 pt-2 w-32">Type</th>
                                                <th className="pb-3 pt-2 w-12 text-center"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {form.offeredPrograms[activeProgramIdx].subjects.map((s, sIdx) => (
                                                <tr key={sIdx} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="py-2.5 pr-4 pl-2">
                                                        <input 
                                                            type="text" 
                                                            value={s.name} 
                                                            onChange={e => updateSubject(activeProgramIdx, sIdx, 'name', e.target.value)} 
                                                            placeholder="e.g. Data Structures" 
                                                            className="w-full bg-transparent border-0 outline-none text-gray-900 font-semibold placeholder-gray-300 focus:ring-1 focus:ring-blue-100 rounded px-1" 
                                                        />
                                                    </td>
                                                    <td className="py-2.5 pr-4">
                                                        <input 
                                                            type="number" 
                                                            value={s.credits} 
                                                            onChange={e => updateSubject(activeProgramIdx, sIdx, 'credits', parseInt(e.target.value) || 0)} 
                                                            className="w-16 border-gray-200 border rounded-lg p-1.5 text-center outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-900 font-bold" 
                                                        />
                                                    </td>
                                                    <td className="py-2.5 pr-4">
                                                        <button 
                                                            onClick={() => updateSubject(activeProgramIdx, sIdx, 'mandatory', !s.mandatory)} 
                                                            className={`px-3 py-1 text-[10px] uppercase tracking-widest font-black rounded-full transition-all ${s.mandatory ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}
                                                        >
                                                            {s.mandatory ? 'Mandatory' : 'Elective'}
                                                        </button>
                                                    </td>
                                                    <td className="py-2.5 text-center">
                                                        <button onClick={() => removeSubject(activeProgramIdx, sIdx)} className="text-gray-300 hover:text-red-500 transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {form.offeredPrograms[activeProgramIdx].subjects.length === 0 && (
                                                <tr>
                                                    <td colSpan={4} className="py-12 text-center text-gray-400 italic font-medium">No subjects added. Click 'Add Subject' to proceed.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-dashed border-gray-300 p-20 text-center space-y-4">
                            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-gray-400">
                                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">No Programs Selected</h3>
                            <p className="text-gray-500 text-sm max-w-xs mx-auto">Go back to the previous step and select academic programs to map courses for them.</p>
                            <button onClick={() => setStep(2)} className="text-blue-600 font-bold hover:underline">Return to Program Selection</button>
                        </div>
                    )}
                </div>
            )
            case 4: return (
                <div className="space-y-8 animate-fadeIn flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 space-y-6">
                        <h2 className="text-2xl font-bold text-gray-900">Admission Rules & Eligibility</h2>
                        <p className="text-gray-500 text-sm -mt-4">Define the core parameters and academic requirements for this batch intake.</p>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 border-b pb-4">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                Intake Rules
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Seat Capacity</label>
                                    <input type="number" name="seatCapacity" value={form.seatCapacity} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="120" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Waitlist Capacity</label>
                                    <input type="number" name="waitlistCapacity" value={form.waitlistCapacity} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="30" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 border-b pb-4">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                Eligibility Criteria
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Academic Eligibility (%)</label>
                                    <input type="number" name="minAcademicCutoff" value={form.minAcademicCutoff || 60} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="60" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Required Entrance Exam</label>
                                    <select name="entranceExam" value={form.entranceExam} onChange={handleChange} className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900">
                                        <option value="SAT Advanced">SAT Advanced</option>
                                        <option value="University Entry Test">University Entry Test</option>
                                        <option value="None">None</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-6">
                                <div className="flex justify-between text-sm font-semibold text-blue-800 mb-2">
                                    <span>Entrance Exam Weightage</span>
                                    <span>{form.examWeightage}% Exam / {100 - form.examWeightage}% Academic</span>
                                </div>
                                <input type="range" name="examWeightage" min="0" max="100" value={form.examWeightage} onChange={handleChange} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                            </div>
                        </div>

                        </div>
                    </div>
                )

            case 5: return (
                <div className="space-y-8 animate-fadeIn flex flex-col lg:flex-row gap-8">
                    <div className="flex-1 space-y-6">
                        <h2 className="text-2xl font-bold text-gray-900">Financial Policy & Fee Setup</h2>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 border-b pb-4">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                Global Fee Structure
                            </h3>
                            <div className="grid grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Tuition Fee <span className="text-gray-400 font-normal text-xs">(Annual)</span></label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400">₹</span>
                                        <input type="number" name="tuitionFee" value={form.tuitionFee} onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="12500" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Registration Fee <span className="text-gray-400 font-normal text-xs">(One-time)</span></label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400">₹</span>
                                        <input type="number" name="registrationFee" value={form.registrationFee} onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="500" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Semester Fee <span className="text-gray-400 font-normal text-xs">(Per Sem)</span></label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400">₹</span>
                                        <input type="number" name="semesterFee" value={form.semesterFee} onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" placeholder="750" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 border-b pb-4">
                                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                Fine Rules
                            </h3>
                            <div className="grid grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Late Fee Penalty</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400">₹</span>
                                        <input type="number" name="lateFee" value={form.lateFee} onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Daily</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Attendance Shortage</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400">₹</span>
                                        <input type="number" name="attendanceShortage" value={form.attendanceShortage} onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">If attendance &lt; 75%</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Library Dues</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-400">₹</span>
                                        <input type="number" name="libraryDues" value={form.libraryDues} onChange={handleChange} className="w-full border border-gray-300 rounded-lg py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-blue-500 text-gray-900" />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Per book/per day</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-80 hidden lg:block space-y-6">
                        <div className="bg-blue-600 rounded-xl shadow-lg border border-blue-700 text-white overflow-hidden">
                            <div className="p-5 border-b border-blue-500/50 bg-blue-700/50">
                                <h3 className="font-bold text-sm tracking-wide">Financial Dashboard Preview</h3>
                            </div>
                            <div className="bg-white p-5 text-gray-900 border-t-4 border-amber-400">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-xs font-semibold text-gray-500 uppercase">Intake Capacity</span>
                                    <span className="font-bold text-sm bg-gray-100 px-2 py-0.5 rounded text-gray-700">{form.seatCapacity || 0} Students</span>
                                </div>
                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-sm"><span className="text-gray-500">Tuition (Annual)</span><span className="font-semibold">₹{parseInt(form.tuitionFee || 0).toLocaleString()}</span></div>
                                    <div className="flex justify-between text-sm"><span className="text-gray-500">Registration</span><span className="font-semibold">₹{parseInt(form.registrationFee || 0).toLocaleString()}</span></div>
                                    <div className="flex justify-between text-sm"><span className="text-gray-500">Semester Services</span><span className="font-semibold">₹{(parseInt(form.semesterFee || 0) * 2).toLocaleString()}</span></div>
                                    <div className="pt-3 border-t flex justify-between font-bold text-gray-900"><span className="text-sm">Total per Student</span><span>₹{(parseInt(form.tuitionFee || 0) + parseInt(form.registrationFee || 0) + parseInt(form.semesterFee || 0) * 2).toLocaleString()}</span></div>
                                </div>
                                <div className="bg-blue-50 p-4 rounded-lg text-center border border-blue-100">
                                    <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Estimated Revenue</div>
                                    <div className="text-2xl font-extrabold text-blue-900">₹{((parseInt(form.tuitionFee || 0) + parseInt(form.registrationFee || 0) + parseInt(form.semesterFee || 0) * 2) * parseInt(form.seatCapacity || 0)).toLocaleString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )
            case 6: return (
                <div className="space-y-6 animate-fadeIn">
                    <div className="text-center max-w-2xl mx-auto mb-10">
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Review & Initialize Academic Batch</h2>
                        <p className="text-gray-500">Final verification stage. Please audit all configurations before finalizing.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 relative">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden group hover:border-blue-300 transition-colors">
                            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5 flex justify-between items-center">
                                <span className="flex items-center gap-2"><svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Batch Info</span>
                                <button onClick={() => setStep(1)} className="text-blue-600 hover:text-blue-800 opacity-0 group-hover:opacity-100 transition-opacity"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Name</span><span className="font-semibold text-gray-900">{form.name || '-'}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Cycle</span><span className="font-semibold text-gray-900">{form.startYear} - {form.startYear + form.duration}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Global Capacity</span><span className="font-semibold text-gray-900">{form.intakeCapacity}</span></div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden group hover:border-blue-300 transition-colors col-span-2">
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5 flex justify-between items-center">
                                <span className="flex items-center gap-2"><svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422A12.083 12.083 0 0121 21H3a12.083 12.083 0 012.84-10.422L12 14z" /></svg> Offered Programs & Courses</span>
                                <button onClick={() => setStep(2)} className="text-blue-600 hover:text-blue-800 opacity-0 group-hover:opacity-100 transition-opacity"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                {form.offeredPrograms.map((op, idx) => (
                                    <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <div className="font-bold text-gray-900 text-sm">{op.program.name}</div>
                                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                                            <span>{op.subjects.length} Subjects</span>
                                            <span>{op.subjects.reduce((sum, s) => sum + (s.credits || 0), 0)} Credits</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden group hover:border-blue-300 transition-colors">
                            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5 flex justify-between items-center">
                                <span className="flex items-center gap-2"><svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> Admission Rules</span>
                                <button onClick={() => setStep(4)} className="text-blue-600 hover:text-blue-800 opacity-0 group-hover:opacity-100 transition-opacity"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Cutoff</span><span className="font-semibold text-gray-900">{form.minAcademicCutoff}%</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Weightage</span><span className="font-semibold text-gray-900">{form.examWeightage}% Exam</span></div>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden group hover:border-blue-300 transition-colors">
                            <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-5 flex justify-between items-center">
                                <span className="flex items-center gap-2"><svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Financial Policies</span>
                                <button onClick={() => setStep(5)} className="text-blue-600 hover:text-blue-800 opacity-0 group-hover:opacity-100 transition-opacity"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Tuition (Annual)</span><span className="font-semibold text-gray-900">₹{form.tuitionFee}</span></div>
                                <div className="flex justify-between"><span className="text-gray-500">Fees</span><span className="font-semibold text-gray-900">₹{parseInt(form.registrationFee || 0) + parseInt(form.semesterFee || 0) * 2}</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 p-5 rounded-xl flex items-start gap-4">
                        <AlertIcon className="text-amber-600 shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-bold text-amber-900 text-sm tracking-wide">CRITICAL SYSTEM WARNING</h4>
                            <p className="text-amber-800 text-sm mt-1">Once initialized, batch rules, credit structures, and admission weightages cannot be modified. This action commits the batch to the central registrar database.</p>
                        </div>
                    </div>
                </div>
            )
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Top Bar */}
            <div className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10 flex items-center justify-between shadow-sm shadow-gray-100/50">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/admin/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                            <span className="bg-blue-600 text-white p-1.5 rounded-lg shadow-sm">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            </span>
                            Batch Creation Wizard
                        </h1>
                    </div>
                </div>

                {/* Stepper indicator */}
                <div className="flex items-center gap-8 hidden md:flex">
                    {steps.map((s, i) => (
                        <div key={s.num} className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300
                                ${step === s.num ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-200/50' :
                                    step > s.num ? 'border-green-500 bg-green-500 text-white' :
                                        'border-gray-200 text-gray-400 bg-white'}`}
                            >
                                {step > s.num ? <CheckIcon /> : s.num}
                            </div>
                            <span className={`text-sm font-medium ${step === s.num ? 'text-blue-900' : step > s.num ? 'text-gray-800' : 'text-gray-400'}`}>
                                {s.label}
                            </span>
                            {i < steps.length - 1 && <div className={`w-12 h-0.5 ${step > s.num ? 'bg-green-500' : 'bg-gray-200'}`}></div>}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-5xl mx-auto px-6 py-10">
                {renderStepContent()}
            </div>

            {/* Bottom Navigation Bar */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 px-8 flex justify-between items-center shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] z-10 transition-transform">
                <div>
                    {step > 1 && (
                        <button onClick={() => setStep(step - 1)} className="px-6 py-3 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                            Back
                        </button>
                    )}
                </div>
                <div className="flex gap-4 items-center">
                    <span className="text-sm text-gray-400 mr-2">Step {step} of 6</span>
                    <button onClick={() => handleSaveDraft()} disabled={loading} className="px-6 py-3 font-semibold text-gray-600 hover:text-gray-900 transition-colors disabled:opacity-50">
                        {loading ? 'Saving...' : 'Save as Draft'}
                    </button>
                    {step < 6 ? (
                        <button onClick={() => {
                            if (step === 1) {
                                const err = validateStep1();
                                if (err) { alert(err); return; }
                            }
                            handleSaveDraft(step + 1);
                        }} disabled={loading} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 disabled:opacity-50 group">
                            Continue to {steps[step].label}
                            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                        </button>
                    ) : (
                        <button onClick={handleInitialize} disabled={loading} className="px-10 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 text-lg disabled:opacity-50 hover:-translate-y-0.5">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            {loading ? (form.status === 'DRAFT' || !form.status ? 'Initializing...' : 'Updating...') : (form.status === 'DRAFT' || !form.status ? 'Initialize Academic Batch' : 'Update Academic Batch')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
