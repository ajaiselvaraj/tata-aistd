import React from "react";
import { Play, Flame, AlertTriangle, ShieldAlert, Navigation, Wifi, WifiOff, RotateCcw } from "lucide-react";

interface DemoControlsProps {
  currentScenario: string;
  internetConnected: boolean;
  onInjectScenario: (scenario: string) => void;
  onToggleInternet: (connected: boolean) => void;
  onReset: () => void;
}

export const DemoControls: React.FC<DemoControlsProps> = ({
  currentScenario,
  internetConnected,
  onInjectScenario,
  onToggleInternet,
  onReset,
}) => {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-5">
          <h3 className="text-sm font-semibold text-gray-200">Edge Scenario Injector</h3>
          <span className="text-[10px] text-gray-500 font-mono">Demo Control Panel</span>
        </div>

        {/* Buttons and descriptors grid */}
        <div className="space-y-4">
          
          {/* Scenario 1: Normal */}
          <button
            onClick={() => onInjectScenario("NORMAL")}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
              currentScenario === "NORMAL"
                ? "bg-emerald-950/20 border-emerald-500 text-emerald-400"
                : "bg-[#0B1220] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <Play className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">1. Normal Operation</div>
                <div className="text-[9px] text-gray-500 mt-0.5">Machinery healthy, no alarms. Telemetry within nominal ranges.</div>
              </div>
            </div>
          </button>

          {/* Scenario 2: Bearing Failure */}
          <button
            onClick={() => onInjectScenario("BEARING_FAILURE")}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
              currentScenario === "BEARING_FAILURE"
                ? "bg-amber-950/20 border-amber-500 text-amber-400"
                : "bg-[#0B1220] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <Flame className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">2. Inject Bearing Wear (Fault)</div>
                <div className="text-[9px] text-gray-500 mt-0.5">Vibration & temp climb gradually. Isolation Forest flags mechanical anomaly → Safe Mode.</div>
              </div>
            </div>
          </button>

          {/* Scenario 3: Hydraulic Leak */}
          <button
            onClick={() => onInjectScenario("HYDRAULIC_LEAK")}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
              currentScenario === "HYDRAULIC_LEAK"
                ? "bg-amber-950/20 border-amber-600 text-amber-400"
                : "bg-[#0B1220] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">3. Inject Hydraulic Leak (Fault)</div>
                <div className="text-[9px] text-gray-500 mt-0.5">Gradual pressure loss at stable RPM. Model flags physical correlation drift → Safe Mode.</div>
              </div>
            </div>
          </button>

          {/* Scenario 4: Sensor Spoofing */}
          <button
            onClick={() => onInjectScenario("SENSOR_SPOOFING")}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
              currentScenario === "SENSOR_SPOOFING"
                ? "bg-red-950/20 border-red-500 text-red-400"
                : "bg-[#0B1220] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">4. Sensor Spoofing Attack (Cyber)</div>
                <div className="text-[9px] text-gray-500 mt-0.5">Hydraulic pressure climbs instantly to 9999 bar. Cyber Engine triggers Lockout.</div>
              </div>
            </div>
          </button>

          {/* Scenario 5: GPS Attack */}
          <button
            onClick={() => onInjectScenario("GPS_ATTACK")}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
              currentScenario === "GPS_ATTACK"
                ? "bg-red-950/20 border-red-600 text-red-400"
                : "bg-[#0B1220] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <Navigation className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">5. GPS Teleportation Attack (Cyber)</div>
                <div className="text-[9px] text-gray-500 mt-0.5">GPS location jumps 150km. Impossible speed triggers cyber rules → Lockout.</div>
              </div>
            </div>
          </button>

          {/* Internet Toggle */}
          <button
            onClick={() => onToggleInternet(!internetConnected)}
            className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-all ${
              !internetConnected
                ? "bg-blue-950/20 border-blue-500 text-blue-400"
                : "bg-[#0B1220] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white"
            }`}
          >
            <div className="flex items-center gap-3">
              {internetConnected ? <WifiOff className="h-4 w-4 shrink-0" /> : <Wifi className="h-4 w-4 shrink-0" />}
              <div>
                <div className="text-xs font-semibold">
                  {internetConnected ? "6. Simulate Internet Outage" : "6. Restore Internet Connection"}
                </div>
                <div className="text-[9px] text-gray-500 mt-0.5">
                  {internetConnected
                    ? "Disconnect cloud. Edge AI continues logging and deciding locally."
                    : "Reconnect cloud. Upload offline buffer, run audit, and sync fleet status."}
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Global reset button */}
      <button
        onClick={onReset}
        className="w-full mt-6 flex items-center justify-center gap-2 p-3 border border-dashed border-gray-800 hover:border-gray-600 text-xs text-gray-400 hover:text-white rounded-lg transition-colors font-mono uppercase tracking-wider"
      >
        <RotateCcw className="h-4 w-4" />
        Reset Machinery System
      </button>
    </div>
  );
};
