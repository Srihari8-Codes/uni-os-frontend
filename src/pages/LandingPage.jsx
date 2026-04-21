import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function LandingPage() {
    const navigate = useNavigate();
    const [isRegistering, setIsRegistering] = useState(false);
    const [formData, setFormData] = useState({
        universityName: '',
        subdomain: '',
        description: '',
        adminEmail: '',
        adminPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            await api.post('/api/universities/register', formData);
            alert('Your institution has been registered! Please sign in to start managing admissions.');
            navigate('/login');
        } catch (err) {
            const msg = err.response?.data || err.message || 'Setup failed';
            setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#030712] text-white font-sans selection:bg-indigo-500/30">
            {/* Background Aura */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
                <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] bg-blue-600/5 blur-[100px] rounded-full" />
            </div>

            <header className="fixed top-0 w-full z-50 bg-[#030712]/40 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsRegistering(false)}>
                        <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center font-bold text-lg shadow-[0_0_20px_rgba(79,70,229,0.4)]">
                            A
                        </div>
                        <span className="text-xl font-semibold tracking-tight">Admission OS</span>
                    </div>
                    <div className="flex items-center gap-8">
                        <button onClick={() => navigate('/login')} className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                            Admin Login
                        </button>
                        <button 
                            onClick={() => {
                                // If they have a batch in mind, they go there. 
                                // For now, we'll just check if they are logged in as applicant.
                                const user = JSON.parse(localStorage.getItem('applicantUser') || 'null');
                                if (user) {
                                    navigate('/applicant/dashboard');
                                } else {
                                    // If unknown, we could show a login modal or just common admissions page.
                                    // Linking to a common place or the first active batch could work, 
                                    // but for now let's just go to login as applicant.
                                    alert("Please visit an institution's admission page to sign up.");
                                }
                            }} 
                            className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                        >
                            Applicant Portal
                        </button>
                        <button onClick={() => setIsRegistering(true)} className="px-5 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-sm font-semibold">
                            Get Started
                        </button>
                    </div>
                </div>
            </header>

            <main className="relative max-w-5xl mx-auto px-8 pt-48 pb-32">
                {!isRegistering ? (
                    <div className="flex flex-col items-center text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold mb-8 tracking-wide uppercase">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                            </span>
                            Professional Admission System
                        </div>
                        
                        <h1 className="text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
                            Complete Automated <br />
                            Admissions.
                        </h1>
                        
                        <p className="text-xl text-gray-400 max-w-2xl mb-12 leading-relaxed font-light">
                            A smart platform for schools and universities to manage every step of the admission process—from registration to results.
                        </p>

                        <div className="flex items-center gap-6">
                            <button onClick={() => setIsRegistering(true)} className="bg-white text-black font-bold text-base px-10 py-4 rounded-full hover:bg-gray-100 transition-all">
                                Get Started Now
                            </button>
                            <button className="text-gray-400 hover:text-white font-medium text-base transition-colors">
                                Learn More →
                            </button>
                        </div>

                        {/* Simplified Features Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-40 border-t border-white/5 pt-16">
                            {[
                                { title: "Smart Filtering", desc: "Our system automatically checks scores and documents to find the best students for you." },
                                { title: "Secure Exam Portal", desc: "Conduct entrance exams safely with built-in anti-cheat and instant result reporting." },
                                { title: "Custom Dashboards", desc: "Every institution gets their own private area to manage their specific admission cycles." }
                            ].map(f => (
                                <div key={f.title} className="text-left group">
                                    <div className="h-1 w-8 bg-indigo-600 mb-6 group-hover:w-16 transition-all duration-500" />
                                    <h4 className="text-xl font-bold mb-3">{f.title}</h4>
                                    <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="max-w-md mx-auto">
                        <div className="bg-white/[0.02] border border-white/5 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl animate-fade-in">
                            <h2 className="text-3xl font-bold mb-2">School Registration</h2>
                            <p className="text-gray-500 text-sm mb-8">Set up your institution's admission portal in seconds.</p>
                            
                            {error && <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded-xl text-sm mb-6 font-medium tracking-tight">Error: {error}</div>}
                            
                            <form onSubmit={handleRegister} className="flex flex-col gap-6">
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">School or University Name</label>
                                    <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-gray-700"
                                        value={formData.universityName} onChange={e => setFormData({...formData, universityName: e.target.value})} placeholder="e.g. Heritage High School" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Portal Web Address</label>
                                    <div className="flex bg-white/5 border border-white/10 rounded-xl focus-within:border-indigo-500 transition-all overflow-hidden">
                                        <input type="text" className="w-full bg-transparent px-5 py-3 focus:outline-none placeholder:text-gray-700"
                                            value={formData.subdomain} onChange={e => setFormData({...formData, subdomain: e.target.value})} placeholder="heritage" />
                                        <span className="px-5 py-3 text-gray-600 bg-white/5 border-l border-white/10 text-sm">.unios.io</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Admin Email Address</label>
                                    <input required type="email" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-gray-700"
                                        value={formData.adminEmail} onChange={e => setFormData({...formData, adminEmail: e.target.value})} placeholder="admin@heritage.edu" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">Choose a Password</label>
                                    <input required type="password" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 focus:border-indigo-500 focus:outline-none transition-all placeholder:text-gray-700"
                                        value={formData.adminPassword} onChange={e => setFormData({...formData, adminPassword: e.target.value})} placeholder="••••••••" />
                                </div>
                                
                                <button disabled={loading} type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl mt-4 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50">
                                    {loading ? 'Setting up...' : 'Create My Portal'}
                                </button>
                                
                                <button type="button" onClick={() => setIsRegistering(false)} className="w-full text-xs font-bold text-gray-500 hover:text-white mt-2 pb-2 transition-colors">
                                    ← Go Back
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
