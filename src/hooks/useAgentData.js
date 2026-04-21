import { useEffect, useState, useCallback } from "react";
import api from "../api/axios"; // Assuming standard axios instance

export default function useAgentData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      // In a real scenario, this fetches from the backend's Agent Execution Engine
      const res = await api.get("/agent/status");
      setData(res.data);
      setLastUpdated(new Date());
      setError(false);
    } catch (err) {
      console.error("Failed to fetch agent status:", err);
      // Fallback stub for demonstration/UI test if backend is offline
      if (!data) {
        setData({
           goal: { type: "ADMISSIONS", description: "Fill 500 seats with top candidates", progress: 412, target: 500, status: "RUNNING" },
           plan: {
             steps: [
               { step: "Scan document for academic scores", tool: "DOCUMENT_ANALYZER", reason: "Verify unverified applications" },
               { step: "Rank verified pool", tool: "RANKING_TOOL", reason: "Calculate merit list" }
             ]
           },
           decisions: [
             { title: "Rejected Candidate #8911", reason: "OCR verification failed. Subject marks did not sum to total." },
             { title: "Expanded Waitlist to 200", reason: "Historical admission yield for this batch indicates a 40% attrition rate." }
           ],
           logs: [
             { action: "Scanning 10 new applications", status: "SUCCESS" },
             { action: "DocumentAnalyzer Tool Executed", status: "SUCCESS" },
             { action: "Validating Hall Ticket #A01", status: "FAILED" },
             { action: "Retrying Hall Ticket validation...", status: "RETRYING" }
           ],
           status: "RUNNING"
        });
      }
      setLastUpdated(new Date());
    }
  }, [data]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // 3s polling per requirement
    return () => clearInterval(interval);
  }, [fetchData]);

  const triggerOverride = async (command) => {
    try {
      console.log(`[ADMIN CONTROL] Triggering ${command}`);
      await api.post("/agent/override", { command });
      // Instantly refresh UI state
      fetchData();
    } catch (err) {
      console.error(`Failed to execute override command: ${command}`);
    }
  };

  return { data, error, lastUpdated, triggerOverride };
}
