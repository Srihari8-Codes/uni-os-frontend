import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import BatchDashboard from '../components/dashboard/adaptive/BatchDashboard';
import StudentTable from '../components/dashboard/adaptive/StudentTable';
import InsightsPanel from '../components/dashboard/adaptive/InsightsPanel';
import ComparisonView from '../components/dashboard/adaptive/ComparisonView';
import LiveDecisionLog from '../components/dashboard/adaptive/LiveDecisionLog';
import OutcomeEntryPanel from '../components/dashboard/adaptive/OutcomeEntryPanel';

const tabs = [
    { id: 'pipeline', label: 'Pipeline Queue', icon: '📋' },
    { id: 'insights', label: 'Weights & Insights', icon: '⚖️' },
    { id: 'comparison', label: 'Batch Comparison', icon: '📈' },
    { id: 'log', label: 'Decision Log', icon: '🔴' },
];

const AdaptivePipeline = () => {
    const [activeTab, setActiveTab] = useState('pipeline');
    const [batches, setBatches] = useState([]);
    const [selectedBatchId, setSelectedBatchId] = useState(null);
    const [loadingBatches, setLoadingBatches] = useState(true);

    useEffect(() => {
        const fetchBatches = async () => {
            try {
                // Reuse existing endpoint that already handles multi-tenancy
                const res = await api.get('/api/counseling/batches');
                const data = Array.isArray(res.data) ? res.data : [];
                setBatches(data);
                if (data.length > 0) {
                    // Default to the newest batch
                    const sorted = [...data].sort((a, b) => (b.id || 0) - (a.id || 0));
                    setSelectedBatchId(sorted[0].id);
                }
            } catch (err) {
                console.error('Failed to fetch batches:', err);
            } finally {
                setLoadingBatches(false);
            }
        };
        fetchBatches();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'Inter', 'Outfit', sans-serif" }}>
            {/* Page Header */}
            <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="h-8 w-1 bg-gradient-to-b from-blue-600 to-indigo-500 rounded-full"></div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Adaptive Admissions Intelligence</h1>
                        </div>
                        <p className="text-sm text-gray-500 ml-4 font-medium">Real-time agentic pipeline visualization & meta-learning insights</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Batch Selector */}
                    <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 pl-4 pr-1 py-1 rounded-xl shadow-inner">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select Batch</span>
                        <select 
                            value={selectedBatchId || ''} 
                            onChange={(e) => setSelectedBatchId(Number(e.target.value))}
                            className="bg-transparent border-none text-sm font-extrabold text-[#1a4cd2] focus:ring-0 outline-none cursor-pointer py-1.5 min-w-[140px]"
                        >
                            {loadingBatches ? (
                                <option>Loading...</option>
                            ) : batches.length === 0 ? (
                                <option>No active batches</option>
                            ) : (
                                Array.isArray(batches) ? batches.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                )) : null
                            )}
                        </select>
                    </div>

                    <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl shadow-sm">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <span className="text-xs font-bold text-emerald-700">Agent Active</span>
                    </div>
                </div>
            </div>

            <div className="px-6 md:px-10 py-8 space-y-6 max-w-[1400px] mx-auto">
                {/* Batch Dashboard always visible */}
                <BatchDashboard batchId={selectedBatchId} />

                {/* Tab Bar */}
                <div className="flex gap-2 border-b border-gray-200 bg-white rounded-t-xl px-4 pt-3 shadow-sm">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-all duration-200 flex items-center gap-2 border-b-2 ${
                                activeTab === tab.id
                                    ? 'text-blue-700 border-blue-600 bg-blue-50/50'
                                    : 'text-gray-500 border-transparent hover:text-gray-800 hover:bg-gray-50'
                            }`}
                        >
                            <span>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="mt-0">
                    {activeTab === 'pipeline' && <StudentTable batchId={selectedBatchId} />}

                    {activeTab === 'insights' && <InsightsPanel batchId={selectedBatchId} />}

                    {activeTab === 'comparison' && (
                        <div className="grid grid-cols-1 gap-6">
                            <ComparisonView currentBatchId={selectedBatchId} />
                        </div>
                    )}

                    {activeTab === 'log' && (
                        <div style={{ height: 'auto', minHeight: '500px' }}>
                            <OutcomeEntryPanel batchId={selectedBatchId} />
                            <LiveDecisionLog batchId={selectedBatchId} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdaptivePipeline;
