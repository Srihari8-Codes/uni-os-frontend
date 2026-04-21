import { useState, useEffect } from 'react'
import FacultySidebar from '../components/FacultySidebar'
import api from '../api/axios'
import { useAuth } from '../auth/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function FacultyCourses() {
    const { logout } = useAuth()
    const navigate = useNavigate()
    const [profile, setProfile] = useState({})
    const [form, setForm] = useState({
        subjectName: '',
        slot: 'A',
        capacity: '',
        credits: '',
    })
    const [offerings, setOfferings] = useState([])
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState('')
    const [message, setMessage] = useState({ text: '', type: '' }) // { text, type: 'success' | 'error' }

    const fetchOfferings = async () => {
        try {
            const { data } = await api.get('/api/faculty/my-offerings')
            setOfferings(data)
        } catch (err) {
            console.error('Failed to fetch offerings', err)
        } finally {
            setFetching(false)
        }
    }

    useEffect(() => {
        api.get('/api/faculty/profile').then(res => setProfile(res.data)).catch(console.error)
        fetchOfferings()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target
        setForm((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setMessage({ text: '', type: '' })

        try {
            await api.post('/offerings', {
                ...form,
                capacity: Number(form.capacity),
                credits: Number(form.credits),
            })
            setMessage({ text: 'Offering created successfully!', type: 'success' })
            setForm({ subjectName: '', slot: 'A', capacity: '', credits: '' })
            fetchOfferings()
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to create offering')
        } finally {
            setLoading(false)
        }
    }

    const handleActivate = async (id) => {
        try {
            await api.post(`/offerings/${id}/activate`)
            setMessage({ text: 'Offering activated!', type: 'success' })
            fetchOfferings()
        } catch (err) {
            setMessage({ text: err.response?.data?.message || 'Failed to activate', type: 'error' })
        }
    }

    return (
        <div className="flex min-h-screen bg-[#f5f7fb] font-sans">
            <FacultySidebar activePage="Subject Offerings" profile={profile} />

            <main className="flex-1 ml-[240px] p-8">
                <div className="max-w-6xl mx-auto flex flex-col gap-6">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Subject Offerings</h1>
                            <p className="text-sm text-gray-500 mt-1 font-medium">Manage your courses and student capacities.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Form Section */}
                        <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm h-fit">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                    <svg className="w-5 h-5 text-[#1a4cd2]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Create Offering</h2>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Subject Name</label>
                                    <input
                                        name="subjectName"
                                        required
                                        value={form.subjectName}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#1a4cd2] outline-none transition"
                                        placeholder="e.g. Advanced Java"
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Slot</label>
                                        <select
                                            name="slot"
                                            value={form.slot}
                                            onChange={handleChange}
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#1a4cd2] outline-none transition"
                                        >
                                            {'ABCDEFGHIJKLMNOPQRST'.split('').map(char => (
                                                <option key={char} value={char}>Slot {char}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Capacity</label>
                                        <input
                                            name="capacity"
                                            type="number"
                                            required
                                            value={form.capacity}
                                            onChange={handleChange}
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#1a4cd2] outline-none transition"
                                            placeholder="40"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Credits</label>
                                        <input
                                            name="credits"
                                            type="number"
                                            required
                                            value={form.credits}
                                            onChange={handleChange}
                                            className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#1a4cd2] outline-none transition"
                                            placeholder="4"
                                        />
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-xs font-bold mt-2">{error}</p>}
                                {message.text && (
                                    <p className={`${message.type === 'success' ? 'text-green-600' : 'text-red-500'} text-xs font-bold mt-2`}>
                                        {message.text}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#1a4cd2] hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold rounded-lg py-2.5 text-sm transition flex items-center justify-center gap-2 shadow-md"
                                >
                                    {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Offering'}
                                </button>
                            </form>
                        </div>

                        {/* List Section */}
                        <div className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm h-fit">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Current Offerings</h2>
                            {fetching ? (
                                <div className="flex justify-center py-8">
                                    <div className="w-8 h-8 border-3 border-blue-200 border-t-[#1a4cd2] rounded-full animate-spin" />
                                </div>
                            ) : offerings.length === 0 ? (
                                <p className="text-gray-400 text-center py-8 italic text-sm font-medium">No offerings found</p>
                            ) : (
                                <div className="space-y-3">
                                    {offerings.map((offering) => (
                                        <div key={offering.id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex items-center justify-between hover:border-blue-100 transition shadow-sm">
                                            <div>
                                                <h3 className="text-gray-900 font-bold text-sm">{offering.subjectName}</h3>
                                                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-wider mt-0.5">Slot {offering.slot} • {offering.enrolledCount || 0}/{offering.capacity} Students • {offering.credits} Credits</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {offering.status === 'ACTIVE' || offering.active ? (
                                                    <span className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-extrabold rounded border border-green-200 uppercase">Active</span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleActivate(offering.id)}
                                                        className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-lg transition shadow-sm"
                                                    >
                                                        Activate
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
