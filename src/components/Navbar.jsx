import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const ROLE_COLORS = {
    ADMIN: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
    FACULTY: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    STUDENT: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
}

export default function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    // Don't render on the login page or landing page (landing has its own header)
    if (location.pathname === '/login' || location.pathname === '/') return null

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <header className="sticky top-0 z-50 w-full bg-[#030712]/80 backdrop-blur-xl border-b border-white/5">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Brand */}
                <span className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/admin/dashboard')}>
                    <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center font-bold text-xs">
                        A
                    </div>
                    <span className="text-sm font-bold tracking-tight text-white uppercase tracking-widest">Admission OS</span>
                </span>

                {/* Right side */}
                <div className="flex items-center gap-4">
                    {user && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${ROLE_COLORS[user.role] ?? 'bg-gray-800 text-gray-400'}`}>
                            {user.role}
                        </span>
                    )}
                    <button
                        onClick={handleLogout}
                        className="text-xs font-bold text-gray-500 hover:text-white transition-all px-3 py-1.5 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5"
                    >
                        Sign out
                    </button>
                </div>
            </div>
        </header>
    )
}
