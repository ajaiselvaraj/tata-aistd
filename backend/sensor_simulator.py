import random
import math
import time
from datetime import datetime

class SensorSimulator:
    def __init__(self):
        # Default State
        self.scenario = "NORMAL" # NORMAL, BEARING_FAILURE, HYDRAULIC_LEAK, SENSOR_SPOOFING, GPS_ATTACK
        self.internet_connected = True
        self.decision_state = "NORMAL" # NORMAL, WARNING, SAFE_MODE, LOCKOUT
        
        # Base sensor values
        self.engine_temp = 78.0
        self.hydraulic_pressure = 200.0
        self.vibration = 1.8
        self.bucket_load = 0.0
        self.engine_rpm = 1650.0
        self.fuel_level = 75.0
        self.gps_lat = 19.0760
        self.gps_lon = 72.8777
        self.battery_voltage = 24.5
        
        # Internal counters
        self.tick_count = 0
        self.gps_spoofed = False
        
        # Sequence number to track duplicate commands (for replay attack testing)
        self.last_command_seq = 0
        
    def set_scenario(self, scenario: str):
        self.scenario = scenario
        if scenario == "NORMAL":
            self.gps_spoofed = False
            
    def set_internet(self, connected: bool):
        self.internet_connected = connected
        
    def set_decision_state(self, state: str):
        self.decision_state = state
        
    def reset(self):
        self.scenario = "NORMAL"
        self.decision_state = "NORMAL"
        self.engine_temp = 78.0
        self.hydraulic_pressure = 200.0
        self.vibration = 1.8
        self.bucket_load = 0.0
        self.engine_rpm = 1650.0
        self.fuel_level = 75.0
        self.gps_lat = 19.0760
        self.gps_lon = 72.8777
        self.battery_voltage = 24.5
        self.tick_count = 0
        self.gps_spoofed = False
        
    def tick(self):
        self.tick_count += 1
        
        # 1. Bucket Load Cycle (simulating operation: digging, lifting, dumping, empty)
        # 20 second cycle
        cycle_phase = (self.tick_count % 20) / 20.0
        if cycle_phase < 0.3: # Digging
            self.bucket_load = 1.5 + random.uniform(0.0, 1.0)
        elif cycle_phase < 0.6: # Lifting / Swing
            self.bucket_load = 4.0 + random.uniform(-0.5, 0.5)
        elif cycle_phase < 0.8: # Dumping
            self.bucket_load = max(0.0, 4.0 - (cycle_phase - 0.6) * 20.0)
        else: # Empty return
            self.bucket_load = 0.0
            
        # 2. Fuel consumption
        self.fuel_level = max(0.0, self.fuel_level - 0.002)
        
        # 3. Battery voltage fluctuation
        self.battery_voltage = 24.5 + random.uniform(-0.1, 0.1)
        
        # 4. GPS Position - normal tiny movement around job site
        if not self.gps_spoofed:
            # Random drift within ~3 meters
            self.gps_lat += random.uniform(-0.00002, 0.00002)
            self.gps_lon += random.uniform(-0.00002, 0.00002)
            
        # Adjust behavior based on current active controls (SAFE_MODE, LOCKOUT)
        target_rpm = 1650.0
        if self.decision_state == "SAFE_MODE":
            target_rpm = 1000.0
        elif self.decision_state == "LOCKOUT":
            target_rpm = 0.0
            
        # Engine RPM responds with inertia
        self.engine_rpm = self.engine_rpm + (target_rpm - self.engine_rpm) * 0.4 + random.uniform(-10, 10)
        if self.engine_rpm < 10:
            self.engine_rpm = 0.0
            
        # 5. Handle Scenarios (Fault / Cyber Injection)
        if self.scenario == "NORMAL":
            # Normal drifts
            self.engine_temp += (78.0 - self.engine_temp) * 0.1 + random.uniform(-0.4, 0.4)
            self.vibration += (1.8 - self.vibration) * 0.1 + random.uniform(-0.1, 0.1)
            
            if self.decision_state == "LOCKOUT":
                self.hydraulic_pressure += (0.0 - self.hydraulic_pressure) * 0.3
            else:
                # Hydraulic pressure correlates with bucket load and RPM
                load_factor = (self.bucket_load / 5.0) * 40.0
                rpm_factor = (self.engine_rpm / 1650.0) * 180.0
                target_pressure = max(50.0, rpm_factor + load_factor + random.uniform(-5.0, 5.0))
                self.hydraulic_pressure += (target_pressure - self.hydraulic_pressure) * 0.2
                
        elif self.scenario == "BEARING_FAILURE":
            # Mechanical fault: Temperature and vibration climb steadily
            self.engine_temp += random.uniform(0.8, 1.5)
            self.vibration += random.uniform(0.3, 0.6)
            
            # Cap extreme values to simulate physical limits
            if self.engine_temp > 120.0:
                self.engine_temp = 120.0 + random.uniform(-0.5, 0.5)
            if self.vibration > 9.5:
                self.vibration = 9.5 + random.uniform(-0.2, 0.2)
                
            # Hydraulic pressure remains normal
            load_factor = (self.bucket_load / 5.0) * 40.0
            rpm_factor = (self.engine_rpm / 1650.0) * 180.0
            target_pressure = max(50.0, rpm_factor + load_factor + random.uniform(-5.0, 5.0))
            self.hydraulic_pressure += (target_pressure - self.hydraulic_pressure) * 0.2
            
        elif self.scenario == "HYDRAULIC_LEAK":
            # Mechanical fault: Pressure drops gradually, while RPM is stable
            # Temp might rise slightly due to friction, vibration normal or slightly lower
            self.engine_temp += (82.0 - self.engine_temp) * 0.1 + random.uniform(-0.2, 0.2)
            self.vibration += (1.9 - self.vibration) * 0.1 + random.uniform(-0.1, 0.1)
            
            self.hydraulic_pressure = max(40.0, self.hydraulic_pressure - random.uniform(6.0, 10.0))
            
        elif self.scenario == "SENSOR_SPOOFING":
            # Cyber attack: Pressure instantly teleports to an impossible value
            self.hydraulic_pressure = 9999.0
            # Other values remain completely normal (no physical correlation!)
            self.engine_temp += (78.0 - self.engine_temp) * 0.1 + random.uniform(-0.3, 0.3)
            self.vibration += (1.8 - self.vibration) * 0.1 + random.uniform(-0.1, 0.1)
            
        elif self.scenario == "GPS_ATTACK":
            # Cyber attack: GPS spoofed coordinates jump 150km away instantly
            if not self.gps_spoofed:
                self.gps_lat = 20.5760 # 1.5 deg North jump
                self.gps_lon = 72.8777
                self.gps_spoofed = True
            else:
                # Jitter while in spoofed position
                self.gps_lat += random.uniform(-0.0001, 0.0001)
                self.gps_lon += random.uniform(-0.0001, 0.0001)
                
            # Other sensors remain normal
            self.engine_temp += (78.0 - self.engine_temp) * 0.1 + random.uniform(-0.3, 0.3)
            self.vibration += (1.8 - self.vibration) * 0.1 + random.uniform(-0.1, 0.1)
            
            load_factor = (self.bucket_load / 5.0) * 40.0
            rpm_factor = (self.engine_rpm / 1650.0) * 180.0
            target_pressure = max(50.0, rpm_factor + load_factor + random.uniform(-5.0, 5.0))
            self.hydraulic_pressure += (target_pressure - self.hydraulic_pressure) * 0.2

        return self.get_telemetry()
        
    def get_telemetry(self):
        return {
            "timestamp": datetime.now().isoformat(),
            "scenario": self.scenario,
            "engine_temp": round(self.engine_temp, 2),
            "hydraulic_pressure": round(self.hydraulic_pressure, 2),
            "vibration": round(self.vibration, 2),
            "bucket_load": round(self.bucket_load, 2),
            "engine_rpm": round(self.engine_rpm, 2),
            "fuel_level": round(self.fuel_level, 2),
            "gps_lat": round(self.gps_lat, 6),
            "gps_lon": round(self.gps_lon, 6),
            "battery_voltage": round(self.battery_voltage, 2),
            "internet_connected": self.internet_connected,
            "decision_state": self.decision_state
        }
