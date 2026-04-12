import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export default function SimulationLog() {
  const [logs, setLogs] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const logEndRef = useRef(null);

  const simulationFlow = [
    { type: "system", text: "Initializing HedgeFlow Orchestrator..." },
    { type: "python", text: "[Agent 1 - Signal Monitor] Booting Python analytics engine..." },
    { type: "python", text: "[Agent 1] Fetching live ticker data from PRISM endpoints API." },
    { type: "python", text: "[Agent 1] Analyzing top 15 pairs for statistical correlation." },
    { type: "python", text: "[Agent 1] Computed Pearson r for recent 90-day window." },
    { type: "signal", text: "[Agent 1] IDENTIFIED: High correlation divergence: ETH vs. OP (r=0.92)" },
    { type: "signal", text: "[Agent 1] Calculating z-score against moving average. Z-score is +2.34 (Threshold: 2.0)" },
    { type: "python", text: "[Agent 1] Pushing RAW SIGNAL to database." },
    { type: "system", text: "--------------------------------------------------------" },
    { type: "node", text: "[Agent 2 - Trade Watcher] Active in background. Polling recent signals..." },
    { type: "node", text: "[Agent 2] Found new RAW SIGNAL: Long OP, Short ETH." },
    { type: "node", text: "[Agent 2] Initiating LLM Hardening Protocol via Claude AI." },
    { type: "llm", text: ">> [Claude AI] Evaluating real-time market narratives and macroeconomic factors." },
    { type: "llm", text: ">> [Claude AI] Result: APPROVED. L2 scaling catalysts align with relative OP strength." },
    { type: "node", text: "[Agent 2] LLM Hardening PASSED. Running Risk Router checks..." },
    { type: "node", text: "[Agent 2] Max Position Size Check: OK. Margin availability: OK." },
    { type: "intent", text: "[Agent 2] Constructing Trade Intent Payload..." },
    { type: "intent", text: "[Agent 2] Signing Intent via EIP-712 standard using Agent Wallet (0xf5Bf...173E1)" },
    { type: "intent", text: "[Agent 2] Intent correctly signed. Submitting to On-Chain ValidationRegistry..." },
    { type: "system", text: "--------------------------------------------------------" },
    { type: "node", text: "[Agent 3 - Settler] Watching active intents and mempool transactions..." },
    { type: "contract", text: "[Smart Contract - AgentRegistry] Validating Agent ID 21." },
    { type: "contract", text: "[Smart Contract - ValidationRegistry] Verifying Agent Signature against EIP-712 payload." },
    { type: "node", text: "[Agent 3] Execution confirmed! Position securely bounded and tracked." },
    { type: "node", text: "[Agent 3] Monitoring local telemetry for settlement opportunities..." },
    { type: "system", text: "Spread reverting. Z-score normalizing (2.34 -> 0.81)..." },
    { type: "node", text: "[Agent 3] Target threshold reached. Initiating local settlement closing sequence." },
    { type: "contract", text: "[Smart Contract - ReputationRegistry] Updating metrics. Local PnL: +$24.50" },
    { type: "system", text: "Simulation Run Complete. Waiting for next cycle..." }
  ];

  useEffect(() => {
    let index = 0;
    
    const interval = setInterval(() => {
      if (index < simulationFlow.length) {
        setLogs((prev) => [...prev, simulationFlow[index]]);
        index++;
      } else {
        clearInterval(interval);
        setIsFinished(true);
      }
    }, 1200); // 1.2 seconds between logs for realistic feel

    return () => clearInterval(interval);
  }, []);

  // auto-scroll
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const getColorForType = (type) => {
    switch (type) {
      case "python": return "#4ade80";   // green
      case "signal": return "#facc15";   // green-yellow
      case "node": return "#38bdf8";     // yellow
      case "llm": return "#c084fc";      // purple
      case "intent": return "#fbbf24";   // gold
      case "contract": return "#f87171"; // pink/red
      case "system": return "#9ca3af";   // grey
      default: return "#ffffff";
    }
  };

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <Link to="/" className="nav-logo">HedgeFlow</Link>
          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/trade/latest">Trades</Link>
            <Link to="/simulation" className="active">Simulation</Link>
          </div>
        </div>
      </nav>

      <main className="page" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <header className="page-header">
          <h1>System Flow Simulation</h1>
          <p>Real-time emulation of the 3-agent architecture pipeline.</p>
        </header>

        <div 
          className="card" 
          style={{ 
            backgroundColor: "#000", 
            color: "#0f0", 
            fontFamily: "monospace", 
            padding: "1.5rem", 
            minHeight: "400px", 
            maxHeight: "500px", 
            overflowY: "auto", 
            borderRadius: "8px", 
            boxShadow: "inset 0 0 10px rgba(0,0,0,0.5)" 
          }}
        >
          <div style={{ marginBottom: "1rem", color: "#666" }}>
            HEDGEFLOW TERMINAL v1.0.3<br/>
            Running live architecture simulation...
          </div>
          
          {logs.map((log, idx) => (
            <div 
              key={idx} 
              style={{ 
                marginBottom: "0.5rem", 
                color: getColorForType(log.type),
                lineHeight: "1.5"
              }}
            >
              <span style={{ opacity: 0.5, marginRight: "0.5rem" }}>
                [{new Date().toISOString().split("T")[1].slice(0,8)}]
              </span>
              {log.text}
            </div>
          ))}
          
          {isFinished && (
            <div style={{ marginTop: "1.5rem", color: "#0f0", animation: "blink 1s infinite" }}>
              _
            </div>
          )}
          <style>{`
            @keyframes blink {
              0% { opacity: 1; }
              50% { opacity: 0; }
              100% { opacity: 1; }
            }
          `}</style>
          
          <div ref={logEndRef} />
        </div>
      </main>
    </>
  );
}