import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';

const OutcomeEntryPanel = ({ batchId }) => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!batchId) return;
        fetchOutcomes();
    }, [batchId]);

    const fetchOutcomes = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/outcomes/batch/${batchId}`);
            if (res.data) setStudents(res.data);
            setMessage('');
        } catch (err) {
            console.error(err);
            setMessage('Failed to load students. Ensure enrollment is complete.');
        }
        setLoading(false);
    };

    const handleInputChange = (studentId, field, value) => {
        setStudents(prev => prev.map(s => 
            s.studentId === studentId ? { ...s, [field]: value } : s
        ));
    };

    const saveOutcome = async (studentId) => {
        const student = students.find(s => s.studentId === studentId);
        if (!student) return;

        try {
            await api.post(`/admin/outcomes/${studentId}`, {
                attendancePct: parseFloat(student.attendancePct) || 0,
                examScore: parseFloat(student.examScore) || 0
            });
            setMessage(`Saved outcome for ${student.name}`);
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error(err);
            setMessage(`Error saving outcome for ${student.name}`);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
            <div className="p-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                    <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                    </span>
                    Student Outcomes Data Entry
                </h3>
            </div>
            
            <div className="p-5">
                {message && (
                    <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm border border-blue-100 font-medium">
                        {message}
                    </div>
                )}
                
                {loading ? (
                    <div className="text-center p-8 text-gray-500">Loading enrolled students...</div>
                ) : students.length === 0 ? (
                    <div className="text-center p-8 text-gray-500 flex flex-col items-center">
                        <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                        <p>No enrolled students found for this batch.</p>
                        <p className="text-xs mt-1 text-gray-400">Complete the ranking and enrollment process first.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wider">
                                    <th className="p-3 font-semibold">Student Name</th>
                                    <th className="p-3 font-semibold">Risk Level</th>
                                    <th className="p-3 font-semibold w-32">Attendance %</th>
                                    <th className="p-3 font-semibold w-32">1st Exam Score</th>
                                    <th className="p-3 font-semibold w-24">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {students.map((stu) => (
                                    <tr key={stu.studentId} className="border-b border-gray-50">
                                        <td className="p-3 font-medium text-gray-800">{stu.name}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full tracking-wide ${
                                                stu.riskLevel === 'LOW' ? 'bg-green-100 text-green-700' :
                                                stu.riskLevel === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                                                stu.riskLevel === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {stu.riskLevel}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <input 
                                                type="number" 
                                                value={stu.attendancePct || ''} 
                                                onChange={(e) => handleInputChange(stu.studentId, 'attendancePct', e.target.value)}
                                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                placeholder="0.0"
                                            />
                                        </td>
                                        <td className="p-3">
                                            <input 
                                                type="number" 
                                                value={stu.examScore || ''} 
                                                onChange={(e) => handleInputChange(stu.studentId, 'examScore', e.target.value)}
                                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                placeholder="0.0"
                                            />
                                        </td>
                                        <td className="p-3 text-right">
                                            <button 
                                                onClick={() => saveOutcome(stu.studentId)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors w-full"
                                            >
                                                Save
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OutcomeEntryPanel;
