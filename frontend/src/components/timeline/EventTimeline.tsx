import React from "react";
import { ListFilter, ShieldAlert, AlertTriangle, Info, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

interface EventTimelineProps {
  logs: any[];
}

export const EventTimeline: React.FC<EventTimelineProps> = ({ logs }) => {
  const [expandedLogId, setExpandedLogId] = React.useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  const getLogStyles = (type: string) => {
    switch (type.toUpperCase()) {
      case "CYBER_ATTACK":
        return {
          icon: ShieldAlert,
          iconColor: "text-red-500",
          bgColor: "bg-red-950/20 border-red-500/30",
          marker: "bg-red-500 ring-red-500/20",
        };
      case "FAULT":
        return {
          icon: AlertTriangle,
          iconColor: "text-amber-500",
          bgColor: "bg-amber-950/20 border-amber-500/30",
          marker: "bg-amber-500 ring-amber-500/20",
        };
      case "WARNING":
        return {
          icon: AlertTriangle,
          iconColor: "text-yellow-400",
          bgColor: "bg-yellow-950/10 border-yellow-500/20",
          marker: "bg-yellow-400 ring-yellow-400/20",
        };
      case "SYNC":
        return {
          icon: RefreshCw,
          iconColor: "text-emerald-400",
          bgColor: "bg-emerald-950/10 border-emerald-500/20",
          marker: "bg-emerald-400 ring-emerald-400/20",
        };
      default:
        return {
          icon: Info,
          iconColor: "text-blue-400",
          bgColor: "bg-blue-950/10 border-blue-500/20",
          marker: "bg-blue-400 ring-blue-400/20",
        };
    }
  };

  const formatTimestamp = (ts: string) => {
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return ts;
    }
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <ListFilter className="h-5 w-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-gray-200">Incident Event Timeline</h3>
          </div>
          <span className="text-[10px] text-gray-500 font-mono">SQLite Buffer</span>
        </div>

        {/* Scrollable list */}
        <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1">
          {logs.length === 0 ? (
            <div className="text-center text-gray-500 text-xs py-8 italic font-sans">
              No logs recorded in current session database.
            </div>
          ) : (
            logs.map((log) => {
              const styles = getLogStyles(log.event_type);
              const isExpanded = expandedLogId === log.id;
              
              // Load details if present
              let parsedDetails = null;
              if (log.details) {
                try {
                  parsedDetails = typeof log.details === "string" ? JSON.parse(log.details) : log.details;
                } catch {
                  parsedDetails = log.details;
                }
              }

              return (
                <div
                  key={log.id}
                  className={`border rounded-lg p-3 transition-all duration-200 ${styles.bgColor}`}
                >
                  <div className="flex items-start justify-between gap-2 cursor-pointer" onClick={() => toggleExpand(log.id)}>
                    <div className="flex gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ring-4 mt-1.5 shrink-0 ${styles.marker}`}></span>
                      <div>
                        <div className="text-xs font-semibold text-white">{log.message}</div>
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500 font-mono">
                          <span>{formatTimestamp(log.timestamp)}</span>
                          <span>•</span>
                          <span className="uppercase text-[9px] font-bold">{log.event_type}</span>
                          <span>•</span>
                          <span className="uppercase tracking-wider font-semibold text-gray-400">
                            State: {log.state}
                          </span>
                          <span>•</span>
                          <span className={`font-bold ${log.sync_status === "SYNCED" ? "text-emerald-500" : "text-amber-500 animate-pulse"}`}>
                            {log.sync_status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button className="text-gray-500 hover:text-gray-300 transition-colors shrink-0">
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Expandable Details Area */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-gray-800/80 text-[10px] font-mono text-gray-400 space-y-2">
                      {parsedDetails && (
                        <div>
                          <span className="text-gray-500 font-bold block">Incident Analysis Summary:</span>
                          <p className="text-gray-300 whitespace-pre-wrap leading-relaxed mt-0.5">
                            {parsedDetails.reason || parsedDetails.scenario || "Operational trigger event."}
                          </p>
                          {parsedDetails.action_taken && (
                            <p className="mt-1">
                              <span className="text-blue-400 font-bold">Auto-Response:</span> {parsedDetails.action_taken}
                            </p>
                          )}
                        </div>
                      )}
                      {log.telemetry && (
                        <div className="bg-[#0B1220] p-2 rounded border border-gray-800/50">
                          <span className="text-gray-500 font-bold block mb-1">Telemetry Snapshot at Alert Point:</span>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-gray-300">
                            <div>Engine Temp: {log.telemetry.engine_temp}°C</div>
                            <div>Pressure: {log.telemetry.hydraulic_pressure} bar</div>
                            <div>Vibration: {log.telemetry.vibration} mm/s</div>
                            <div>RPM: {log.telemetry.engine_rpm} RPM</div>
                            <div>Bucket Load: {log.telemetry.bucket_load} T</div>
                            <div>Battery: {log.telemetry.battery_voltage}V</div>
                            <div>GPS: {log.telemetry.gps_lat}, {log.telemetry.gps_lon}</div>
                            <div>Cloud Sync: {log.telemetry.internet_connected ? "ONLINE" : "OFFLINE"}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      
      {/* Fleet telemetry footer */}
      <div className="border-t border-gray-800 pt-3 mt-4 text-[10px] text-gray-500 flex justify-between items-center font-mono">
        <span>Fleet DB size: {logs.length} records</span>
        <span>Reconciliation Sync ID: TX-{(logs.length + 1024).toString(16).toUpperCase()}</span>
      </div>
    </div>
  );
};
