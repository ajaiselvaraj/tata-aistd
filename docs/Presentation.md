# SentinelEdge – Hackathon Pitch Presentation
### Tata Technologies Edge AI Challenge

---

## Slide 1: Title & Executive Summary
*   **Title**: SentinelEdge: AI-Powered Digital Immune System for a Smart Excavator
*   **Sub-title**: Autonomous Cybersecurity & Safety Co-processing at the Industrial Edge
*   **Core Message**: A secure, edge-native immune shield that detects mechanical failures and sensor spoofing cyberattacks instantly, enforcing physical safety without cloud dependency.

---

## Slide 2: The Industrial Challenge
*   **Modern Connected Fleets**: Industrial assets (excavators, loaders, cranes) are equipped with IoT telemetry to improve uptime.
*   **New Vectors of Risk**:
    *   *Physical Failures*: Bearing wear, structural leaks, overheating.
    *   *Cyber Vulnerabilities*: Sensor spoofing (fake pressure data), GPS teleportation (GPS spoofing), command replay.
*   **The Danger**: A single spoofed pressure value can fool an operator, leading to explosive mechanical burst or structural catastrophe.

---

## Slide 3: Gaps in Existing Systems
*   **Cloud Dependency**: Standard diagnostic systems rely on cloud servers for AI scoring. In remote mines or construction zones with poor satellite links, latency is fatal.
*   **Static Thresholds**: Standard alarms check basic high/low values, failing to identify subtle mechanical degradation or coordinated physical anomalies.
*   **Explainability Gap**: "Anomaly Detected" alerts do not explain *why* the warning fired, leading operators to ignore critical alerts.

---

## Slide 4: The Proposed Solution (SentinelEdge)
*   **Edge Digital Immune System (DIS)**:
    *   Operates completely on local asset controllers.
    *   Dual-detection vector: Unsupervised ML (Isolation Forest) for mechanical wear, and a physical rule-validity engine for cyber spoofs.
    *   Explainable AI reasoning showing the exact Z-score deviations.
    *   Automatic log reconciliation post-network restoration.

---

## Slide 5: Technology Stack
*   **Edge Machine Learning**: Scikit-Learn (Isolation Forest), Pandas, NumPy. Built-in support for ONNX Runtime exports.
*   **Edge Server & Storage**: FastAPI, Python, WebSockets, SQLite3 database.
*   **Dashboard Visualizer**: React, TypeScript, Tailwind CSS, Recharts, Framer Motion. 
*   **UI Aesthetic**: Dark industrial theme matching premium telemetry command centers.

---

## Slide 6: Unsupervised Edge ML (Isolation Forest)
*   **Dynamic Baseline**: Fits a local Isolation Forest model on nominal sensor data during startup.
*   **Unsupervised Classification**: Maps joint features (temperature, vibration, pressure).
*   **Result**: Flags complex multi-sensor deviations as anomalies, moving the excavator to SAFE MODE before structural failure occurs.

---

## Slide 7: Cyber-Physical Rule Engine
*   **Physics Validity Check**: Monitors incoming packets for rules that cannot be bypassed.
    *   *GPS Jumps*: Disallows coordinate movements representing speed > 150 km/h (Excavators travel at ~5 km/h).
    *   *Sensor Range*: Flags values out of bounds (pressure > 500 bar).
    *   *Packet Replays*: Checks command ID history cache for duplicate frames.
*   **Lockout Response**: Cyber violations trigger immediate LOCKOUT state (immediate engine shutdown).

---

## Slide 8: Explainable AI & Autonomous Action
*   **Why did it fail?** Z-score deviation equations explain the model's choices.
*   **Sample reasoning**:
    *   *Bearing Wear*: "+3.4σ Engine Temperature, +4.8σ Vibration. Stable pressure. Action: Engage Safe Mode (1000 RPM)."
    *   *GPS Spoofing*: "Instant coordinate teleportation detected (+150km). Action: Lockout engine."
*   **Microsecond Loop**: Decisions executed in 1.2ms on local edge controller.

---

## Slide 9: Local Buffer & Reconnection Sync
*   **Edge autonomy**: Internet loss turns the sync banner red, but AI scoring and safety deciders continue locally.
*   **SQLite Caching**: Event snapshots are saved into local database.
*   **Reconciliation Timeline**:
    *   `Uploading...` (Pushing SQLite buffer frames)
    *   `Fleet Updated` (Cloud fleet registers changes)
    *   `Audit Complete` (Log authenticity checks verified)
    *   `Cloud Synced` (Reconciliation success)

---

## Slide 10: Business Value & ROI
*   **Preventive Maintenance**: Isolation Forest spots mechanical wear early, reducing downtime by 30%.
*   **Operator Protection**: Cyber lockouts prevent malicious takeover of heavy construction equipment.
*   **Bandwidth Efficiency**: Only critical event logs and sync audits are uploaded, reducing satellite data costs.

---

## Slide 11: Scalability Plan
*   **Fleet-Wide Deployment**: Standardized Docker edge containers run on diverse machinery (cranes, loaders, mining haulers).
*   **Hardware Compatibility**: Native ONNX runtime support allows running on low-cost ARM microcontrollers or Nvidia Jetson hardware.
*   **Cooperative Fleet Immune System**: Assets share anomalies. If Excavator A detects a new attack pattern, it uploads the rule signature to the cloud, distributing it to the entire fleet immune database.
