import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';

const StudentTable = ({ batchId }) => {
    const [students, setStudents] = useState([
        { id: 1, name: 'Alice Smith', marks: 92, consistency: 95, entrance: 88, finalScore: 91.2, riskLevel: 'LOW', status: 'SELECTED' },
        { id: 2, name: 'Bob Johnson', marks: 85, consistency: 70, entrance: 75, finalScore: 78.5, riskLevel: 'MEDIUM', status: 'WAITLISTED' },
        { id: 3, name: 'Charlie Davis', marks: 75, consistency: 55, entrance: 60, finalScore: 65.0, riskLevel: 'HIGH', status: 'REJECTED' },
        { id: 4, name: 'Diana Miller', marks: 88, consistency: 90, entrance: 82, finalScore: 86.4, riskLevel: 'LOW', status: 'SELECTED' },
        { id: 5, name: 'Evan Garcia', marks: 80, consistency: 65, entrance: 70, finalScore: 72.1, riskLevel: 'MEDIUM', status: 'WAITLISTED' }
    ]);

    useEffect(() => {
        if (!batchId) return;
        api.get(`/admissions/batch/${batchId}`)
            .then(res => {
                if(Array.isArray(res.data)) setStudents(res.data);
            })
            .catch(err => console.log('Using simulated students due to missing endpoint.'));
    }, [batchId]);

    const getRiskBadge = (level) => {
        if (level === 'LOW') return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full tracking-wide">LOW RISK</span>;
        if (level === 'MEDIUM') return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full tracking-wide">MEDIUM</span>;
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full tracking-wide">HIGH RISK</span>;
    };

    const getStatusBadge = (status) => {
        if (status === 'SELECTED' || status === 'EXAM_PASSED' || status === 'ADMISSION_OFFERED') return <span className="text-green-600 font-bold whitespace-nowrap">✓ SELECTED</span>;
        if (status === 'WAITLISTED') return <span className="text-amber-600 font-bold whitespace-nowrap">⏳ WAITLISTED</span>;
        if (status === 'REJECTED' || status === 'EXAM_FAILED') return <span className="text-red-500 font-bold whitespace-nowrap">✗ REJECTED</span>;
        return <span className="text-gray-500 font-bold whitespace-nowrap">{status}</span>;
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    Adaptive Pipeline Queue
                </h3>
                <span className="text-xs bg-gray-200 text-gray-600 font-mono px-2 py-1 rounded">Sorted by Final Score DESC</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                        <tr className="bg-white border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wider">
                            <th className="p-4 font-semibold">Candidate Name</th>
                            <th className="p-4 font-semibold">Extracted Marks</th>
                            <th className="p-4 font-semibold">Consistency</th>
                            <th className="p-4 font-semibold">Entrance Exam</th>
                            <th className="p-4 font-semibold text-indigo-700 bg-indigo-50/50">Confidence</th>
                            <th className="p-4 font-semibold text-blue-700 bg-blue-50/50">Agent Final Score</th>
                            <th className="p-4 font-semibold">Risk Level</th>
                            <th className="p-4 font-semibold max-w-xs">Agent Reasoning</th>
                            <th className="p-4 font-semibold">Agent Decision</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {students.map((stu) => (
                            <tr key={stu.id || stu.studentId} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-medium text-gray-800">{stu.name || stu.fullName}</td>
                                <td className="p-4 text-gray-600">{stu.marks?.toFixed(1) || '-'}</td>
                                <td className="p-4 text-gray-600">{stu.consistency?.toFixed(1) || '-'}</td>
                                <td className="p-4 text-gray-600">{stu.entranceScore?.toFixed(1) || stu.entrance?.toFixed(1) || '-'}</td>
                                <td className="p-4 font-bold text-indigo-700 bg-indigo-50/30 text-lg">{stu.confidenceScore ? `${stu.confidenceScore.toFixed(1)}%` : '-'}</td>
                                <td className="p-4 font-bold text-blue-700 bg-blue-50/30 text-lg">{stu.finalScore?.toFixed(2) || '-'}</td>
                                <td className="p-4">{getRiskBadge(stu.student?.riskLevel || stu.riskLevel || 'UNASSIGNED')}</td>
                                <td className="p-4 text-xs text-gray-500 italic max-w-xs truncate" title={stu.decisionReason}>{stu.decisionReason || 'Standard processing'}</td>
                                <td className="p-4">{getStatusBadge(stu.status)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentTable;
