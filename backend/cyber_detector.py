import math
import logging

logger = logging.getLogger("CyberDetector")

class CyberDetector:
    def __init__(self):
        # Keep track of history to detect sudden jumps (teleportation) and duplicate events
        self.prev_gps = None
        self.seen_command_ids = set() # For packet replay attack detection
        self.command_history = []
        
    def analyze(self, telemetry: dict, command_packet: dict = None) -> dict:
        threat_detected = False
        threat_type = "NONE" # NONE, SENSOR_SPOOFING, GPS_SPOOFING, REPLAY_ATTACK, INVALID_PACKET
        confidence = 0.0
        reasons = []
        triggered_sensors = []
        
        # 1. Check for Impossible Sensor Values (Spoofing)
        # Standard excavator hydraulic systems operate between 0 and 350 bar.
        # A reading of 9999.0 bar or > 500 bar is physically impossible.
        pressure = telemetry.get("hydraulic_pressure", 0.0)
        if pressure > 500.0:
            threat_detected = True
            threat_type = "SENSOR_SPOOFING"
            reasons.append(f"Physically impossible Hydraulic Pressure: {pressure} bar (nominal limit: 350 bar)")
            triggered_sensors.append("Hydraulic Pressure")
            confidence = 99.0
            
        # 2. Check for GPS Spoofing (Teleportation/GPS Jumps)
        lat = telemetry.get("gps_lat", 0.0)
        lon = telemetry.get("gps_lon", 0.0)
        
        if self.prev_gps:
            prev_lat, prev_lon = self.prev_gps
            # Calculate simple Euclidean distance in degrees
            # (1 degree is ~111 km. An excavator moves at 5 km/h max, which is ~0.000012 degrees/sec)
            gps_distance = math.sqrt((lat - prev_lat)**2 + (lon - prev_lon)**2)
            
            # If distance is > 0.01 degrees (roughly 1.1 km in 1 second), it's a cyber-spoof GPS jump
            if gps_distance > 0.01:
                threat_detected = True
                # If we already have sensor spoofing, keep both or prioritize
                if threat_type == "NONE":
                    threat_type = "GPS_SPOOFING"
                else:
                    threat_type = "MULTI_VECTOR_ATTACK"
                reasons.append(f"GPS Teleportation detected: position jumped {gps_distance:.4f}° (~{gps_distance * 111:.1f} km) in 1 second")
                triggered_sensors.append("GPS Position")
                confidence = max(confidence, 98.0)
                
        # Store current GPS for next tick
        self.prev_gps = (lat, lon)
        
        # 3. Check for Packet Replay / Command Injection
        if command_packet:
            cmd_id = command_packet.get("command_id")
            timestamp = command_packet.get("timestamp")
            cmd_type = command_packet.get("type")
            
            # Replay checking
            if cmd_id in self.seen_command_ids:
                threat_detected = True
                threat_type = "REPLAY_ATTACK"
                reasons.append(f"Packet Replay Attack: Duplicate command ID '{cmd_id}' received.")
                triggered_sensors.append("Network Commands")
                confidence = max(confidence, 95.0)
            else:
                self.seen_command_ids.add(cmd_id)
                # Keep cache bounded
                if len(self.seen_command_ids) > 1000:
                    self.seen_command_ids.pop()
                    
            # Out of bounds network packet checks
            if not cmd_type or cmd_type not in ["START", "STOP", "THROTTLE", "INJECT_FAULT", "RESET"]:
                threat_detected = True
                threat_type = "INVALID_PACKET"
                reasons.append(f"Invalid Command Frame Injection: unknown command type '{cmd_type}'")
                triggered_sensors.append("Network Protocol")
                confidence = max(confidence, 90.0)
                
        # If no threat is found
        if not threat_detected:
            reasons.append("No unauthorized network frames or telemetry spoofing detected.")
            confidence = 99.0
            
        return {
            "threat_detected": threat_detected,
            "threat_type": threat_type,
            "confidence": confidence,
            "reasons": reasons,
            "triggered_sensors": triggered_sensors
        }
        
    def reset(self):
        self.prev_gps = None
        self.seen_command_ids.clear()
        self.command_history.clear()
