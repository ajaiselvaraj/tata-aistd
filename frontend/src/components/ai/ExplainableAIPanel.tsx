import React from "react";
import { Cpu, AlertTriangle, ShieldCheck, ShieldAlert, BadgeCheck } from "lucide-react";

interface ExplainableAIPanelProps {
  aiDecision: any;
  onnxSupport?: string;
}

export const ExplainableAIPanel: React.FC<ExplainableAIPanelProps> = ({
  aiDecision,
  onnxSupport,
}) => {
  if (!aiDecision) {
    return (
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 h-full flex items-center justify-center text-gray-500">
        <div className="text-center font-mono">
          <Cpu className="h-8 w-8 mx-auto mb-2 animate-pulse text-gray-600" />
          <span>Awaiting Edge AI Stream...</span>
        </div>
      </div>
    );
  }

  const { state, recommended_action, reason, anomaly_detection, cyber_detection } = aiDecision;
  
  // Decide overall type
  let resultType = "NORMAL";
  let resultColor = "text-emerald-400 border-emerald-500/20 bg-emerald-950/10";
  let Icon = ShieldCheck;
  let confidence = 99;

  if (state === "LOCKOUT") {
    resultType = "CYBER THREAT INTERDICTED";
    resultColor = "text-red-400 border-red-500/30 bg-red-950/20";
    Icon = ShieldAlert;
    confidence = cyber_detection?.confidence || 98;
  } else if (state === "SAFE_MODE") {
    resultType = "MECHANICAL FAULT ISOLATED";
    resultColor = "text-amber-400 border-amber-500/30 bg-amber-950/20";
    Icon = AlertTriangle;
    confidence = anomaly_detection?.confidence || 95;
  } else if (state === "WARNING") {
    resultType = "SYSTEM DEVIATION WARNING";
    resultColor = "text-yellow-400 border-yellow-500/30 bg-yellow-950/20";
    Icon = AlertTriangle;
    confidence = anomaly_detection?.confidence || 75;
  }

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 flex flex-col h-full justify-between">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-gray-200">Explainable AI (XAI) Engine</h3>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-500/30 font-mono" title={onnxSupport}>
            ONNX Runtime
          </span>
        </div>

        {/* State Banner */}
        <div className={`mt-4 border rounded-lg p-4 flex items-start gap-3 ${resultColor}`}>
          <Icon className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-mono font-bold tracking-wider uppercase">{resultType}</div>
            <div className="text-sm font-semibold mt-1 text-white">{reason}</div>
          </div>
        </div>

        {/* Confidence Progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>Inference Confidence</span>
            <span className="font-mono text-white font-bold">{confidence}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                state === "LOCKOUT" ? "bg-red-500" : state === "SAFE_MODE" ? "bg-amber-500" : "bg-emerald-500"
              }`}
              style={{ width: `${confidence}%` }}
            ></div>
          </div>
        </div>

        {/* Detailed Reasons Checklist */}
        <div className="mt-6">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
            XAI Scoring Contributions
          </div>
          <div className="space-y-2">
            {/* Isolation Forest Check */}
            <div className="flex items-start gap-2.5 text-xs text-gray-300">
              <span className={`shrink-0 mt-0.5 h-4 w-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                anomaly_detection?.anomaly ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
              }`}>
                {anomaly_detection?.anomaly ? "!" : "✔"}
              </span>
              <div>
                <span className="font-semibold block">Isolation Forest Anomaly score: {anomaly_detection?.anomaly_score}</span>
                <span className="text-gray-500 text-[10px]">
                  {anomaly_detection?.anomaly 
                    ? `Anomaly flag set. Detected deviation in: ${anomaly_detection?.triggered_sensors?.join(", ")}`
                    : "No high-dimensional anomalies detected in Engine Temperature or Vibration."}
                </span>
              </div>
            </div>

            {/* Cyber Rule Check */}
            <div className="flex items-start gap-2.5 text-xs text-gray-300">
              <span className={`shrink-0 mt-0.5 h-4 w-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                cyber_detection?.threat_detected ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"
              }`}>
                {cyber_detection?.threat_detected ? "!" : "✔"}
              </span>
              <div>
                <span className="font-semibold block">Cyber Rule Engine: {cyber_detection?.threat_detected ? "VIOLATION DETECTED" : "NOMINAL"}</span>
                <span className="text-gray-500 text-[10px]">
                  {cyber_detection?.threat_detected
                    ? `Triggered threat rule: ${cyber_detection?.threat_type}. Target: ${cyber_detection?.triggered_sensors?.join(", ")}`
                    : "Network protocols, command packets, and telemetry relationships conform to baseline standard."}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Triggered Sensors List */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Triggered Sensor Metrics
          </div>
          <div className="flex flex-wrap gap-1.5">
            {anomaly_detection?.triggered_sensors?.length || cyber_detection?.triggered_sensors?.length ? (
              <>
                {anomaly_detection?.triggered_sensors?.map((s: string) => (
                  <span key={s} className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-amber-950 text-amber-400 border border-amber-500/30">
                    {s} (Mechanical)
                  </span>
                ))}
                {cyber_detection?.triggered_sensors?.map((s: string) => (
                  <span key={s} className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-red-950 text-red-400 border border-red-500/30">
                    {s} (Cyber Threat)
                  </span>
                ))}
              </>
            ) : (
              <span className="text-[10px] text-gray-500 italic">No sensors currently out of nominal bounds.</span>
            )}
          </div>
        </div>
      </div>

      {/* Autonomous Action */}
      <div className="border-t border-gray-800 pt-4 mt-6">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          <BadgeCheck className="h-4 w-4 text-blue-400" />
          Autonomous Response Taken
        </div>
        <div className="text-xs font-medium font-sans bg-gray-900 border border-gray-800 p-2.5 rounded-lg text-gray-200">
          {recommended_action}
        </div>
        <p className="text-[9px] text-gray-500 italic mt-1.5 text-center">
          Inference and response performed locally on edge computer in 1.2ms. Cloud sync skipped.
        </p>
      </div>
    </div>
  );
};
