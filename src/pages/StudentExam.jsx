import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'

export default function StudentExam() {
    const { offeringId } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [state, setState] = useState('loading') // loading | ready | submitted | error | already_submitted
    const [examData, setExamData] = useState(null)
    const [answers, setAnswers] = useState({})
    const [result, setResult] = useState(null)
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [timeLeft, setTimeLeft] = useState(30 * 60) // 30 minute timer

    useEffect(() => {
        if (!user) { navigate('/login'); return }
        fetchQuestions()
    }, [offeringId])

    useEffect(() => {
        if (state !== 'ready') return
        const timer = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) { clearInterval(timer); handleSubmit(true); return 0 }
                return t - 1
            })
        }, 1000)
        return () => clearInterval(timer)
    }, [state])

    const fetchQuestions = async () => {
        try {
            setState('loading')
            const res = await api.get(`/api/course-exams/questions/${offeringId}`)
            setExamData(res.data)
            setState('ready')
        } catch (err) {
            const msg = err.response?.data?.error || err.message
            if (err.response?.data?.submitted) {
                setState('already_submitted')
            } else {
                setError(msg)
                setState('error')
            }
        }
    }

    const handleSubmit = async (autoSubmit = false) => {
        if (submitting) return
        if (!autoSubmit && Object.keys(answers).length < (examData?.questions?.length || 0)) {
            if (!window.confirm('You have unanswered questions. Submit anyway?')) return
        }
        setSubmitting(true)
        try {
            const res = await api.post(`/api/course-exams/submit/${offeringId}`, { answers })
            setResult(res.data)
            setState('submitted')
        } catch (err) {
            setError(err.response?.data?.error || 'Submission failed.')
            setState('error')
        } finally {
            setSubmitting(false)
        }
    }

    const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

    /* ── Loading ── */
    if (state === 'loading') return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4 text-white">
                <div className="w-12 h-12 border-4 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                <p className="text-blue-200 font-medium">Loading your exam…</p>
            </div>
        </div>
    )

    /* ── Error ── */
    if (state === 'error') return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-center p-6">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-10 max-w-md text-center text-white">
                <div className="text-5xl mb-4">⚠️</div>
                <h2 className="text-xl font-bold mb-2">Cannot Access Exam</h2>
                <p className="text-blue-200 text-sm mb-6">{error}</p>
                <button onClick={() => navigate('/student/dashboard')}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2.5 rounded-xl transition">
                    Back to Dashboard
                </button>
            </div>
        </div>
    )

    /* ── Already Submitted ── */
    if (state === 'already_submitted') return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-center p-6">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-10 max-w-md text-center text-white">
                <div className="text-5xl mb-4">✅</div>
                <h2 className="text-xl font-bold mb-2">Already Submitted</h2>
                <p className="text-blue-200 text-sm mb-6">You have already submitted this exam. Results will be processed by the admin.</p>
                <button onClick={() => navigate('/student/dashboard')}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2.5 rounded-xl transition">
                    Back to Dashboard
                </button>
            </div>
        </div>
    )

    /* ── Result ── */
    if (state === 'submitted' && result) {
        const passed = result.passed
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-center p-6">
                <div className={`bg-white/10 backdrop-blur-md border rounded-2xl p-10 max-w-md w-full text-center text-white
                    ${passed ? 'border-emerald-400/40' : 'border-red-400/40'}`}>
                    <div className="text-6xl mb-4">{passed ? '🎉' : '😔'}</div>
                    <h2 className={`text-2xl font-extrabold mb-1 ${passed ? 'text-emerald-300' : 'text-red-300'}`}>
                        {passed ? 'You Passed!' : 'Better Luck Next Time'}
                    </h2>
                    <p className="text-blue-200 text-sm mb-6">{result.message}</p>
                    <div className="bg-white/10 rounded-xl p-5 mb-6 grid grid-cols-3 gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-extrabold">{result.score}</div>
                            <div className="text-[11px] text-blue-300 mt-1">Score</div>
                        </div>
                        <div className="text-center border-x border-white/10">
                            <div className="text-2xl font-extrabold text-emerald-300">{result.correct}</div>
                            <div className="text-[11px] text-blue-300 mt-1">Correct</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-extrabold">{result.total}</div>
                            <div className="text-[11px] text-blue-300 mt-1">Total</div>
                        </div>
                    </div>
                    {!passed && (
                        <p className="text-xs text-blue-300 mb-4 italic">
                            Under the no-arrear policy, you'll need to retake this subject. Your enrollment will be reset after admin processes results.
                        </p>
                    )}
                    <button onClick={() => navigate('/student/dashboard')}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition">
                        Back to Dashboard
                    </button>
                </div>
            </div>
        )
    }

    /* ── Exam Interface ── */
    const questions = examData?.questions || []
    const answered = Object.keys(answers).length
    const urgent = timeLeft < 300

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 font-sans">
            {/* Header */}
            <div className={`sticky top-0 z-20 backdrop-blur-md border-b px-6 py-3 flex items-center justify-between
                ${urgent ? 'bg-red-950/80 border-red-500/30' : 'bg-slate-900/80 border-white/10'}`}>
                <div>
                    <div className="text-white font-extrabold text-base">{examData?.subjectName}</div>
                    <div className="text-blue-300 text-xs">{examData?.room} · {examData?.examDate}</div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-center">
                        <div className={`text-sm font-bold ${answered === questions.length ? 'text-emerald-400' : 'text-blue-300'}`}>
                            {answered}/{questions.length} answered
                        </div>
                    </div>
                    <div className={`text-xl font-mono font-extrabold px-4 py-1.5 rounded-xl border
                        ${urgent ? 'text-red-400 border-red-500/40 bg-red-950/60 animate-pulse' : 'text-white border-white/20 bg-white/10'}`}>
                        ⏱ {formatTime(timeLeft)}
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
                {/* Question navigator */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <div className="text-xs text-blue-300 font-semibold mb-3 uppercase tracking-widest">Question Navigator</div>
                    <div className="flex flex-wrap gap-2">
                        {questions.map((q, i) => (
                            <button key={q.id} onClick={() => document.getElementById(`q-${q.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                                className={`w-9 h-9 rounded-lg text-xs font-bold transition
                                    ${answers[String(q.id)] ? 'bg-emerald-500 text-white' : 'bg-white/10 text-blue-200 hover:bg-white/20'}`}>
                                {i + 1}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Questions */}
                {questions.map((q, idx) => (
                    <div key={q.id} id={`q-${q.id}`} className={`bg-white/5 backdrop-blur border rounded-2xl p-6 transition
                        ${answers[String(q.id)] ? 'border-emerald-500/30' : 'border-white/10'}`}>
                        <div className="flex items-start gap-3 mb-5">
                            <span className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-xs font-extrabold text-white">
                                Q{idx + 1}
                            </span>
                            <p className="text-white font-medium text-sm leading-relaxed pt-1">{q.questionText}</p>
                        </div>
                        <div className="space-y-2.5">
                            {['A', 'B', 'C', 'D'].map(opt => {
                                const text = q[`option${opt}`]
                                const chosen = answers[String(q.id)] === opt
                                return (
                                    <button key={opt} onClick={() => setAnswers(a => ({ ...a, [String(q.id)]: opt }))}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left text-sm transition
                                            ${chosen
                                                ? 'bg-blue-600/30 border-blue-500 text-white font-semibold'
                                                : 'bg-white/5 border-white/10 text-blue-100 hover:bg-white/10'}`}>
                                        <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold
                                            ${chosen ? 'bg-blue-500 text-white' : 'bg-white/10 text-blue-300'}`}>
                                            {opt}
                                        </span>
                                        {text}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                ))}

                {/* Submit Button */}
                <div className="sticky bottom-4 flex justify-center">
                    <button
                        onClick={() => handleSubmit(false)}
                        disabled={submitting}
                        className="bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-extrabold px-12 py-4 rounded-2xl shadow-2xl shadow-blue-900/60 transition flex items-center gap-3 text-base">
                        {submitting ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '🚀'}
                        {submitting ? 'Submitting…' : `Submit Exam (${answered}/${questions.length} answered)`}
                    </button>
                </div>
            </div>
        </div>
    )
}
