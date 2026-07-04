import logging

logger = logging.getLogger("DecisionEngine")

class DecisionEngine:
    def __init__(self):
        self.current_state = "NORMAL" # NORMAL, WARNING, SAFE_MODE, LOCKOUT
        self.last_reason = "System initialized and running normally."
        
    def evaluate(self, anomaly_result: dict, cyber_result: dict) -> tuple[str, str]:
        """
        Evaluates the current state of the machine based on AI results.
        Returns:
            Tuple of (new_state, recommended_action)
        """
        previous_state = self.current_state
        
        # 1. CYBER ATTACKS: Hard lockout rule
        if cyber_result.get("threat_detected", False):
            self.current_state = "LOCKOUT"
            threat_type = cyber_result.get("threat_type", "UNKNOWN_ATTACK")
            reasons = ", ".join(cyber_result.get("reasons", []))
            self.last_reason = f"Security Interdiction: Cyber Attack ({threat_type}) detected. Reasons: {reasons}"
            recommended_action = "IMMEDIATE LOCKOUT: Shutting down engine and hydraulic pump. Closing system valves. Requiring physical security reset."
            
        # 2. MECHANICAL FAULTS: Safe mode rule
        elif anomaly_result.get("anomaly", False):
            # If we are already in LOCKOUT, cyber security takes priority. Do not downgrade to SAFE_MODE.
            if self.current_state != "LOCKOUT":
                self.current_state = "SAFE_MODE"
                reasons = ", ".join(anomaly_result.get("reasons", []))
                self.last_reason = f"Mechanical Safety Warning: Component degradation detected. Reasons: {reasons}"
                recommended_action = "ENGAGE SAFE MODE: Throttling Engine RPM to 1000. Capping hydraulic pressure to 120 bar. Fleet maintenance alert dispatched."
                
        # 3. WARNING: Moderate deviations that are not full faults
        elif self.current_state == "NORMAL" and anomaly_result.get("anomaly_score", 0.0) < 0.05 and anomaly_result.get("anomaly_score", 0.0) > 0.0:
            self.current_state = "WARNING"
            self.last_reason = "Slight deviation in mechanical baseline. Monitoring trends."
            recommended_action = "MONITOR: Increase telemetry collection frequency. Log warnings to edge buffer."
            
        # 4. NORMAL: Standard operations
        elif self.current_state in ["NORMAL", "WARNING"] and not anomaly_result.get("anomaly", False) and not cyber_result.get("threat_detected", False):
            self.current_state = "NORMAL"
            self.last_reason = "All systems operational within baseline parameters."
            recommended_action = "CONTINUE OPERATION: Nominal automated tasks enabled. Cloud synchronizations active."
            
        else:
            # Maintain state if lockouts/safe modes are active and no reset has been commanded
            if self.current_state == "LOCKOUT":
                recommended_action = "SYSTEM LOCKED: Awaiting secure manual override or cryptographic token reset."
            elif self.current_state == "SAFE_MODE":
                recommended_action = "SAFE MODE ACTIVE: Speed throttled. Check engine vibration and hydraulic seal integrity."
            else:
                recommended_action = "No state change."
                
        if self.current_state != previous_state:
            logger.info(f"State transition: {previous_state} -> {self.current_state}. Reason: {self.last_reason}")
            
        return self.current_state, recommended_action

    def reset(self):
        self.current_state = "NORMAL"
        self.last_reason = "System reset triggered by operator."
        return self.current_state, "System reset successful."
