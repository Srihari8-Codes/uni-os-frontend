import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import loginHero from '../assets/login-hero.png'

export default function Login() {
    const navigate = useNavigate()
    const { login } = useAuth()

    const [form, setForm] = useState({ email: '', password: '' })
    const [showPass, setShowPass] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

    const doLogin = async (email, password) => {
        setLoading(true)
        setError('')
        try {
            const user = await login(email, password)
            const role = user.role
            const universityId = user.universityId
            
            if (role === 'ADMIN') return navigate('/admin/dashboard')
            if (role === 'FACULTY') return navigate('/faculty/dashboard')
            if (role === 'STUDENT') return navigate('/student/dashboard')
            if (role === 'COUNSELOR') {
                 if (!universityId) return navigate('/join-university');
                 return navigate('/counselor');
            }
            if (role === 'APPLICANT') return navigate('/applicant/dashboard');
            navigate('/login')
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data || 'Invalid credentials. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        doLogin(form.email, form.password)
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white font-sans selection:bg-indigo-500/30 overflow-hidden">
            
            {/* Left Branding Panel */}
            <div className="hidden lg:flex relative flex-col justify-between p-12 overflow-hidden">
                {/* Background Hero Image */}
                <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms] hover:scale-110"
                    style={{ backgroundImage: `url(${loginHero})` }}
                >
                    {/* Dark Overlay with Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/90 via-indigo-900/70 to-blue-900/40" />
                </div>

                {/* Brand Content */}
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-10 group cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-10 h-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center shadow-2xl transition-all group-hover:bg-white/20 group-hover:scale-110">
                            <span className="text-white font-black text-xl">A</span>
                        </div>
                        <span className="text-white font-bold text-xl tracking-tight">Admission OS</span>
                    </div>

                    <div className="max-w-md">
                        <h1 className="text-5xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight animate-fade-in-up">
                            Modern Admissions, <span className="text-indigo-300">Simplified.</span>
                        </h1>
                        <p className="text-lg text-indigo-100/80 font-medium leading-relaxed mb-10 animate-fade-in-up delay-100">
                            The intelligent operating system for student enrollment, automatic eligibility, and campus management.
                        </p>

                        {/* Feature Highlights */}
                        <div className="space-y-4 animate-fade-in-up delay-200">
                            {[
                                { title: 'Automated Decisions', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
                                { title: 'Smart Analytics', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                                { title: 'Multi-Campus Ready', icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064' }
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-4 bg-white/5 backdrop-blur-sm border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-colors">
                                    <div className="w-8 h-8 flex-shrink-0 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                                        <svg className="w-5 h-5 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                                        </svg>
                                    </div>
                                    <span className="text-white font-semibold text-sm">{feature.title}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Decorative Footer info */}
                <div className="relative z-10 flex justify-between items-center text-indigo-200/50 text-[10px] uppercase tracking-[0.2em] font-bold">
                    <span>© 2026 UNIVERSITY OS CORE</span>
                    <span className="flex items-center gap-2">
                        <span className="w-1 h-1 bg-green-400 rounded-full animate-pulse" /> SYSTEM NOMINAL
                    </span>
                </div>
            </div>

            {/* Right Login Panel */}
            <div className="flex flex-col items-center justify-center p-8 bg-gray-50/30">
                <div className="w-full max-w-sm">
                    {/* Mobile Brand (Shown only on small screens) */}
                    <div className="lg:hidden flex flex-col items-center mb-10">
                        <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-600/20 cursor-pointer" onClick={() => navigate('/')}>
                            <span className="text-white font-bold text-xl">A</span>
                        </div>
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Admission OS</h1>
                    </div>

                    <div className="mb-10 text-center lg:text-left">
                        <h2 className="text-3xl font-black text-gray-900 mb-2">Welcome Back.</h2>
                        <p className="text-sm text-gray-500 font-medium">Please enter your institutional credentials.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div className="space-y-1.5 focus-within:text-indigo-600 transition-colors">
                            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">Work Email</label>
                            <input
                                name="email"
                                type="email"
                                required
                                value={form.email}
                                onChange={handleChange}
                                placeholder="name@institution.edu"
                                className="w-full bg-white border-2 border-gray-100 rounded-2xl px-5 py-4 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-gray-300 text-sm font-medium shadow-sm"
                            />
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5 focus-within:text-indigo-600 transition-colors">
                            <div className="flex justify-between items-center px-1">
                                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest">Password</label>
                                <button type="button" className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-widest">Forgot?</button>
                            </div>
                            <div className="relative">
                                <input
                                    name="password"
                                    type={showPass ? 'text' : 'password'}
                                    required
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full bg-white border-2 border-gray-100 rounded-2xl px-5 py-4 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-gray-300 text-sm font-medium shadow-sm"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-4 flex items-center text-gray-300 hover:text-gray-500 transition-colors"
                                    onClick={() => setShowPass(!showPass)}
                                >
                                    {showPass ? (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268-2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 text-red-600 p-4 rounded-xl text-xs font-semibold animate-shake">
                                <div className="flex gap-3 items-center">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    {error}
                                </div>
                            </div>
                        )}

                        {/* Submit */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-indigo-600 hover:bg-black text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-600/10 hover:shadow-black/10 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 tracking-wide"
                            >
                                {loading ? (
                                    <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> SIGNING IN...</>
                                ) : 'SIGN IN TO DASHBOARD'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-10 pt-8 border-t border-gray-100 flex items-center justify-center gap-6">
                        <button onClick={() => navigate('/')} className="text-[10px] font-bold text-gray-400 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]">
                            Return
                        </button>
                        <span className="w-1 h-1 bg-gray-200 rounded-full" />
                        <button className="text-[10px] font-bold text-gray-400 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]">
                            Legal
                        </button>
                        <span className="w-1 h-1 bg-gray-200 rounded-full" />
                        <button className="text-[10px] font-bold text-gray-400 hover:text-indigo-600 transition-colors uppercase tracking-[0.2em]">
                            Privacy
                        </button>
                    </div>

                    <div className="mt-12 text-center">
                         <p className="text-[9px] text-gray-300 font-bold uppercase tracking-widest leading-loose">
                            Secure access for university staff only
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
