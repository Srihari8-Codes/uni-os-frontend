import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'

// Icons
const SendIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
const PaperclipIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.414a4 4 0 00-5.656-5.656l-6.415 6.414a6 6 0 108.486 8.486L20.5 13" /></svg>
const RobotIcon = () => <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h.01M15 9h.01M8 13h8" /></svg>

export default function ConversationalAdmission() {
    const { batchCode, applicationId } = useParams()
    const navigate = useNavigate()
    const [messages, setMessages] = useState([
        { id: 1, role: 'assistant', text: "Hello! I'm your University Admission Assistant. I'll help you complete your application through this chat. To start, what is your full name?" }
    ])
    const [inputText, setInputText] = useState('')
    const [attachedFile, setAttachedFile] = useState(null)
    const [processingStep, setProcessingStep] = useState(null)
    const [state, setState] = useState({ progress: 0, currentStep: 'PERSONAL', isComplete: false })
    const [loading, setLoading] = useState(false)
    const scrollRef = useRef(null)
    const fileInputRef = useRef(null)

    useEffect(() => {
        // Fetch initial state from the state machine
        api.get(`/conversational-admissions/${applicationId}/state`)
            .then(res => {
                setState(res.data)
                if (res.data.isComplete) {
                    setMessages(prev => [...prev, { id: 'end', role: 'assistant', text: "Your application is already complete! You can head to the entrance exam portal." }])
                }
            })
            .catch(err => {
                console.error("Failed to fetch admission state", err)
            })
    }, [applicationId])

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleSend = async () => {
        if (!inputText.trim() && !attachedFile) return
        
        const messageText = inputText;
        const currentFile = attachedFile;
        const userMsg = { 
            id: Date.now(), 
            role: 'user', 
            text: currentFile ? `${messageText} 📎 (${currentFile.name})` : messageText 
        }
        
        setMessages(prev => [...prev, userMsg])
        setInputText('')
        setAttachedFile(null) // Clear attachment immediately from input field after sending
        setLoading(true)

        try {
            // STEP 1: If there's an attachment, upload it first
            if (currentFile) {
                setProcessingStep("Scanning and analyzing your document...")
                const base64 = await toBase64(currentFile);
                await api.post(`/conversational-admissions/${applicationId}/submit-field`, { 
                    fieldId: 'marksheet', 
                    value: base64,
                    fileName: currentFile.name 
                });
            }

            // STEP 2: Send the message to the AI agent
            setProcessingStep("Syncing with university state machine...")
            await new Promise(r => setTimeout(r, 800)); // Artificial delay for 'agentic feel'
            
            setProcessingStep("Calculating eligibility and next steps...")
            const res = await api.post(`/admission-chat/${applicationId}`, { message: messageText })
            
            setMessages(prev => [...prev, { 
                id: Date.now() + 1, 
                role: 'assistant', 
                text: res.data.reply,
                eligibility: res.data.eligibility 
            }])

            setState({
                progress: res.data.progress,
                isComplete: res.data.isComplete,
                eligibility: res.data.eligibility
            })

            if (res.data.isComplete) {
                const resultText = res.data.eligibility?.isEligible 
                    ? "Congratulations! You are eligible for admission. Please check your email for entrance exam details."
                    : "I've reviewed your details. Unfortunately, you don't meet the eligibility criteria at this time.";
                
                setMessages(prev => [...prev, { id: 'result', role: 'assistant', text: resultText }])
            }
        } catch (err) {
            console.error("Agent communication error:", err);
            setMessages(prev => [...prev, { id: 'err', role: 'assistant', text: "I'm having a bit of trouble reaching my knowledge base. Could you try saying that again?" }])
        } finally {
            setLoading(false)
            setProcessingStep(null)
        }
    }

    const toBase64 = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });

    const handleFileUpload = (event) => {
        const file = event.target.files[0]
        if (!file) return
        setAttachedFile(file)
        event.target.value = ''
    }

    return (
        <div className="flex flex-col h-screen bg-gray-50 font-sans">
            {/* Header with Progress */}
            <header className="bg-white border-b px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center border border-blue-100">
                        <RobotIcon />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 leading-tight">AI Admission Officer</h1>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Active Enrollment Phase</p>
                    </div>
                </div>

                <div className="flex-1 max-w-md w-full">
                    <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Application Progress</span>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">{Math.round(state.progress)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-100">
                        <div 
                            className="h-full bg-blue-600 transition-all duration-700 ease-out" 
                            style={{ width: `${state.progress}%` }}
                        ></div>
                    </div>
                </div>
                
                <div className="hidden md:flex items-center gap-2">
                    <button 
                        onClick={() => navigate(`/applicant/${batchCode}/dashboard`)}
                        className="text-xs font-bold text-gray-600 hover:text-blue-600 border border-gray-200 hover:border-blue-200 bg-white hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all"
                    >
                        Dashboard
                    </button>
                    <button 
                        onClick={() => navigate(`/apply/${batchCode}`)}
                        className="text-xs font-bold text-white border border-blue-600 bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-all shadow-sm flex items-center gap-1.5"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                        New Application
                    </button>
                    <button 
                        onClick={() => navigate(`/apply/${batchCode}/form`)}
                        className="text-xs font-bold text-gray-500 hover:text-blue-600 border border-gray-200 hover:border-blue-200 bg-gray-50 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all ml-2"
                    >
                        Switch to Standard Form
                    </button>
                </div>
            </header>

            {/* Chat Body */}
            <main className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                <div className="max-w-3xl mx-auto space-y-6">
                    {messages.map(m => (
                        <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                            <div className={`flex gap-3 max-w-[80%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                {m.role === 'assistant' && (
                                    <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold">AI</div>
                                )}
                                
                                {m.isPremiumLoading ? (
                                    <div className={`p-4 rounded-2xl shadow-sm text-sm text-blue-900 border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-tl-none flex items-center gap-3 animate-pulse`}>
                                        <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                        <span className="font-medium tracking-tight font-sans">{m.text}</span>
                                    </div>
                                ) : (
                                    <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                                        m.role === 'user' 
                                        ? 'bg-blue-600 text-white rounded-tr-none' 
                                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                    }`}>
                                        {m.text}
                                        
                                        {/* Eligibility Card if present */}
                                        {m.eligibility && (
                                            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-900">
                                                <h4 className="text-xs font-bold uppercase tracking-tight mb-2">Eligibility Report</h4>
                                                <div className="space-y-1">
                                                    {Object.entries(m.eligibility.checks).map(([key, val]) => (
                                                        <div key={key} className="flex justify-between text-[11px] gap-2">
                                                            <span className="capitalize font-medium shrink-0">{key}:</span>
                                                            <span className="font-bold text-right">{val}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex justify-start">
                            <div className="flex flex-col gap-2 bg-gradient-to-br from-blue-50 to-white border border-blue-100 p-4 rounded-2xl rounded-tl-none shadow-sm animate-pulse min-w-[200px]">
                                <div className="flex items-center gap-2 text-blue-700">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    <span className="text-xs font-bold uppercase tracking-wider">AI Processing</span>
                                </div>
                                <p className="text-xs text-blue-900 font-medium">{processingStep || "Thinking..."}</p>
                            </div>
                        </div>
                    )}
                    <div ref={scrollRef}></div>
                </div>
            </main>

            {/* Input Footer */}
            <footer className="p-6 bg-white border-t">
                <div className="max-w-3xl mx-auto space-y-4">
                    {/* Attachment Chip */}
                    {attachedFile && (
                        <div className="flex animate-in slide-in-from-bottom-2 duration-300">
                            <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5 flex items-center gap-2 group">
                                <PaperclipIcon />
                                <span className="text-xs font-bold text-blue-700 truncate max-w-[200px]">{attachedFile.name}</span>
                                <button 
                                    onClick={() => setAttachedFile(null)}
                                    className="ml-2 text-blue-300 hover:text-red-500 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="relative">
                        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3 transition-all focus-within:ring-4 focus-within:ring-blue-50 focus-within:border-blue-300">
                            <input 
                                type="file" 
                                accept="application/pdf,image/*" 
                                className="hidden" 
                                ref={fileInputRef} 
                                onChange={handleFileUpload} 
                            />
                            <button 
                                className={`transition-colors ${attachedFile ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}`} 
                                title="Upload Document"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={loading || state.isComplete || !!attachedFile}
                            >
                                <PaperclipIcon />
                            </button>
                            <input 
                                type="text" 
                                placeholder={state.isComplete ? "Ask any further questions..." : "Type your message..."}
                                className="flex-1 bg-transparent border-none outline-none text-sm text-gray-900 placeholder:text-gray-400"
                                value={inputText}
                                onChange={e => setInputText(e.target.value)}
                                onKeyPress={e => e.key === 'Enter' && handleSend()}
                                disabled={loading}
                            />
                            <button 
                                onClick={handleSend}
                                disabled={loading || (!inputText.trim() && !attachedFile)}
                                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl transition-all disabled:opacity-30 disabled:grayscale"
                            >
                                <SendIcon />
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col items-center gap-1 mt-3">
                    <p className="text-center text-[10px] text-red-500 font-bold uppercase tracking-wide">
                        ⚠️ Important: Ensure the marks you enter exactly match your uploaded marksheet. Mismatches will result in automatic ineligibility.
                    </p>
                    <p className="text-center text-[10px] text-gray-400 font-medium mt-1 mb-2">
                        University OS Admission Bot powered by Advanced LLM Orchestration
                    </p>
                </div>
            </footer>
        </div>
    )
}
