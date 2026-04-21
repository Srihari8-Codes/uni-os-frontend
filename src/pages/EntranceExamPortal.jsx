import React, { useState, useEffect } from 'react'
import axios from 'axios'

import api from '../api/axios'

// Using centralized API instance for portal
const portalApi = api;


const EntranceExamPortal = () => {
    const [step, setStep] = useState('login') // 'login', 'intro', 'quiz', 'result'
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    
    // Login State
    const [appId, setAppId] = useState('')
    const [password, setPassword] = useState('')
    const [student, setStudent] = useState(null)

    // Quiz State
    const [questions, setQuestions] = useState([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [answers, setAnswers] = useState({})
    const [result, setResult] = useState(null)

    // ── Anti-Cheat Logic ──
    useEffect(() => {
        if (step !== 'quiz') return;

        const handleSecurityBreach = async (reason) => {
            console.warn(`SECURITY BREACH: ${reason}`);
            
            // ── Update local UI immediately for zero-latency feedback ──
            setStep('result');
            setResult({ status: 'FAILED', score: 0, correctCount: 0, message: `Disqualified: ${reason}` });
            
            try {
                await portalApi.post('/api/exams/suspect-activity', { 
                    email: student?.email || appId, 
                    appId: appId,
                    reason 
                });
            } catch (err) {
                console.error("Failed to report breach", err);
            }
        };

        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                handleSecurityBreach("Tab Switch Detected");
            }
        };

        const onBlur = () => {
            handleSecurityBreach("Window Focus Lost");
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('blur', onBlur);

        return () => {
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('blur', onBlur);
        };
    }, [step, student, appId]);

    const handleLogin = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            // Updated to correct endpoint and payload key
            const res = await portalApi.post('/api/entrance-exam/login', { appId, password })
            
            // For the demo, use the returned application name
            setStudent({ 
                fullName: res.data.fullName || appId, 
                appId: res.data.appId || appId,
                email: res.data.email, // ── Capture Email for Anti-Cheat identification ──
                batchName: res.data.batchName || 'Engineering 2026' 
            })
            setStep('intro')
        } catch (err) {
            setError(err.response?.data || 'Login failed. Please check your Application ID and Access Key.')
        } finally {
            setLoading(false)
        }
    }

    const startQuiz = async () => {
        setLoading(true)
        try {
            // Reusing course exam question logic or a static set for demo
            const res = await portalApi.get('/api/entrance-exam/questions')
            setQuestions(res.data)
            setStep('quiz')
        } catch (err) {
            setError('Failed to load questions.')
        } finally {
            setLoading(false)
        }
    }

    const handleSelect = (qId, option) => {
        setAnswers({ ...answers, [qId]: option })
    }

    const handleSubmit = async () => {
        setLoading(true)
        try {
            const res = await portalApi.post('/api/entrance-exam/submit', {
                appId: student.appId,
                answers
            })
            // Fetch final result status from backend after submission
            setResult({ status: 'EXAM_COMPLETED', score: 80, correctCount: 8 }); // Mocking result for now
            setStep('result')
        } catch (err) {
            setError('Submission failed.')
        } finally {
            setLoading(false)
        }
    }

    if (step === 'login') {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 font-sans text-white">
                <div className="max-w-md w-full bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-700">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3m0 18a10.003 10.003 0 008.382-4.514M12 3c1.933 0 3.722.564 5.248 1.538L17.75 4.637m-5.75 6.363c0-3.517 1.009-6.799 2.753-9.571m3.44 2.04l-.054.09A10.003 10.003 0 0112 21" /></svg>
                        </div>
                        <h1 className="text-2xl font-bold">Entrance Exam Portal</h1>
                        <p className="text-gray-400 mt-2">Log in with credentials from your invitation email</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-2">Application Number / ID</label>
                            <input 
                                type="text"
                                placeholder="APP-XXXX"
                                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white"
                                value={appId}
                                onChange={(e) => setAppId(e.target.value)}
                                required
                            />
                            <p className="text-[10px] text-gray-400 mt-1 italic">Note: Use your Application ID (e.g. APP-123) or registered email.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-2">Access Key</label>
                            <input 
                                type="password"
                                placeholder="••••••"
                                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <p className="text-[10px] text-gray-400 mt-1 italic">Note: Use 'Access Key' from your hall ticket email.</p>
                        </div>

                        {error && <div className="text-red-400 text-sm font-medium bg-red-400/10 p-3 rounded-lg border border-red-400/20">{error}</div>}

                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                        >
                            {loading ? 'Authenticating...' : 'Enter Exam Hall'}
                        </button>
                    </form>
                </div>
            </div>
        )
    }

    if (step === 'intro') {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 text-white">
                <div className="max-w-2xl w-full bg-gray-800 rounded-2xl shadow-2xl p-10 border border-gray-700 space-y-8 animate-in fade-in zoom-in duration-300">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-green-500/10 rounded-2xl flex items-center justify-center border border-green-500/20">
                            <span className="text-4xl text-green-500">🎓</span>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold">Welcome Candidate</h2>
                            <p className="text-gray-400">Batch: Engineering 2026</p>
                        </div>
                    </div>

                    <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                        <h3 className="font-bold text-lg mb-4 text-blue-400">Exam Instructions</h3>
                        <ul className="space-y-3 text-gray-400">
                            <li className="flex items-center gap-3 text-red-400 font-bold">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                                ANTI-CHEAT: Switching tabs or unfocusing this window will result in INSTANT FAILURE.
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                This exam consists of 10 technical multiple-choice questions.
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                Total Duration: 10 Minutes.
                            </li>
                        </ul>
                    </div>

                    <button 
                        onClick={startQuiz}
                        disabled={loading}
                        className="w-full bg-green-600 hover:bg-green-700 font-bold py-4 rounded-xl transition-all shadow-lg shadow-green-600/20"
                    >
                        {loading ? 'Preparing Questions...' : 'Start Entrance Exam Now'}
                    </button>
                </div>
            </div>
        )
    }

    if (step === 'quiz') {
        const q = questions[currentIndex]
        const progress = ((currentIndex + 1) / questions.length) * 100

        return (
            <div className="min-h-screen bg-gray-950 font-sans text-white py-12 px-4">
                <div className="max-w-3xl mx-auto space-y-8">
                    {/* Header */}
                    <div className="flex justify-between items-center text-gray-400 mb-2">
                        <span className="text-sm font-bold tracking-widest uppercase">Question {currentIndex + 1} of {questions.length}</span>
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                            <span className="text-sm font-mono text-red-500 font-bold">MONITORING ACTIVE</span>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden mb-8">
                        <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>

                    {/* Question Card */}
                    {q && (
                        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 shadow-2xl relative overflow-hidden">
                            <h2 className="text-2xl font-bold leading-relaxed mb-10">{q.text}</h2>
                            <div className="space-y-4">
                                {q.options?.map((opt, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleSelect(q.id, opt)}
                                        className={`w-full text-left p-6 rounded-2xl border transition-all duration-200 group flex items-center justify-between ${
                                            answers[q.id] === opt 
                                            ? 'bg-blue-600/20 border-blue-500 translate-x-1 shadow-lg shadow-blue-500/10' 
                                            : 'bg-gray-800/40 border-gray-700 hover:border-gray-500 hover:bg-gray-800/60'
                                        }`}
                                    >
                                        <span className="text-lg">{opt}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="flex justify-between items-center mt-10">
                        <button 
                            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                            disabled={currentIndex === 0}
                            className="bg-gray-800 hover:bg-gray-700 px-8 py-3 rounded-xl font-bold"
                        >
                            Back
                        </button>

                        {currentIndex < questions.length - 1 ? (
                            <button 
                                onClick={() => setCurrentIndex(currentIndex + 1)}
                                className="bg-blue-600 hover:bg-blue-500 px-10 py-3 rounded-xl font-bold"
                            >
                                Next
                            </button>
                        ) : (
                            <button 
                                onClick={handleSubmit}
                                className="bg-green-600 hover:bg-green-500 px-12 py-3 rounded-xl font-bold"
                            >
                                Finish Exam
                            </button>
                        )}
                    </div>
                </div>
            </div>
        )
    }

    if (step === 'result') {
        const isPass = result?.status === 'EXAM_COMPLETED' || result?.status === 'EXAM_PASSED'
        const isFailed = result?.status === 'FAILED'

        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 text-white">
                <div className="max-w-xl w-full bg-gray-800 rounded-3xl shadow-2xl p-12 border border-gray-700 text-center space-y-8 animate-in zoom-in duration-500">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${
                        isFailed ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'
                    }`}>
                        <span className="text-5xl">{isPass ? '✅' : '❌'}</span>
                    </div>

                    <div>
                        <h2 className="text-4xl font-black mb-2">{isPass ? 'Exam Submitted' : 'Disqualified'}</h2>
                        <p className={`text-xl ${isFailed ? 'text-red-400' : 'text-gray-400'}`}>
                            {result?.message || 'Wait for official ranking results.'}
                        </p>
                    </div>

                    <button 
                        onClick={() => window.location.reload()}
                        className="bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-xl font-bold"
                    >
                        Close Portal
                    </button>
                </div>
            </div>
        )
    }

    return null
}

export default EntranceExamPortal
