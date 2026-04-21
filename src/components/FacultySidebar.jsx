import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

function SidebarItem({ icon, label, active, onClick }) {
    return (
        <button onClick={onClick}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150
                ${active ? 'bg-[#1a4cd2] text-white shadow-lg shadow-blue-600/20' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'}`}>
            <span className="text-lg">{icon}</span>{label}
        </button>
    )
}

export default function FacultySidebar({ activePage, profile }) {
    const { logout } = useAuth()
    const navigate = useNavigate()

    const sidebarItems = [
        { icon: '📊', label: 'Dashboard', path: '/faculty/dashboard' },
        { icon: '📋', label: 'Attendance', path: '/faculty/attendance' },
        { icon: '⚙️', label: 'Settings', path: '/faculty/settings' },
    ]

    const handleLogout = () => { logout(); navigate('/login') }

    const p = profile || {}

    return (
        <aside className="w-[240px] bg-white border-r border-gray-200 flex flex-col justify-between py-6 px-4 flex-shrink-0 fixed h-screen z-50">
            <div>
                <div className="flex items-center gap-2.5 px-2 mb-8">
                    <div className="w-9 h-9 bg-[#1a4cd2] rounded-xl flex items-center justify-center shadow-md">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422A12.083 12.083 0 0121 21H3a12.083 12.083 0 012.84-10.422L12 14z" />
                        </svg>
                    </div>
                    <span className="font-extrabold text-gray-900 text-base tracking-tight">EduPortal</span>
                </div>
                <nav className="flex flex-col gap-1">
                    {sidebarItems.map(item => (
                        <SidebarItem key={item.label} icon={item.icon} label={item.label}
                            active={activePage === item.label}
                            onClick={() => navigate(item.path)}
                        />
                    ))}
                </nav>
            </div>
            <div className="border-t border-gray-100 pt-4 mt-4">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-sm font-bold text-indigo-700">
                        {(p.fullName || '?')[0]}
                    </div>
                    <div className="min-w-0">
                        <div className="text-sm font-bold text-gray-900 truncate">{p.fullName || 'Faculty'}</div>
                        <div className="text-[11px] text-gray-400">{p.department || 'Faculty'}</div>
                    </div>
                </div>
                <button onClick={handleLogout}
                    className="mt-4 w-full flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition text-left">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Sign Out
                </button>
            </div>
        </aside>
    )
}
