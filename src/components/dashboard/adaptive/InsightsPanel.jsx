import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';

const InsightsPanel = ({ batchId }) => {
    const [weights, setWeights] = useState({});
    const [insights, setInsights] = useState([]);
    const [featurePerformance, setFeaturePerformance] = useState([]);
    const [confidenceShift, setConfidenceShift] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchInsights();
    }, [batchId]);

    const fetchInsights = async () => {
        try {
            const res = await api.get('/admissions/meta/insights');
            if (res.data) {
                setWeights(res.data.weights || {});
                setInsights(Array.isArray(res.data.insights) ? res.data.insights : []);
                setFeaturePerformance(Array.isArray(res.data.featurePerformance) ? res.data.featurePerformance : []);
                setConfidenceShift(res.data.confidenceShift || null);
            }
        } catch (err) {
            console.log('Using simulated insights fallback due to missing data.');
            setWeights({
                "Batch 2026": { marks: 0.4, consistency: 0.2, entrance: 0.3, variancePenalty: 0.1 },
                "Active Batch": { marks: 0.4, consistency: 0.2, entrance: 0.3, variancePenalty: 0.1 }
            });
            setInsights(["Waiting for enough outcome data to generate reflection insights."]);
            setFeaturePerformance([]);
            setConfidenceShift(null);
        }
    };

    const handleTriggerReflection = async () => {
        if (!batchId) {
            setMessage("Please select a valid batch.");
            return;
        }
        setLoading(true);
        try {
            const res = await api.post(`/admin/outcomes/reflect/${batchId}`);
            if (res.data.status === 'SUCCESS') {
                setMessage("Reflection completed successfully! Weights updated.");
                if (Array.isArray(res.data.insights)) setInsights(res.data.insights);
                if (Array.isArray(res.data.featurePerformance)) setFeaturePerformance(res.data.featurePerformance);
                if (res.data.confidenceShift) setConfidenceShift(res.data.confidenceShift);
                fetchInsights(); // refresh weight trends
            } else {
                setMessage(res.data.message || "Reflection skipped or failed.");
            }
        } catch (err) {
            setMessage(err.response?.data?.message || "Error triggering reflection.");
        }
        setLoading(false);
        setTimeout(() => setMessage(''), 5000);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
            {/* Dynamic Weights Panel */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">⚖️</span>
                        <h3 className="font-bold text-gray-800 text-lg">Dynamic Decision Weights</h3>
                    </div>
                    {message && <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{message}</span>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                    {Object.keys(weights).length === 0 ? (
                         <div className="col-span-2 flex items-center justify-center p-8 text-gray-400">Loading active weights...</div>
                    ) : Object.entries(weights).map(([batchName, w]) => (
                        <div key={batchName} className={`p-5 rounded-xl border ${batchName.includes('Active') || batchName.includes('2027') ? 'border-blue-200 bg-blue-50/40 relative' : 'border-gray-100 bg-gray-50'}`}>
                            {(batchName.includes('Active') || batchName.includes('2027')) && <div className="absolute top-0 right-0 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-bl-lg rounded-tr-lg">CURRENT</div>}
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{batchName} Weights</h4>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600 font-medium text-xs">Marks</span> 
                                    <span className="font-mono font-bold text-gray-800">{(w.marks || 0).toFixed(2)}</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2"><div className="bg-gray-400 h-1.5 rounded-full" style={{width: `${(w.marks || 0) * 100}%`}}></div></div>

                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600 font-medium text-xs">Consistency</span> 
                                    <span className="font-mono font-bold text-blue-600">{(w.consistency || 0).toFixed(2)}</span>
                                </div>
                                <div className="w-full bg-blue-100 rounded-full h-1.5 mb-2"><div className="bg-blue-500 h-1.5 rounded-full" style={{width: `${(w.consistency || 0) * 100}%`}}></div></div>

                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600 font-medium text-xs">Entrance Exam</span> 
                                    <span className="font-mono font-bold text-gray-800">{(w.entrance || 0).toFixed(2)}</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2"><div className="bg-gray-400 h-1.5 rounded-full" style={{width: `${(w.entrance || 0) * 100}%`}}></div></div>

                                <div className="flex justify-between items-center mt-4 pt-2 border-t border-gray-200 border-dashed">
                                    <span className="text-red-600/80 font-medium text-xs">Variance Penalty</span> 
                                    <span className="font-mono font-bold text-red-500">-{(w.variancePenalty || 0).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Reflection Insights */}
            <div className="bg-gray-900 text-white rounded-xl shadow-lg border border-gray-800 p-6 relative overflow-hidden flex flex-col h-full bg-gradient-to-br from-gray-900 to-indigo-950">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <svg className="w-48 h-48 text-indigo-200 transform translate-x-12 -translate-y-12" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                </div>
                <div className="flex items-center justify-between gap-3 mb-6 relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
                            <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-white">Reflection Engine Insights</h3>
                            <p className="text-indigo-200 text-xs">Autonomous Meta-Learning Engine</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleTriggerReflection}
                        disabled={loading}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${loading ? 'bg-indigo-800 text-indigo-300 cursor-not-allowed' : 'bg-indigo-500 text-white hover:bg-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)]'}`}
                    >
                        {loading ? 'Reflecting...' : 'Trigger Reflection'}
                    </button>
                </div>
                
                <p className="text-gray-300 text-sm mb-4 font-medium border-l-2 border-indigo-500 pl-3 relative z-10">System learned from StudentOutcome data:</p>
                
                <div className="space-y-4 relative z-10 flex-1 flex flex-col justify-start overflow-y-auto">
                    {/* Confidence Shift Display */}
                    {confidenceShift && (
                        <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 p-4 rounded-xl flex items-center justify-between shadow-inner">
                            <div>
                                <h4 className="text-emerald-300 font-bold text-sm tracking-wide">System Confidence Shift</h4>
                                <p className="text-xs text-emerald-100/70 mt-1">Overall prediction reliability improvement</p>
                            </div>
                            <div className="text-2xl font-black text-emerald-400 font-mono drop-shadow-md">
                                {confidenceShift}
                            </div>
                        </div>
                    )}
                    
                    {/* Feature Performance Section */}
                    {featurePerformance && featurePerformance.length > 0 && (
                        <div className="mt-4 mb-2">
                            <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-3 border-b border-indigo-500/30 pb-1">Feature Performance Matrix</h4>
                            <div className="grid grid-cols-2 gap-2">
                                {featurePerformance.map((fp, idx) => (
                                    <div key={idx} className="bg-gray-800/60 p-3 rounded-lg border border-gray-700/50 flex justify-between items-center group hover:bg-gray-700/60 transition-colors">
                                        <span className="text-xs font-medium text-gray-300 capitalize">{fp.feature}</span>
                                        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${fp.impact.startsWith('+') ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                            {fp.impact}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest mt-4 mb-2 border-b border-indigo-500/30 pb-1">Learning Outcomes</h4>
                    {insights.length === 0 ? (
                        <div className="text-center p-4 text-indigo-300/50 mt-10">No insights generated yet. Perform reflection on outcome data.</div>
                    ) : insights.map((insight, idx) => (
                        <div key={idx} className="flex gap-3 items-center bg-gray-800/80 p-4 rounded-xl border border-gray-700/80 shadow-inner backdrop-blur-sm transition-transform hover:-translate-y-1 hover:border-indigo-500/50 duration-300">
                            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 border border-indigo-500/30 text-indigo-300 text-xs font-bold font-mono">
                                0{idx+1}
                            </div>
                            <span className="text-sm font-medium leading-relaxed tracking-wide text-gray-100">{insight}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default InsightsPanel;
