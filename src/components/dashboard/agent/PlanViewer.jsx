import React from 'react';

export default function PlanViewer({ plan }) {
  if (!plan || !plan.steps || plan.steps.length === 0) {
    return (
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 h-full flex items-center justify-center">
        <p className="text-gray-400 text-sm">No active planning sequence.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
        <h3 className="font-bold text-gray-800">Agent Master Plan</h3>
      </div>
      
      <div className="space-y-4">
        {plan.steps.map((step, index) => (
          <div key={index} className="relative pl-6 pb-2 border-l-2 border-indigo-100 last:border-transparent last:pb-0">
            <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
            </div>
            
            <p className="text-sm font-semibold text-gray-800 leading-snug">{step.step}</p>
            
            <div className="mt-1 flex items-center gap-2">
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-mono rounded">
                ⚙️ {step.tool}
              </span>
            </div>
            
            <p className="text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded-md italic">
              " {step.reason} "
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
