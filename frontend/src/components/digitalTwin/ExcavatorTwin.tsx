import React from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";

interface ExcavatorTwinProps {
  telemetry: any;
  aiDecision: any;
}

export const ExcavatorTwin: React.FC<ExcavatorTwinProps> = ({
  telemetry,
  aiDecision,
}) => {
  if (!telemetry) return null;

  const decisionState = telemetry.decision_state || "NORMAL";
  const scenario = telemetry.scenario || "NORMAL";

  // Color scheme based on state
  const getStateColors = () => {
    switch (decisionState) {
      case "LOCKOUT":
        return {
          primary: "#EF4444", // Red
          bgGlow: "rgba(239, 68, 68, 0.1)",
          stroke: "stroke-red-500",
          fill: "fill-red-500/20",
          text: "text-red-400 border-red-500 bg-red-950/30",
        };
      case "SAFE_MODE":
        return {
          primary: "#F59E0B", // Amber
          bgGlow: "rgba(245, 158, 11, 0.1)",
          stroke: "stroke-amber-500",
          fill: "fill-amber-500/20",
          text: "text-amber-400 border-amber-500 bg-amber-950/30",
        };
      case "WARNING":
        return {
          primary: "#EAB308", // Yellow
          bgGlow: "rgba(234, 179, 8, 0.05)",
          stroke: "stroke-yellow-500",
          fill: "fill-yellow-500/20",
          text: "text-yellow-400 border-yellow-500 bg-yellow-950/30",
        };
      default:
        return {
          primary: "#10B981", // Emerald
          bgGlow: "rgba(16, 185, 129, 0.05)",
          stroke: "stroke-emerald-500",
          fill: "fill-emerald-500/10",
          text: "text-emerald-400 border-emerald-500/30 bg-emerald-950/30",
        };
    }
  };

  const colors = getStateColors();

  // Determine active highlights for sensors
  const isVibrationTriggered = aiDecision?.anomaly_detection?.triggered_sensors?.includes("Vibration") || scenario === "BEARING_FAILURE";
  const isTempTriggered = aiDecision?.anomaly_detection?.triggered_sensors?.includes("Engine Temperature") || scenario === "BEARING_FAILURE";
  const isPressureTriggered = aiDecision?.cyber_detection?.triggered_sensors?.includes("Hydraulic Pressure") || scenario === "SENSOR_SPOOFING" || scenario === "HYDRAULIC_LEAK";
  const isGpsTriggered = aiDecision?.cyber_detection?.triggered_sensors?.includes("GPS Position") || scenario === "GPS_ATTACK";

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 flex flex-col items-center justify-between h-full relative overflow-hidden">
      {/* Background status grids */}
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-[0.02] pointer-events-none">
        {Array.from({ length: 36 }).map((_, i) => (
          <div key={i} className="border border-white"></div>
        ))}
      </div>

      {/* Top Details */}
      <div className="w-full flex items-center justify-between z-10">
        <div>
          <h3 className="text-sm font-semibold text-gray-200">Asset Twin Visualization</h3>
          <p className="text-[10px] text-gray-500 font-mono">NODE_ID: EX_350LC_01</p>
        </div>
        <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono border ${colors.text}`}>
          TWIN: {decisionState}
        </span>
      </div>

      {/* SVG Digital Twin representation */}
      <div className="w-full max-w-[420px] my-6 z-10 flex items-center justify-center relative">
        <svg
          viewBox="0 0 400 300"
          className="w-full h-auto drop-shadow-lg transition-all duration-300"
          style={{ filter: `drop-shadow(0 0 15px ${colors.bgGlow})` }}
        >
          {/* Grid lines in SVG background */}
          <line x1="20" y1="280" x2="380" y2="280" stroke="#374151" strokeWidth="2" strokeDasharray="4 4" />
          
          {/* TRACKS (Base) */}
          <g className={`transition-all duration-500 ${colors.stroke}`} strokeWidth="2.5" fill="none">
            {/* Main track plate */}
            <path d="M 60,260 L 220,260 A 15,15 0 0,1 235,275 A 15,15 0 0,1 220,290 L 60,290 A 15,15 0 0,1 45,275 A 15,15 0 0,1 60,260 Z" className="fill-gray-900" />
            {/* Inner drive wheels */}
            <circle cx="70" cy="275" r="10" className="fill-gray-800" />
            <circle cx="110" cy="275" r="10" className="fill-gray-800" />
            <circle cx="150" cy="275" r="10" className="fill-gray-800" />
            <circle cx="190" cy="275" r="10" className="fill-gray-800" />
            {/* Tracks wheel movement animation if NORMAL or WARNING */}
            {(decisionState === "NORMAL" || decisionState === "WARNING") && (
              <>
                <line x1="70" y1="265" x2="70" y2="285" className="stroke-gray-600 animate-spin origin-[70px_275px]" />
                <line x1="110" y1="265" x2="110" y2="285" className="stroke-gray-600 animate-spin origin-[110px_275px]" />
                <line x1="150" y1="265" x2="150" y2="285" className="stroke-gray-600 animate-spin origin-[150px_275px]" />
                <line x1="190" y1="265" x2="190" y2="285" className="stroke-gray-600 animate-spin origin-[190px_275px]" />
              </>
            )}
          </g>

          {/* CABIN & ENGINE DECK */}
          <g className={`transition-all duration-500 ${colors.stroke}`} strokeWidth="2.5" fill="none">
            {/* Connector turret */}
            <path d="M 120,260 L 120,240 L 160,240 L 160,260" className="fill-gray-800" />
            
            {/* Cabin Body */}
            <path d="M 80,240 L 80,180 L 105,160 L 140,160 L 200,180 L 200,240 Z" className={colors.fill} />
            
            {/* Cabin Windows */}
            <path d="M 140,165 L 190,182 L 190,210 L 140,210 Z" className="fill-blue-900/30 stroke-blue-400" strokeWidth="1.5" />
            
            {/* Counterweight */}
            <path d="M 80,240 L 60,230 L 60,195 L 80,180" className="fill-gray-800" />
          </g>

          {/* BOOM ARM */}
          <g className={`transition-all duration-500 ${colors.stroke}`} strokeWidth="2.5" fill="none">
            {/* Main pivot point */}
            <circle cx="185" cy="205" r="5" className="fill-gray-300" />
            
            {/* Boom Structure */}
            <path d="M 185,205 L 260,100 L 320,110" className="fill-none" />
            
            {/* Hydraulic Piston Cylinder for Boom */}
            <path d="M 160,240 L 220,150" stroke="#4B5563" strokeWidth="4" />
            <line x1="220" y1="150" x2="250" y2="110" className="stroke-gray-300" strokeWidth="2" />
          </g>

          {/* DIPPER (Stick) */}
          <g className={`transition-all duration-500 ${colors.stroke}`} strokeWidth="2.5" fill="none">
            {/* Pivot at end of Boom */}
            <circle cx="320" cy="110" r="4" className="fill-gray-300" />
            
            {/* Dipper Stick */}
            <path d="M 320,110 L 350,200" className="fill-none" />
            
            {/* Hydraulic cylinder on Stick */}
            <path d="M 255,103 L 305,108" stroke="#4B5563" strokeWidth="3.5" />
            <line x1="305" y1="108" x2="335" y2="140" className="stroke-gray-300" strokeWidth="1.8" />
          </g>

          {/* BUCKET */}
          <g className={`transition-all duration-500 ${colors.stroke}`} strokeWidth="2" fill="none">
            {/* Bucket Pivot */}
            <circle cx="350" cy="200" r="4" className="fill-gray-300" />
            
            {/* Bucket Graphic */}
            <path d="M 350,200 L 380,225 L 360,250 L 335,225 Z" className="fill-gray-900/60" />
            
            {/* Teeth */}
            <line x1="380" y1="225" x2="385" y2="230" strokeWidth="2" />
            <line x1="375" y1="231" x2="380" y2="236" strokeWidth="2" />
            <line x1="370" y1="237" x2="375" y2="242" strokeWidth="2" />
          </g>

          {/* SENSOR HOSTSPOTS */}
          
          {/* 1. Engine Block (Temp & Vibration) */}
          <g className="cursor-pointer">
            <line x1="100" y1="210" x2="40" y2="130" stroke="#4B5563" strokeWidth="1" strokeDasharray="2 2" />
            <circle
              cx="100"
              cy="210"
              r="6"
              className={`${
                isTempTriggered || isVibrationTriggered
                  ? "fill-red-500 animate-ping"
                  : "fill-blue-500"
              }`}
            />
            <circle
              cx="100"
              cy="210"
              r="4"
              className={`${
                isTempTriggered || isVibrationTriggered
                  ? "fill-red-600"
                  : "fill-blue-400"
              }`}
            />
          </g>

          {/* 2. Hydraulic Cylinder (Pressure) */}
          <g className="cursor-pointer">
            <line x1="200" y1="180" x2="280" y2="50" stroke="#4B5563" strokeWidth="1" strokeDasharray="2 2" />
            <circle
              cx="200"
              cy="180"
              r="6"
              className={`${isPressureTriggered ? "fill-red-500 animate-ping" : "fill-emerald-500"}`}
            />
            <circle
              cx="200"
              cy="180"
              r="4"
              className={`${isPressureTriggered ? "fill-red-600" : "fill-emerald-400"}`}
            />
          </g>

          {/* 3. Cabin (GPS / Telemetry Receiver) */}
          <g className="cursor-pointer">
            <line x1="165" y1="175" x2="165" y2="90" stroke="#4B5563" strokeWidth="1" strokeDasharray="2 2" />
            <circle
              cx="165"
              cy="175"
              r="6"
              className={`${isGpsTriggered ? "fill-red-500 animate-ping" : "fill-purple-500"}`}
            />
            <circle
              cx="165"
              cy="175"
              r="4"
              className={`${isGpsTriggered ? "fill-red-600" : "fill-purple-400"}`}
            />
          </g>
        </svg>

        {/* Hotspot callout banners */}
        {/* Engine Banner */}
        <div className="absolute top-[8%] left-[2%] bg-gray-900/90 border border-gray-800 px-2 py-1 rounded text-[10px] font-mono shadow-md">
          <div className="text-gray-400">ENGINE MODULE</div>
          <div className="flex gap-2">
            <span className={isTempTriggered ? "text-red-400 font-bold" : "text-gray-300"}>
              T: {telemetry.engine_temp}°C
            </span>
            <span className={isVibrationTriggered ? "text-red-400 font-bold" : "text-gray-300"}>
              V: {telemetry.vibration}mm/s
            </span>
          </div>
        </div>

        {/* Hydraulic Banner */}
        <div className="absolute top-[2%] right-[5%] bg-gray-900/90 border border-gray-800 px-2 py-1 rounded text-[10px] font-mono shadow-md">
          <div className="text-gray-400">HYDRAULIC NODE</div>
          <div className={isPressureTriggered ? "text-red-400 font-bold" : "text-gray-300"}>
            P: {telemetry.hydraulic_pressure} bar
          </div>
        </div>

        {/* GPS Banner */}
        <div className="absolute top-[25%] left-[26%] bg-gray-900/90 border border-gray-800 px-2 py-1 rounded text-[10px] font-mono shadow-md">
          <div className="text-gray-400">GPS RECEIVER</div>
          <div className={isGpsTriggered ? "text-red-400 font-bold" : "text-gray-300"}>
            Lat: {telemetry.gps_lat}
          </div>
        </div>
      </div>

      {/* State alerts footer */}
      <div className="w-full mt-2 z-10">
        {decisionState === "LOCKOUT" ? (
          <div className="flex items-center gap-2.5 p-3 rounded-lg border border-red-500/30 bg-red-950/20 text-red-400">
            <ShieldAlert className="h-5 w-5 shrink-0 animate-bounce" />
            <div className="text-xs">
              <span className="font-bold">CYBER INTERDICTION ENGAGED:</span> Engine lockout active. Network communications sandboxed.
            </div>
          </div>
        ) : decisionState === "SAFE_MODE" ? (
          <div className="flex items-center gap-2.5 p-3 rounded-lg border border-amber-500/30 bg-amber-950/20 text-amber-400">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div className="text-xs">
              <span className="font-bold">MECHANICAL SAFE MODE:</span> Machinery throttled to 60% capacity. Safe crawl operational.
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 p-3 rounded-lg border border-emerald-500/20 bg-emerald-950/10 text-emerald-400">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <div className="text-xs">
              <span className="font-bold">DIGITAL IMMUNE SHIELD:</span> Local engine and cyber networks reporting nominal status.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
