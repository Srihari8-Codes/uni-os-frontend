import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axios';

export default function JoinUniversity() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [universities, setUniversities] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [requestStatus, setRequestStatus] = useState(null);

    useEffect(() => {
        api.get('/api/universities').then(({ data }) => setUniversities(data)).catch(() => {});
        
        // If the user already has a university assigned, redirect them
        if (user?.universityId) {
             navigate('/counselor');
        }
    }, [user, navigate]);

    const handleJoin = async (uniId) => {
        setLoading(true);
        try {
            await api.post(`/api/universities/${uniId}/join`);
            alert('Request sent! Waiting for admin approval.');
            setRequestStatus('PENDING');
        } catch (err) {
            if (err.response?.data?.includes('Already pending')) {
                 setRequestStatus('PENDING');
            } else {
                 alert('Failed to send request: ' + (err.response?.data || err.message));
            }
        } finally {
            setLoading(false);
        }
    };

    const filtered = universities.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()));

    if (requestStatus === 'PENDING') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                 <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                      <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">⏳</div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Pending</h2>
                      <p className="text-gray-500 mb-6">Your request to join the university is awaiting administrator approval. Please check back later.</p>
                      <button onClick={async () => {
                           await refreshUser();
                           if (user?.universityId) navigate('/counselor');
                      }} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-3 rounded-xl transition">Refresh Status</button>
                      <button onClick={() => navigate('/login')} className="mt-4 text-blue-600 font-medium hover:underline text-sm">Return to Login</button>
                 </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="max-w-xl w-full">
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm text-2xl">🏛️</div>
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-3">Join Your Institution</h1>
                    <p className="text-gray-500 max-w-md mx-auto">As a counselor, you need to be affiliated with a university to manage admissions. Search for your institution below.</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-gray-100 p-6">
                    <div className="relative mb-6">
                        <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <input 
                            type="text" 
                            placeholder="Search universities by name..." 
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                        {filtered.length === 0 ? (
                            <div className="text-center text-gray-400 py-8 italic bg-gray-50 rounded-xl border border-dashed border-gray-200">No universities found. Please ensure the admin has registered it.</div>
                        ) : filtered.map(u => (
                            <div key={u.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-blue-300 hover:shadow-md transition bg-white group cursor-pointer" onClick={() => handleJoin(u.id)}>
                                <div>
                                    <h3 className="font-bold text-gray-900 group-hover:text-blue-700 transition">{u.name}</h3>
                                    {u.subdomain && <p className="text-xs text-gray-500 font-medium">Domain: {u.subdomain}.unios.com</p>}
                                </div>
                                <button 
                                    disabled={loading}
                                    className="bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-lg font-bold text-sm transition disabled:opacity-50"
                                >
                                    Request Access
                                </button>
                            </div>
                        ))}
                    </div>
                    
                    <button onClick={() => navigate('/login')} className="mt-8 w-full text-center text-gray-400 hover:text-gray-600 text-sm font-medium transition">
                        Cancel & Return
                    </button>
                </div>
            </div>
        </div>
    );
}
