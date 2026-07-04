import { useEffect, useState, useRef } from "react";
import { TopNav } from "./components/dashboard/TopNav";
import { KPICards } from "./components/dashboard/KPICards";
import { LiveSensors } from "./components/dashboard/LiveSensors";
import { ExcavatorTwin } from "./components/digitalTwin/ExcavatorTwin";
import { ExplainableAIPanel } from "./components/ai/ExplainableAIPanel";
import { LiveCharts } from "./components/charts/LiveCharts";
import { EventTimeline } from "./components/timeline/EventTimeline";
import { DemoControls } from "./components/controls/DemoControls";
import { Presentation, LayoutDashboard, Cpu } from "lucide-react";


export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "architecture" | "slides">("dashboard");
  const [telemetry, setTelemetry] = useState<any>(null);
  const [aiDecision, setAiDecision] = useState<any>(null);
  const [syncState, setSyncState] = useState<string>("IDLE");
  const [logs, setLogs] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [onnxSupport, setOnnxSupport] = useState<string>("");
  
  const wsRef = useRef<WebSocket | null>(null);

  // Connect to backend WebSocket
  const connectWebSocket = () => {
    console.log("Connecting to WebSocket...");
    const ws = new WebSocket("ws://localhost:8000/ws/telemetry");
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected.");
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "INITIAL_STATE") {
        setLogs(msg.logs);
        setSyncState(msg.sync_state);
        setOnnxSupport(msg.onnx_support);
      } else if (msg.type === "TELEMETRY") {
        setTelemetry(msg.telemetry);
        setAiDecision(msg.ai_decision);
        setSyncState(msg.sync_state);
        
        // Append telemetry point to history
        setHistory((prev) => {
          const next = [...prev, msg.telemetry];
          if (next.length > 30) {
            next.shift(); // Keep last 30 readings
          }
          return next;
        });
      } else if (msg.type === "SYNC_UPDATE") {
        setSyncState(msg.sync_state);
        // Refresh logs list upon sync completion
        fetchLogs();
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected. Retrying in 3 seconds...");
      setWsConnected(false);
      setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
      ws.close();
    };
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/logs");
      const data = await res.json();
      setLogs(data);
    } catch (e) {
      console.error("Error fetching logs:", e);
    }
  };

  useEffect(() => {
    connectWebSocket();
    fetchLogs();
    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // REST handlers for controls
  const handleInjectScenario = async (scenario: string) => {
    try {
      await fetch("http://localhost:8000/api/inject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario }),
      });
      fetchLogs();
    } catch (e) {
      console.error("Error injecting scenario:", e);
    }
  };

  const handleToggleInternet = async (connected: boolean) => {
    try {
      await fetch("http://localhost:8000/api/internet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connected }),
      });
      fetchLogs();
    } catch (e) {
      console.error("Error setting internet state:", e);
    }
  };

  const handleReset = async () => {
    try {
      await fetch("http://localhost:8000/api/reset", { method: "POST" });
      setHistory([]);
      fetchLogs();
    } catch (e) {
      console.error("Error resetting machine:", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1220] text-gray-100 flex flex-col font-sans">
      {/* Top Nav */}
      <TopNav
        internetConnected={telemetry ? telemetry.internet_connected : true}
        decisionState={telemetry ? telemetry.decision_state : "NORMAL"}
        onToggleInternet={handleToggleInternet}
      />

      {/* Tabs Selector Bar */}
      <div className="bg-[#0B1220] border-b border-gray-800 px-6 py-2 flex items-center gap-3">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "dashboard"
              ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          DIS Live Dashboard
        </button>

        <button
          onClick={() => setActiveTab("architecture")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "architecture"
              ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Cpu className="h-4 w-4" />
          System Architecture
        </button>

        <button
          onClick={() => setActiveTab("slides")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            activeTab === "slides"
              ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Presentation className="h-4 w-4" />
          Tata Presentation Pitch
        </button>

        {!wsConnected && (
          <span className="ml-auto text-[10px] bg-red-950/20 border border-red-500/20 text-red-400 px-2.5 py-1 rounded font-mono animate-pulse">
            API SERVER OFFLINE - RECONNECTING...
          </span>
        )}
      </div>

      {/* Tab Contents */}
      {activeTab === "dashboard" && (
        <>
          {/* Top KPI row */}
          <KPICards
            telemetry={telemetry}
            aiDecision={aiDecision}
            syncState={syncState}
          />

          {/* Main Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 p-6 flex-grow">
            {/* Left Column: Live Sensors (25% equivalent) */}
            <div className="xl:col-span-3">
              <LiveSensors telemetry={telemetry} />
            </div>

            {/* Center Column: Digital Twin (42% equivalent) */}
            <div className="xl:col-span-5">
              <ExcavatorTwin telemetry={telemetry} aiDecision={aiDecision} />
            </div>

            {/* Right Column: Explainable AI & Decider (33% equivalent) */}
            <div className="xl:col-span-4">
              <ExplainableAIPanel aiDecision={aiDecision} onnxSupport={onnxSupport} />
            </div>

            {/* Bottom Row Grid */}
            <div className="xl:col-span-4">
              <DemoControls
                currentScenario={telemetry ? telemetry.scenario : "NORMAL"}
                internetConnected={telemetry ? telemetry.internet_connected : true}
                onInjectScenario={handleInjectScenario}
                onToggleInternet={handleToggleInternet}
                onReset={handleReset}
              />
            </div>

            <div className="xl:col-span-4">
              <LiveCharts history={history} />
            </div>

            <div className="xl:col-span-4">
              <EventTimeline logs={logs} />
            </div>
          </div>
        </>
      )}

      {activeTab === "architecture" && (
        <div className="p-8 max-w-4xl mx-auto space-y-8 flex-grow">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-4 border-b border-gray-800 pb-3 flex items-center gap-2">
              <Cpu className="h-6 w-6 text-blue-400" />
              SentinelEdge Pipeline Architecture
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed mb-6">
              SentinelEdge implements a dual-vector Digital Immune System directly at the asset edge. 
              The system operates completely sandboxed without cloud dependencies, guaranteeing microsecond latency and immediate fail-safes during cyber attacks or mechanical faults.
            </p>

            {/* Visual flow chart diagram using CSS */}
            <div className="bg-[#0B1220] border border-gray-800 rounded-lg p-6 font-mono text-xs text-gray-300 space-y-4">
              <div className="text-center font-bold text-blue-400 uppercase tracking-wider mb-2">IMMUNE SIGNAL PIPELINE</div>
              
              <div className="flex flex-col items-center gap-2">
                <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded w-64 text-center">
                  <div className="font-bold text-white">Smart Excavator Array</div>
                  <div className="text-[10px] text-gray-500">Engine, Hydraulics, Vibration, GPS</div>
                </div>
                <div className="h-6 w-0.5 bg-gray-700"></div>

                <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded w-64 text-center">
                  <div className="font-bold text-white">1Hz Telemetry Collector</div>
                  <div className="text-[10px] text-gray-500">Edge Local Sensor Bus</div>
                </div>
                <div className="h-6 w-0.5 bg-gray-700"></div>

                <div className="grid grid-cols-2 gap-8 w-full max-w-lg">
                  <div className="px-4 py-2 bg-amber-950/20 border border-amber-500/30 rounded text-center">
                    <div className="font-bold text-amber-400">Mechanical Engine</div>
                    <div className="text-[10px] text-gray-400">Isolation Forest (ML)</div>
                    <div className="text-[9px] text-gray-500">Unsupervised anomaly scoring</div>
                  </div>

                  <div className="px-4 py-2 bg-red-950/20 border border-red-500/30 rounded text-center">
                    <div className="font-bold text-red-400">Cyber Rule Engine</div>
                    <div className="text-[10px] text-gray-400">Plausibility Checks</div>
                    <div className="text-[9px] text-gray-500">Replays, GPS jumps, Spoofs</div>
                  </div>
                </div>
                
                <div className="h-6 w-0.5 bg-gray-700"></div>

                <div className="px-4 py-2 bg-blue-950/20 border border-blue-500/30 rounded w-64 text-center">
                  <div className="font-bold text-blue-400">Edge Decision Engine</div>
                  <div className="text-[10px] text-gray-400">Deterministic State Machine</div>
                  <div className="text-[9px] text-gray-500">NORMAL ➔ WARNING ➔ SAFE ➔ LOCK</div>
                </div>
                <div className="h-6 w-0.5 bg-gray-700"></div>

                <div className="grid grid-cols-2 gap-8 w-full max-w-lg">
                  <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded text-center">
                    <div className="font-bold text-white">Local Safety Action</div>
                    <div className="text-[10px] text-gray-400">Physical shutdown / Throttle</div>
                    <div className="text-[9px] text-gray-500">Edge Hardwired Relay</div>
                  </div>

                  <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded text-center">
                    <div className="font-bold text-white">Local SQLite Logger</div>
                    <div className="text-[10px] text-gray-400">Offline Event Store</div>
                    <div className="text-[9px] text-gray-500">Indexed incident buffer</div>
                  </div>
                </div>

                <div className="h-6 w-0.5 bg-gray-700"></div>

                <div className="px-4 py-2 bg-emerald-950/20 border border-emerald-500/30 rounded w-64 text-center">
                  <div className="font-bold text-emerald-400">Fleet Synchronizer</div>
                  <div className="text-[10px] text-gray-400">Recon Engine (on connection)</div>
                  <div className="text-[9px] text-gray-500">Upload ➔ Audit ➔ Fleet Synced</div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 text-sm text-gray-400 space-y-3">
              <h4 className="font-bold text-white">Key Innovation Highlights:</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong className="text-gray-200">Unsupervised Edge ML:</strong> Isolation Forest fitted locally sets dynamic baseline of wear and tear, avoiding static alarm ranges.</li>
                <li><strong className="text-gray-200">Cyber-Physical Plausibility:</strong> Validates physics boundaries (like GPS distance-time bounds or pressure limits) to block spoofing injection.</li>
                <li><strong className="text-gray-200">Local SQLite Log Buffer:</strong> Ensures forensic audit records survive deep mines or total satellite connectivity outages.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === "slides" && (
        <div className="p-8 max-w-4xl mx-auto space-y-8 flex-grow">
          {/* Slides Deck container */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-800 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Presentation className="h-6 w-6 text-blue-400" />
                Tata Technologies Edge AI Presentation Slide Deck
              </span>
              <span className="text-xs text-gray-500 font-mono">12-Slide Outline</span>
            </h2>

            {/* Simulated slides viewer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Slide 1 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 1: Title</div>
                  <h4 className="text-sm font-bold text-white mt-1">SentinelEdge: AI-Powered Digital Immune System</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Edge-native cybersecurity & mechanical fault isolation for Smart connected heavy assets.
                </p>
              </div>

              {/* Slide 2 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 2: Problem</div>
                  <h4 className="text-sm font-bold text-white mt-1">Industrial Edge Vulnerabilities</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Connectivity increases attack surfaces: spoofed telemetry, replay injectors, and slow failure detection lead to accidents.
                </p>
              </div>

              {/* Slide 3 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 3: Proposed Solution</div>
                  <h4 className="text-sm font-bold text-white mt-1">SentinelEdge Digital Immune Shield</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  An edge-running state computer that detects anomalies using ML and rules locally, executing zero-cloud safety.
                </p>
              </div>

              {/* Slide 4 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 4: Architecture</div>
                  <h4 className="text-sm font-bold text-white mt-1">Autonomous Cyber-Physical Framework</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Telemetry Collector ➔ Isolation Forest & Rule Engines ➔ Decision State Machine ➔ SQLite Forensics.
                </p>
              </div>

              {/* Slide 5 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 5: Technology Stack</div>
                  <h4 className="text-sm font-bold text-white mt-1">Enterprise Open Source Edge Stack</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  FastAPI, Python, Scikit-learn (Isolation Forest), React, TypeScript, Tailwind CSS, Recharts, and SQLite.
                </p>
              </div>

              {/* Slide 6 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 6: Unsupervised AI</div>
                  <h4 className="text-sm font-bold text-white mt-1">High-Dimensional Anomaly Isolation</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Isolation Forest maps joint behaviors of temperature & vibration. Flags bearing wear without static limits.
                </p>
              </div>

              {/* Slide 7 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 7: Cyber Defence Engine</div>
                  <h4 className="text-sm font-bold text-white mt-1">Cyber-Physical Rule Checks</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Blocks sensor spoofing and GPS spoofing by checking physical plausibility (maximum travel speed, sensor limits).
                </p>
              </div>

              {/* Slide 8 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 8: Explainable AI</div>
                  <h4 className="text-sm font-bold text-white mt-1">XAI Reasoning & Transparency</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Provides exact Z-score deviations and triggered sensors to answer WHY the machine entered Safe Mode or Lockout.
                </p>
              </div>

              {/* Slide 9 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 9: Offline Resilience</div>
                  <h4 className="text-sm font-bold text-white mt-1">Database Buffer & Local Sync</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  SQLite keeps local logs. When reconnected, triggers reconciliation: Uploading ➔ Auditing ➔ Fleet Synced.
                </p>
              </div>

              {/* Slide 10 */}
              <div className="bg-[#0B1220] border border-gray-800 p-5 rounded-lg flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">Slide 10: Business Impact</div>
                  <h4 className="text-sm font-bold text-white mt-1">Uptime, Safety & Cost Reductions</h4>
                </div>
                <p className="text-[11px] text-gray-400 mt-2">
                  Prevents critical engine blowouts, protects operators from spoofed control overrides, and eliminates cloud dependency costs.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-950/80 border-t border-gray-900 px-6 py-4 flex items-center justify-between text-xs text-gray-500 font-mono">
        <span>SentinelEdge DIS System Node 01</span>
        <span>Tata Technologies Edge AI Challenge Prototype</span>
        <span>Secure Local Connection Established</span>
      </footer>
    </div>
  );
}
