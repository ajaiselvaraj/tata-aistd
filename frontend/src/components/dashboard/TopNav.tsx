import React from "react";
import { Cpu, Wifi, WifiOff, Clock, User } from "lucide-react";

interface TopNavProps {
  internetConnected: boolean;
  decisionState: string;
  onToggleInternet: (connected: boolean) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  internetConnected,
  decisionState,
  onToggleInternet,
}) => {
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getStateStyles = () => {
    switch (decisionState) {
      case "LOCKOUT":
        return "border-red-500 bg-red-950/50 text-red-400";
      case "SAFE_MODE":
        return "border-amber-500 bg-amber-950/50 text-amber-400";
      case "WARNING":
        return "border-yellow-500 bg-yellow-950/50 text-yellow-400";
      default:
        return "border-emerald-500 bg-emerald-950/50 text-emerald-400";
    }
  };

  return (
    <header className="border-b border-gray-800 bg-[#0B1220] px-6 py-4 flex items-center justify-between">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="bg-blue-600/20 border border-blue-500/30 p-2 rounded-lg text-blue-400">
          <Cpu className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            SentinelEdge
            <span className="text-xs px-2 py-0.5 rounded border border-blue-500/30 text-blue-400 bg-blue-950/30 font-medium">
              Edge DIS v1.0
            </span>
          </h1>
          <p className="text-xs text-gray-400">Tata Technologies Edge AI Challenge</p>
        </div>
      </div>

      {/* Center status indicator */}
      <div className="hidden md:flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="h-2 w-2 rounded-full bg-blue-500"></span>
          <span>Asset: EX-350LC Smart Excavator</span>
        </div>
        
        <div className={`px-3 py-1 rounded-full border text-xs font-semibold tracking-wider ${getStateStyles()}`}>
          SYSTEM STATE: {decisionState}
        </div>
      </div>

      {/* System stats & settings */}
      <div className="flex items-center gap-4">
        {/* Latency Indicator */}
        <div className="text-right hidden sm:block">
          <div className="text-xs text-gray-500">Edge Latency</div>
          <div className="text-sm font-semibold font-mono text-emerald-400">
            {internetConnected ? "42 ms" : "1.2 ms"}
          </div>
        </div>

        {/* Cloud Connection toggle button */}
        <button
          onClick={() => onToggleInternet(!internetConnected)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
            internetConnected
              ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/40"
              : "bg-red-950/20 border-red-500/30 text-red-400 hover:bg-red-950/40"
          }`}
          title="Click to toggle network connectivity status"
        >
          {internetConnected ? (
            <>
              <Wifi className="h-4 w-4" />
              <span>CLOUD SYNC: ACTIVE</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4" />
              <span>EDGE-ONLY MODE</span>
            </>
          )}
        </button>

        {/* Timer display */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-300">
          <Clock className="h-3.5 w-3.5 text-gray-500" />
          <span>{time.toLocaleTimeString()}</span>
        </div>

        {/* User profile (mock) */}
        <div className="flex items-center gap-2 pl-2 border-l border-gray-800">
          <div className="h-8 w-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <User className="h-4 w-4" />
          </div>
          <div className="text-left hidden lg:block">
            <div className="text-xs text-white font-medium font-sans">A. Johnson</div>
            <div className="text-[10px] text-gray-500">Fleet Supervisor</div>
          </div>
        </div>
      </div>
    </header>
  );
};
