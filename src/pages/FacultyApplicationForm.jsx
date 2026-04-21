import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function FacultyApplicationForm() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        department: '',
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/recruitment', formData);
            setSubmitted(true);
            setTimeout(() => navigate('/faculty-recruitment'), 3000);
        } catch (err) {
            alert('Error submitting application. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 text-white font-sans">
                <div className="max-w-md w-full text-center space-y-6 animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center text-4xl mx-auto mx-auto shadow-lg shadow-emerald-500/20">
                        ✓
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Application Submitted!</h1>
                    <p className="text-slate-400 leading-relaxed">
                        Thank you for applying to UniOS. Our HR system is now reviewing your application. You will receive an email regarding the interview schedule shortly.
                    </p>
                    <div className="text-xs text-slate-500 animate-pulse">Redirecting to home...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0f172a] p-6 text-white font-sans flex items-center justify-center">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-emerald-500"></div>

            <div className="max-w-xl w-full">
                <button
                    onClick={() => navigate('/faculty-recruitment')}
                    className="mb-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors group"
                >
                    <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Information
                </button>

                <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>

                    <h2 className="text-3xl font-bold mb-8">Faculty Application</h2>

                    <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-400 ml-1">Full Name</label>
                            <input
                                required
                                type="text"
                                placeholder="Dr. Sarah Connor"
                                className="w-full bg-slate-800 border border-white/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder-slate-600"
                                value={formData.fullName}
                                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-400 ml-1">Email Address</label>
                            <input
                                required
                                type="email"
                                placeholder="sarah.connor@university.edu"
                                className="w-full bg-slate-800 border border-white/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white placeholder-slate-600"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-400 ml-1">Department</label>
                            <select
                                required
                                className="w-full bg-slate-800 border border-white/5 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-white appearance-none cursor-pointer"
                                value={formData.department}
                                onChange={e => setFormData({ ...formData, department: e.target.value })}
                            >
                                <option value="" disabled>Select a department</option>
                                <option value="Computer Science">Computer Science</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="Physics">Physics</option>
                                <option value="Civil Engineering">Civil Engineering</option>
                            </select>
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full mt-4 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl font-bold transition-all shadow-lg active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : null}
                            Submit Application
                        </button>
                    </form>
                </div>

                <p className="mt-8 text-center text-slate-500 text-sm italic">
                    By submitting, you agree to our academic integrity and professional conduct policies.
                </p>
            </div>
        </div>
    );
}
