import React from 'react';

export default function OverridePanel({ onOverride }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-red-100">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
        <span className="text-red-500 font-bold">⚠️</span>
        <h3 className="font-bold text-gray-800">Manual Override Controls</h3>
        <span className="ml-auto text-[10px] font-bold tracking-widest text-red-500 bg-red-50 px-2 py-1 rounded">ADMIN ONLY</span>
      </div>

      <p className="text-xs text-gray-500 mb-4">
        Use these controls to interrupt autonomous loops if the agent hallucinates or breaches institutional constraints.
      </p>

      <div className="flex flex-col gap-2">
        <button
          className="w-full bg-red-50 hover:bg-red-500 hover:text-white text-red-600 font-semibold text-sm px-4 py-3 rounded-xl transition duration-200 border border-red-200 shadow-sm flex items-center justify-center gap-2"
          onClick={() => onOverride("STOP_AGENT")}
        >
          <span className="text-lg">🛑</span> Hard Stop Autonomous Cycle
        </button>

        <button
          className="w-full bg-blue-50 hover:bg-blue-500 hover:text-white text-blue-600 font-semibold text-sm px-4 py-3 rounded-xl transition duration-200 border border-blue-200 shadow-sm flex items-center justify-center gap-2"
          onClick={() => onOverride("REPLAN")}
        >
          <span className="text-lg">🔄</span> Force Replan From Context
        </button>
      </div>
    </div>
  );
}
