import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';

const LiveDecisionLog = ({ batchId }) => {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        if (!batchId) return;
        api.get(`/admissions/batch/${batchId}`)
            .then(res => {
                if (res.data) {
                    const mapped = res.data.map(app => ({
                        id: app.id,
                        name: app.fullName,
                        decision: (app.status === 'SELECTED' || app.status === 'ENROLLED' || app.status === 'COMPLETED' || app.status === 'ADMISSION_OFFERED') ? 'SELECTED' :
                                 (app.status === 'WAITLISTED') ? 'WAITLISTED' : 'REJECTED',
                        score: app.finalScore || 0,
                        reasons: app.decisionReason ? app.decisionReason.split('|').map(s => s.trim()) : ['Standard system processing']
                    }));
                    setLogs(mapped);
                }
            })
            .catch(err => console.log('Using simulated decision logs.'));
    }, [batchId]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full flex flex-col">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                    </span>
                    <h3 className="font-bold text-gray-800 tracking-wide text-sm">Agent Decision Trace</h3>
                </div>
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest bg-gray-200 px-2 py-0.5 rounded">Live Stream</span>
            </div>
            
            <div className="p-4 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                {logs.map(log => (
                    <div key={log.id} 
                        className={`p-4 rounded-xl border border-l-4 shadow-sm transition-all hover:-translate-y-0.5 ${
                        log.decision === 'SELECTED' ? 'border-l-emerald-500 border-gray-100 bg-emerald-50/30' :
                        log.decision === 'WAITLISTED' ? 'border-l-amber-500 border-gray-100 bg-amber-50/30' : 
                        'border-l-rose-500 border-gray-100 bg-rose-50/30'
                    }`}>
                        <div className="flex justify-between items-start mb-2">
                            <p className="font-bold text-gray-800 text-sm">
                                {log.name} 
                                <span className="text-gray-400 font-normal lowercase mx-1">scored</span> 
                                <span className="text-blue-700 font-mono bg-blue-50 px-1 py-0.5 rounded">{log.score.toFixed(1)}</span>
                                <span className="text-gray-400 font-normal lowercase mx-1">and was</span> 
                            </p>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                                log.decision === 'SELECTED' ? 'bg-emerald-100 text-emerald-700' :
                                log.decision === 'WAITLISTED' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                            }`}>
                                {log.decision}
                            </span>
                        </div>
                        
                        <div className="mt-3">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Agent Reasoning:</p>
                            <ul className="space-y-1">
                                {log.reasons.map((r, i) => (
                                    <li key={i} className="flex gap-2 text-xs text-gray-600 items-start">
                                        <svg className="w-3.5 h-3.5 text-indigo-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                        <span className="leading-snug">{r}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
            {/* Custom scrollbar styles if needed could go into global css */}
        </div>
    );
};

export default LiveDecisionLog;
