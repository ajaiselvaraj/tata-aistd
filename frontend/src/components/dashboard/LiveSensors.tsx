import React from "react";
import { Thermometer, Zap, Activity, Weight, Gauge, Fuel, MapPin, Battery, Link2, Link2Off } from "lucide-react";

interface LiveSensorsProps {
  telemetry: any;
}

export const LiveSensors: React.FC<LiveSensorsProps> = ({ telemetry }) => {
  if (!telemetry) {
    return (
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 h-full flex items-center justify-center text-gray-500 font-mono text-xs">
        Connecting to Sensors...
      </div>
    );
  }

  const getAlertStatus = (val: number, minNorm: number, maxNorm: number, maxCrit?: number) => {
    if (maxCrit && val >= maxCrit) return "text-red-500 bg-red-950/20 border-red-500/20";
    if (val < minNorm || val > maxNorm) return "text-amber-500 bg-amber-950/20 border-amber-500/20";
    return "text-emerald-400 bg-emerald-950/10 border-emerald-500/10";
  };

  const getPressureAlertStatus = (pressure: number) => {
    if (pressure > 500) return "text-red-500 bg-red-950/20 border-red-500/20"; // Cyber Attack
    if (pressure < 120 || pressure > 280) return "text-amber-500 bg-amber-950/20 border-amber-500/20";
    return "text-emerald-400 bg-emerald-950/10 border-emerald-500/10";
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
          <h3 className="text-sm font-semibold text-gray-200">Excavator Sensor Array</h3>
          <span className="text-[10px] text-gray-500 font-mono">9 Live Feeds</span>
        </div>

        {/* Telemetry entries list */}
        <div className="space-y-3.5">
          {/* 1. Engine Temperature */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-gray-400">
                <Thermometer className="h-3.5 w-3.5 text-blue-400" /> Engine Temp
              </span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${getAlertStatus(telemetry.engine_temp, 70, 90, 105)}`}>
                {telemetry.engine_temp} °C
              </span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  telemetry.engine_temp > 105 ? "bg-red-500" : telemetry.engine_temp > 90 ? "bg-amber-500" : "bg-blue-500"
                }`}
                style={{ width: `${Math.min(100, (telemetry.engine_temp / 130) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* 2. Hydraulic Pressure */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-gray-400">
                <Gauge className="h-3.5 w-3.5 text-emerald-400" /> Hydraulic Pressure
              </span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${getPressureAlertStatus(telemetry.hydraulic_pressure)}`}>
                {telemetry.hydraulic_pressure} bar
              </span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  telemetry.hydraulic_pressure > 500 ? "bg-red-500" : (telemetry.hydraulic_pressure < 120 || telemetry.hydraulic_pressure > 280) ? "bg-amber-500" : "bg-emerald-500"
                }`}
                style={{ width: `${Math.min(100, (telemetry.hydraulic_pressure > 500 ? 500 : telemetry.hydraulic_pressure / 350) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* 3. Engine Vibration */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-gray-400">
                <Activity className="h-3.5 w-3.5 text-amber-500" /> Vibration Level
              </span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${getAlertStatus(telemetry.vibration, 0, 4.0, 7.5)}`}>
                {telemetry.vibration} mm/s
              </span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  telemetry.vibration > 7.5 ? "bg-red-500" : telemetry.vibration > 4.0 ? "bg-amber-500" : "bg-amber-400"
                }`}
                style={{ width: `${Math.min(100, (telemetry.vibration / 10) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* 4. Bucket Load */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-gray-400">
                <Weight className="h-3.5 w-3.5 text-teal-400" /> Bucket Load
              </span>
              <span className="font-mono text-white text-xs">{telemetry.bucket_load} T</span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (telemetry.bucket_load / 5.5) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* 5. Engine RPM */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-gray-400">
                <Zap className="h-3.5 w-3.5 text-purple-400" /> Engine RPM
              </span>
              <span className="font-mono text-white text-xs">{Math.round(telemetry.engine_rpm)} RPM</span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (telemetry.engine_rpm / 2000) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* 6. Fuel Level */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="flex items-center gap-1.5 text-gray-400">
                <Fuel className="h-3.5 w-3.5 text-orange-400" /> Fuel Level
              </span>
              <span className="font-mono text-white text-xs">{telemetry.fuel_level.toFixed(2)}%</span>
            </div>
            <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  telemetry.fuel_level < 15 ? "bg-red-500 animate-pulse" : "bg-orange-400"
                }`}
                style={{ width: `${telemetry.fuel_level}%` }}
              ></div>
            </div>
          </div>

          {/* 7. GPS Position */}
          <div className="pt-2 border-t border-gray-800/80 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-gray-400">
              <MapPin className="h-3.5 w-3.5 text-pink-400" /> GPS Location
            </span>
            <span className="font-mono text-gray-300 text-xs select-all">
              {telemetry.gps_lat.toFixed(4)}, {telemetry.gps_lon.toFixed(4)}
            </span>
          </div>

          {/* 8. Battery Voltage */}
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-gray-400">
              <Battery className="h-3.5 w-3.5 text-yellow-400" /> Battery Voltage
            </span>
            <span className="font-mono text-gray-300 text-xs">
              {telemetry.battery_voltage.toFixed(1)} V
            </span>
          </div>

          {/* 9. Network Status */}
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-gray-400">
              {telemetry.internet_connected ? (
                <Link2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Link2Off className="h-3.5 w-3.5 text-red-400" />
              )}
              Network Stream
            </span>
            <span className={`font-mono text-xs font-semibold ${
              telemetry.internet_connected ? "text-emerald-400" : "text-red-400"
            }`}>
              {telemetry.internet_connected ? "REST/WS UP" : "LOCAL CACHE ONLY"}
            </span>
          </div>
        </div>
      </div>

      <div className="text-[9px] text-gray-500 italic mt-4 text-center font-mono">
        Telemetry synced locally via WebSocket protocol.
      </div>
    </div>
  );
};
