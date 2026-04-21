import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';

const BatchDashboard = ({ batchId }) => {
    const [stats, setStats] = useState({
        name: 'Batch 2026',
        seatCapacity: 120,
        totalApplicants: 450,
        selected: 120,
        waitlist: 30,
        rejected: 300
    });

    useEffect(() => {
        if (!batchId) return;
        api.get(`/batches/${batchId}/stats`)
            .then(res => {
                if(res.data && res.data.totalApplicants) setStats(res.data);
            })
            .catch(err => console.log('Using simulated stats due to missing endpoint.'));
    }, [batchId]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
            <h2 className="text-xl font-bold text-gray-800">{stats.name} Dashboard</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-sm text-gray-500 font-medium">Seat Capacity</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{stats.seatCapacity}</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-sm text-blue-600 font-medium">Total Applicants</p>
                    <p className="text-3xl font-bold text-blue-800 mt-1">{stats.totalApplicants}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-100 flex flex-col justify-between">
                    <p className="text-sm text-green-600 font-medium">Selected / Waited</p>
                    <p className="text-3xl font-bold text-green-800 mt-1">{stats.selected} <span className="text-lg text-green-600 font-normal">/ {stats.waitlist}</span></p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg border border-red-100">
                    <p className="text-sm text-red-600 font-medium">Rejected</p>
                    <p className="text-3xl font-bold text-red-800 mt-1">{stats.rejected}</p>
                </div>
            </div>
        </div>
    );
};

export default BatchDashboard;
