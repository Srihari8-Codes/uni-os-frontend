import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import api from '../api/axios'
import AdminSidebar from '../components/AdminSidebar'

export default function Settings() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [profile, setProfile] = useState(null)
    const [institutionName, setInstitutionName] = useState('Admission OS')
    const [logoUrl, setLogoUrl] = useState('')
    const [loading, setLoading] = useState(true)
    const [updating, setUpdating] = useState(false)
    const [message, setMessage] = useState({ text: '', type: '' })

    const [formData, setFormData] = useState({
        fullName: '',
        oldPassword: '',
        newPassword: ''
    })

    useEffect(() => {
        // Fetch Admin Profile (using faculty endpoints as base or dedicated ones if available)
        // Since Admin is essentially a faculty with ROLE_ADMIN in this DB schema
        api.get('/api/faculty/profile')
            .then(({ data }) => {
                setProfile(data)
                setFormData(prev => ({
                    ...prev,
                    fullName: data.fullName || ''
                }))
            })
            .catch(() => { })

        // Fetch Institution Name & Logo
        api.get('/api/dashboard/metrics')
            .then(({ data }) => {
                setInstitutionName(data.universityName)
                setLogoUrl(data.logoUrl || '')
                setLoading(false)
            })
            .catch(() => {
                setLoading(false)
            })
    }, [])

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleUpdateProfile = async (e) => {
        e.preventDefault()
        setUpdating(true)
        setMessage({ text: '', type: '' })
        try {
            await api.post('/api/faculty/update-profile', {
                fullName: formData.fullName,
                department: 'Administration'
            })
            setMessage({ text: 'Administrative profile updated!', type: 'success' })
        } catch (err) {
            setMessage({ text: 'Failed to update profile', type: 'error' })
        } finally {
            setUpdating(false)
        }
    }

    const handleUpdatePassword = async (e) => {
        e.preventDefault()
        if (!formData.newPassword) return;
        setUpdating(true)
        setMessage({ text: '', type: '' })
        try {
            await api.post('/api/faculty/update-password', {
                oldPassword: formData.oldPassword,
                newPassword: formData.newPassword
            })
            setMessage({ text: 'Access password updated!', type: 'success' })
            setFormData(prev => ({ ...prev, oldPassword: '', newPassword: '' }))
        } catch (err) {
            setMessage({ text: err.response?.data?.error || 'Failed to update password', type: 'error' })
        } finally {
            setUpdating(false)
        }
    }

    const handleUpdateBranding = async (e) => {
        e.preventDefault()
        setUpdating(true)
        setMessage({ text: '', type: '' })
        try {
            const { data } = await api.put('/api/universities/branding', {
                name: institutionName,
                logoUrl: logoUrl
            })
            setInstitutionName(data.name)
            setLogoUrl(data.logoUrl || '')
            setMessage({ text: 'Institution Identity updated successfully!', type: 'success' })
        } catch (err) {
            setMessage({ text: 'Failed to update institution identity', type: 'error' })
        } finally {
            setUpdating(false)
        }
    }

    if (loading) return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent shadow-lg"></div>
        </div>
    )

    return (
        <div className="flex h-screen overflow-hidden bg-[#F8FAFC] font-sans text-gray-900">
            <AdminSidebar activeSection="settings" institutionName={institutionName} logoUrl={logoUrl} />

            <main className="flex-1 overflow-y-auto px-8 py-8">
                <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
                    {/* Header */}
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold mb-4 tracking-widest uppercase">
                            Institution Control
                        </div>
                        <h1 className="text-4xl font-black tracking-tight text-gray-900">{institutionName}</h1>
                        <p className="text-sm text-gray-500 font-medium mt-2">Personalize your administrative access and institution settings.</p>
                    </div>

                    {message.text && (
                        <div className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-3 animate-slide-in ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                            <div className={`w-2 h-2 rounded-full ${message.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
                            {message.text}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-8">
                        {/* Institution Branding */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden p-10">
                            <h2 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-8 flex items-center gap-3">
                                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />
                                Institution Identity
                            </h2>
                            <form onSubmit={handleUpdateBranding} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">University Name</label>
                                    <input 
                                        value={institutionName}
                                        onChange={(e) => setInstitutionName(e.target.value)}
                                        placeholder="College Name"
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-gray-300"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">College Logo URL</label>
                                    <input 
                                        value={logoUrl}
                                        onChange={(e) => setLogoUrl(e.target.value)}
                                        placeholder="https://example.com/logo.png"
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-gray-300"
                                    />
                                </div>
                                <div className="md:col-span-2 flex justify-end">
                                    <button 
                                        type="submit"
                                        disabled={updating}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-8 py-4 rounded-xl transition shadow-lg shadow-indigo-600/20 disabled:bg-indigo-300 uppercase tracking-widest"
                                    >
                                        Update Identity
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* Admin Info */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden p-10">
                            <h2 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-8 flex items-center gap-3">
                                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />
                                Admin Profile
                            </h2>
                            <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Administrator Name</label>
                                    <input 
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Full Name"
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-gray-300"
                                    />
                                </div>
                                <div className="flex flex-col justify-end">
                                    <button 
                                        type="submit"
                                        disabled={updating}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-8 py-4 rounded-xl transition shadow-lg shadow-indigo-600/20 disabled:bg-indigo-300 uppercase tracking-widest"
                                    >
                                        Update Admin Info
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* Security */}
                        <section className="bg-white rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden p-10">
                            <h2 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-8 flex items-center gap-3">
                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                                Gateway Credentials
                            </h2>
                            <form onSubmit={handleUpdatePassword} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Current Password</label>
                                    <input 
                                        name="oldPassword"
                                        type="password"
                                        value={formData.oldPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-gray-300"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">New Password</label>
                                    <input 
                                        name="newPassword"
                                        type="password"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                        placeholder="Min. 8 characters"
                                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 text-sm focus:border-indigo-500 focus:bg-white outline-none transition-all placeholder:text-gray-300"
                                    />
                                </div>
                                <div className="md:col-span-2 flex justify-end">
                                    <button 
                                        type="submit"
                                        disabled={updating}
                                        className="bg-gray-900 hover:bg-black text-white font-bold text-[11px] px-8 py-4 rounded-xl transition shadow-lg disabled:bg-gray-400 uppercase tracking-widest"
                                    >
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>

                    {/* Danger Zone */}
                    <div className="pt-12 border-t border-gray-100 flex justify-center">
                        <button onClick={() => navigate('/')} className="text-[10px] font-black text-gray-400 hover:text-indigo-600 transition-all uppercase tracking-[0.2em]">
                            Return to Admission OS Core
                        </button>
                    </div>
                </div>
            </main>
        </div>
    )
}
