import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface LiveChartsProps {
  history: any[];
}

export const LiveCharts: React.FC<LiveChartsProps> = ({ history }) => {
  // Format timestamp for X axis
  const chartData = history.map((h) => ({
    ...h,
    timeStr: h.timestamp ? new Date(h.timestamp).toLocaleTimeString([], { hour12: false }) : "",
  }));

  // Standard custom tooltip styled for dark industrial theme
  const CustomTooltip = ({ active, payload, label, unit }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111827] border border-gray-800 px-3 py-2 rounded-lg text-xs font-mono">
          <p className="text-gray-400 mb-1">{label}</p>
          <p className="text-white font-bold">
            Value: {payload[0].value} {unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 h-full">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-200">Real-Time Sensor Telemetry</h3>
          <p className="text-[10px] text-gray-500">1Hz sampling frequency. Highlighted safety parameters.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* 1. Engine Temperature */}
        <div className="bg-[#0B1220] border border-gray-800/80 rounded-lg p-3 h-[180px] flex flex-col justify-between">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-medium text-gray-400">Engine Temp (°C)</span>
            <span className="text-xs font-mono font-bold text-blue-400">
              {chartData[chartData.length - 1]?.engine_temp || "--"}°C
            </span>
          </div>
          <div className="w-full h-[120px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="timeStr" hide />
                <YAxis domain={[60, 130]} hide />
                <Tooltip content={<CustomTooltip unit="°C" />} />
                <ReferenceLine y={95} stroke="#EAB308" strokeDasharray="3 3" />
                <ReferenceLine y={110} stroke="#EF4444" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="engine_temp"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Hydraulic Pressure */}
        <div className="bg-[#0B1220] border border-gray-800/80 rounded-lg p-3 h-[180px] flex flex-col justify-between">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-medium text-gray-400">Hydraulic Pressure (bar)</span>
            <span className="text-xs font-mono font-bold text-emerald-400">
              {chartData[chartData.length - 1]?.hydraulic_pressure || "--"} bar
            </span>
          </div>
          <div className="w-full h-[120px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="timeStr" hide />
                <YAxis domain={[0, 450]} hide />
                <Tooltip content={<CustomTooltip unit="bar" />} />
                <ReferenceLine y={350} stroke="#EF4444" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="hydraulic_pressure"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Vibration */}
        <div className="bg-[#0B1220] border border-gray-800/80 rounded-lg p-3 h-[180px] flex flex-col justify-between">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-medium text-gray-400">Engine Vibration (mm/s)</span>
            <span className="text-xs font-mono font-bold text-amber-400">
              {chartData[chartData.length - 1]?.vibration || "--"} mm/s
            </span>
          </div>
          <div className="w-full h-[120px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="timeStr" hide />
                <YAxis domain={[0, 10]} hide />
                <Tooltip content={<CustomTooltip unit="mm/s" />} />
                <ReferenceLine y={4.5} stroke="#EAB308" strokeDasharray="3 3" />
                <ReferenceLine y={8.0} stroke="#EF4444" strokeDasharray="3 3" />
                <Line
                  type="monotone"
                  dataKey="vibration"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Engine RPM */}
        <div className="bg-[#0B1220] border border-gray-800/80 rounded-lg p-3 h-[180px] flex flex-col justify-between">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-medium text-gray-400">Engine RPM</span>
            <span className="text-xs font-mono font-bold text-purple-400">
              {chartData[chartData.length - 1]?.engine_rpm || "--"} RPM
            </span>
          </div>
          <div className="w-full h-[120px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="timeStr" hide />
                <YAxis domain={[0, 2000]} hide />
                <Tooltip content={<CustomTooltip unit="RPM" />} />
                <ReferenceLine y={1000} stroke="#F59E0B" strokeDasharray="2 2" />
                <Line
                  type="monotone"
                  dataKey="engine_rpm"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
