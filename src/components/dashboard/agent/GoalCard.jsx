import React from 'react';

export default function GoalCard({ goal }) {
  if (!goal) return null;

  const progressPercentage = goal.target > 0 
    ? Math.min((goal.progress / goal.target) * 100, 100) 
    : 0;

  return (
    <div className="p-5 rounded-2xl shadow-sm border border-gray-100 bg-white hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">{goal.type}</h2>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
          goal.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
          goal.status === 'FAILED' ? 'bg-red-100 text-red-700' :
          'bg-blue-100 text-blue-700 animate-pulse'
        }`}>
          {goal.status}
        </span>
      </div>
      <p className="text-sm text-gray-500 mb-4">{goal.description}</p>

      <div className="mt-4">
        <div className="flex justify-between text-sm font-medium text-gray-700 mb-1">
          <span>Progress</span>
          <span>{goal.progress} / {goal.target}</span>
        </div>
        <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              progressPercentage === 100 ? 'bg-green-500' : 'bg-blue-600'
            }`}
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
