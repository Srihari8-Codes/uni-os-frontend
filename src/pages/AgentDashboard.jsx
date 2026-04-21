import React from "react";
import GoalCard from "../components/dashboard/agent/GoalCard";
import PlanViewer from "../components/dashboard/agent/PlanViewer";
import ExecutionLog from "../components/dashboard/agent/ExecutionLog";
import DecisionPanel from "../components/dashboard/agent/DecisionPanel";
import OverridePanel from "../components/dashboard/agent/OverridePanel";
import useAgentData from "../hooks/useAgentData";
import { useAuth } from "../auth/AuthContext";

export default function AgentDashboard() {
  const { data, error, lastUpdated, triggerOverride } = useAgentData();
  const { user } = useAuth(); // Global auth state for role checks

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-red-500 font-bold text-xl flex items-center gap-2">
          <span>⚠️</span> 
          System Error: Cannot connect to Agent Execution Node.
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <span className="ml-3 font-semibold text-indigo-600">Connecting to v5 Autonomous Core...</span>
      </div>
    );
  }

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <header className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">University AI OS</h1>
          <p className="text-sm text-gray-500 font-medium tracking-wide flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Agentic Core Pipeline: {data.status}
          </p>
        </div>
        {lastUpdated && (
          <div className="text-xs font-mono text-gray-400">
            Last Synced: {lastUpdated.toLocaleTimeString()}
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Goals and Manual Controls (Admins only) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <GoalCard goal={data.goal} />
          {isAdmin && <OverridePanel onOverride={triggerOverride} />}
          <DecisionPanel decisions={data.decisions} />
        </div>

        {/* Center/Right Column: Live Execution & Transparency */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {isAdmin && <PlanViewer plan={data.plan} />}
          <ExecutionLog logs={data.logs} />
        </div>
        
      </div>
    </div>
  );
}
