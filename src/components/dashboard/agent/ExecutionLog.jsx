import React, { useEffect, useRef } from 'react';

export default function ExecutionLog({ logs }) {
  const logEndRef = useRef(null);

  // Auto-scroll to latest trace
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!logs || logs.length === 0) {
    return (
      <div className="bg-gray-900 p-5 rounded-2xl shadow-sm h-96 flex items-center justify-center">
        <p className="text-gray-500 font-mono text-sm">System idle. Awaiting execution trace...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 p-5 rounded-2xl shadow-sm flex flex-col h-96 border border-gray-800">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-800">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        <h3 className="font-mono font-semibold text-gray-200">Execution Live Trace</h3>
      </div>

      <div className="overflow-y-auto flex-1 font-mono text-xs space-y-3 custom-scrollbar pr-2">
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 items-start animate-fade-in">
            <span className="text-gray-500 shrink-0">[{new Date().toLocaleTimeString()}]</span>
            <div className="flex-1">
              <span className="text-gray-300">{log.action}</span>
              <span className={`ml-2 font-bold ${
                log.status === "FAILED" ? "text-red-400" :
                log.status === "RETRYING" ? "text-yellow-400" :
                "text-green-400"
              }`}>
                [{log.status}]
              </span>
            </div>
          </div>
        ))}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}
