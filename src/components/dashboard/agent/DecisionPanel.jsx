import React from 'react';

export default function DecisionPanel({ decisions }) {
  if (!decisions || decisions.length === 0) return null;

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🧠</span>
        <h3 className="font-bold text-gray-800">Agent Cognition & Decisions</h3>
      </div>

      <div className="space-y-4">
        {decisions.map((d, i) => (
          <div key={i} className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
            <p className="text-sm font-bold text-blue-900 mb-1">{d.title}</p>
            <p className="text-xs text-blue-800/80 leading-relaxed">
              <span className="font-semibold mr-1">Because:</span>
              {d.reason}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
