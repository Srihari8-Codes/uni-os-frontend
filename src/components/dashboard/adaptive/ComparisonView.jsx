import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';

const ComparisonView = ({ currentBatchId }) => {
    const [comparison, setComparison] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admissions/meta/comparison')
            .then(res => {
                if (res.data) setComparison(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.log('No historical comparison data yet.');
                setLoading(false);
            });
    }, []);

    // Extract latest vs previous dynamically, safely
    const keys = Object.keys(comparison).sort();
    const prevKey = keys.length > 1 ? keys[keys.length - 2] : "Previous Batch";
    const currKey = keys.length > 0 ? keys[keys.length - 1] : "Current Batch";

    const b2026 = comparison[prevKey] || { avgScore: 0, avgAttendance: 0 };
    const b2027 = comparison[currKey] || { avgScore: 0, avgAttendance: 0 };

    const scoreImprovement = b2026.avgScore > 0 ? ((b2027.avgScore - b2026.avgScore) / b2026.avgScore * 100).toFixed(1) : "0.0";
    const attendanceImprovement = b2026.avgAttendance > 0 ? ((b2027.avgAttendance - b2026.avgAttendance) / b2026.avgAttendance * 100).toFixed(1) : "0.0";

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full flex flex-col">
            <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2 text-lg">
                <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                </span>
                Generational Meta-Learning Impact
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
                {/* Batch 26 (Static) */}
                <div className="p-5 border border-gray-200 bg-gray-50/50 rounded-xl flex flex-col justify-center relative overflow-hidden group hover:border-gray-300 transition-colors">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Batch 2026 (Static)</h4>
                    <div className="space-y-6">
                        <div>
                            <p className="text-xs text-gray-500 mb-1 font-medium">1st Exam Avg Score</p>
                            <p className="text-3xl font-bold text-gray-700 font-mono tracking-tight">{b2026.avgScore}<span className="text-lg text-gray-400">%</span></p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1 font-medium">Avg Attendance</p>
                            <p className="text-3xl font-bold text-gray-700 font-mono tracking-tight">{b2026.avgAttendance}<span className="text-lg text-gray-400">%</span></p>
                        </div>
                    </div>
                </div>

                {/* Batch 27 (Adaptive) */}
                <div className="p-5 border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 rounded-xl relative overflow-hidden flex flex-col justify-center shadow-inner group hover:border-indigo-300 transition-all transform hover:-translate-y-1">
                    <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] uppercase font-bold px-3 py-1 rounded-bl-lg shadow-sm tracking-wider">
                        Adaptive Output
                    </div>
                    <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-widest mb-6">{currKey} (Dynamic)</h4>
                    <div className="space-y-6">
                        <div>
                            <p className="text-xs text-indigo-600/70 mb-1 font-medium">1st Exam Avg Score</p>
                            <p className="text-4xl font-black text-indigo-900 font-mono tracking-tighter shadow-indigo-100 drop-shadow-sm">{b2027.avgScore}<span className="text-xl text-indigo-500">%</span></p>
                        </div>
                        <div>
                            <p className="text-xs text-indigo-600/70 mb-1 font-medium">Avg Attendance</p>
                            <p className="text-4xl font-black text-indigo-900 font-mono tracking-tighter shadow-indigo-100 drop-shadow-sm">{b2027.avgAttendance}<span className="text-xl text-indigo-500">%</span></p>
                        </div>
                    </div>
                    
                    {/* Decorative flare */}
                    <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-indigo-400/10 rounded-full blur-2xl"></div>
                </div>

                {/* Improvements Delta */}
                <div className="flex flex-col justify-center space-y-5 p-2">
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center justify-between shadow-sm transform transition-transform hover:scale-105">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mb-1">Score Delta</span>
                            <span className="text-2xl font-black text-emerald-700">+{scoreImprovement}%</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        </div>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center justify-between shadow-sm transform transition-transform hover:scale-105">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mb-1">Attendance Delta</span>
                            <span className="text-2xl font-black text-emerald-700">+{attendanceImprovement}%</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComparisonView;
