import React from "react";
import { Activity, ShieldAlert, Cpu, Award, Zap, RefreshCw } from "lucide-react";

interface KPICardsProps {
  telemetry: any;
  aiDecision: any;
  syncState: string;
}

export const KPICards: React.FC<KPICardsProps> = ({
  telemetry,
  aiDecision,
  syncState,
}) => {
  if (!telemetry) return null;

  const decisionState = telemetry.decision_state || "NORMAL";
  const internetConnected = telemetry.internet_connected;
  
  // Calculate machine health based on status
  let machineHealth = 100;
  if (decisionState === "WARNING") {
    machineHealth = 85;
  } else if (decisionState === "SAFE_MODE") {
    if (telemetry.scenario === "BEARING_FAILURE") {
      machineHealth = Math.max(50, 100 - (telemetry.engine_temp - 75) - (telemetry.vibration - 1.8) * 5);
    } else if (telemetry.scenario === "HYDRAULIC_LEAK") {
      machineHealth = Math.max(40, 100 - (200 - telemetry.hydraulic_pressure) / 2);
    } else {
      machineHealth = 70;
    }
  } else if (decisionState === "LOCKOUT") {
    machineHealth = 0; // Operational shutdown
  }
  machineHealth = Math.round(machineHealth);

  // Calculate cyber threat level
  let threatLevel = 0;
  if (aiDecision?.cyber_detection?.threat_detected) {
    threatLevel = aiDecision.cyber_detection.confidence || 95;
  } else if (decisionState === "WARNING") {
    threatLevel = 10;
  }
  threatLevel = Math.round(threatLevel);

  // Get Sync Badge State
  const getSyncStateDetails = () => {
    if (syncState && syncState !== "IDLE") {
      return { text: syncState, color: "text-amber-400 border-amber-500 bg-amber-950/20 animate-pulse" };
    }
    if (internetConnected) {
      return { text: "Cloud Synced", color: "text-emerald-400 border-emerald-500/30 bg-emerald-950/20" };
    }
    return { text: "Local Buffer Only", color: "text-blue-400 border-blue-500/30 bg-blue-950/20" };
  };

  const syncDetails = getSyncStateDetails();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 p-6 bg-[#0B1220]">
      {/* 1. Machine Health */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-gray-500">
          <span className="text-xs font-medium">Machine Health</span>
          <Activity className={`h-4 w-4 ${machineHealth > 80 ? "text-emerald-400" : machineHealth > 40 ? "text-amber-400" : "text-red-500"}`} />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold font-mono text-white">{machineHealth}%</div>
          <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                machineHealth > 80 ? "bg-emerald-500" : machineHealth > 40 ? "bg-amber-500" : "bg-red-500"
              }`}
              style={{ width: `${machineHealth}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 2. Threat Level */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-gray-500">
          <span className="text-xs font-medium">Cyber Threat Level</span>
          <ShieldAlert className={`h-4 w-4 ${threatLevel > 70 ? "text-red-500 animate-bounce" : threatLevel > 0 ? "text-amber-400" : "text-gray-500"}`} />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold font-mono text-white">{threatLevel}%</div>
          <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                threatLevel > 70 ? "bg-red-500" : threatLevel > 0 ? "bg-amber-500" : "bg-emerald-500"
              }`}
              style={{ width: `${threatLevel}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 3. Edge Latency */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-gray-500">
          <span className="text-xs font-medium">Edge Inference</span>
          <Cpu className="h-4 w-4 text-blue-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold font-mono text-white">
            {internetConnected ? "42.1ms" : "1.2ms"}
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            {internetConnected ? "Local inference + Cloud sync" : "Edge-autonomous loop"}
          </p>
        </div>
      </div>

      {/* 4. AI Confidence */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-gray-500">
          <span className="text-xs font-medium">AI Confidence</span>
          <Award className="h-4 w-4 text-purple-400" />
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold font-mono text-white">
            {aiDecision ? `${aiDecision.anomaly_detection?.confidence || aiDecision.cyber_detection?.confidence || 99}%` : "--"}
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            {decisionState === "LOCKOUT" ? "Cyber Rule Triggered" : "Isolation Forest Model"}
          </p>
        </div>
      </div>

      {/* 5. Control State */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-gray-500">
          <span className="text-xs font-medium">Decision Mode</span>
          <Zap className={`h-4 w-4 ${decisionState === "LOCKOUT" ? "text-red-500" : decisionState === "SAFE_MODE" ? "text-amber-500" : "text-emerald-400"}`} />
        </div>
        <div className="mt-2">
          <div className={`text-lg font-bold font-sans tracking-wide uppercase ${
            decisionState === "LOCKOUT" ? "text-red-500" : decisionState === "SAFE_MODE" ? "text-amber-500" : decisionState === "WARNING" ? "text-yellow-400" : "text-emerald-400"
          }`}>
            {decisionState.replace("_", " ")}
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            {decisionState === "LOCKOUT" ? "Engine Shut Down" : decisionState === "SAFE_MODE" ? "Throttled Safe Operation" : "Nominal Control Loop"}
          </p>
        </div>
      </div>

      {/* 6. Fleet Sync Status */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between text-gray-500">
          <span className="text-xs font-medium">Fleet Cloud Sync</span>
          <RefreshCw className={`h-4 w-4 text-gray-500 ${syncState && syncState !== "IDLE" ? "animate-spin text-amber-500" : ""}`} />
        </div>
        <div className="mt-2">
          <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded border ${syncDetails.color}`}>
            {syncDetails.text}
          </span>
          <p className="text-[10px] text-gray-500 mt-1.5">
            {internetConnected ? "Active synchronization" : "Local SQLite buffer active"}
          </p>
        </div>
      </div>
    </div>
  );
};
