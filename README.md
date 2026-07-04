# SentinelEdge – AI-Powered Digital Immune System for a Smart Excavator

SentinelEdge is a real-time, edge-native Digital Immune System (DIS) developed for the **Tata Technologies Edge AI Challenge**. 

This system continuously monitors excavator telemetry, uses unsupervised Edge AI (Isolation Forest) alongside a Cyber-Physical Rule Engine to identify faults and cyberattacks, makes autonomous fail-safe control decisions without cloud dependency, and synchronizes incident logs with the fleet database upon restoring internet connectivity.

---

## 1. Pipeline Architecture Diagram

The system operates strictly at the edge using the following pipeline:

```mermaid
graph TD
    subgraph Smart Excavator
        A[Sensor Layer: Telemetry Array] -->|1Hz Live Stream| B[Edge telemetry collector]
    end

    subgraph SentinelEdge DIS Core
        B --> C[Edge AI Engine]
        C --> D[Mechanical Detection: Isolation Forest]
        C --> E[Cyber Threat Detection: Rule Engine]
        
        D -->|Anomaly Scores| F[Decision Engine State Machine]
        E -->|Threat Flag & Vector| F
        
        F -->|Autonomous Response| G[Excavator Actuator Controls]
        F -->|Forensic Log Packet| H[Local SQLite Logger]
    end

    subgraph Fleet Management Cloud
        H -->|Queued SQLite Buffer| I[Fleet Reconciler Service]
        I -->|Upload, Audit & Sync| J[(Fleet Cloud Database)]
    end

    classDef edge fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef cloud fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#f8fafc;
    class A,B,C,D,E,F,G,H,I edge;
    class J cloud;
```

---

## 2. Technical Specifications & Stack

*   **Frontend**: React (Vite), TypeScript, Tailwind CSS, Lucide Icons, Recharts, Framer Motion
*   **Backend**: FastAPI, Python, WebSockets, Uvicorn
*   **AI Models**: Scikit-Learn (Unsupervised Isolation Forest), NumPy, Pandas
*   **Data Tier**: SQLite3 (Local Edge DB)
*   **Communication**: REST API (State Injection & Reset) & WebSockets (1Hz Live telemetry & XAI reasoning)

---

## 3. Edge AI & Explainable AI (XAI) Workflow

### Mechanical Anomaly Detection
SentinelEdge generates 500 samples of normal operations at startup (Engine Temp, Hydraulic Pressure, Vibration) to establish a dynamic baseline. 
An **Isolation Forest** model fits this data.
New telemetry is scored in real-time. If the model prediction is `-1` (an anomalous outlier), it flags a Mechanical Fault.

### Cyber Threat Detection
A deterministic rules engine runs in parallel to identify physical inconsistencies:
1.  **Sensor Spoofing**: Checks for out-of-range limits (e.g. pressure > 500 bar).
2.  **GPS Teleportation**: Measures distance-time delta. If the coordinate changes translate to speed > 150 km/h (excavator max speed is 5 km/h), a GPS spoof attack is flagged.
3.  **Command Replay**: Detects duplicate command timestamps / IDs.

### Explainable AI (XAI) Engine
For every warning or shutdown, the system calculates the exact feature contribution using Z-scores:
$$\text{Z-Score} = \frac{\text{Value} - \mu}{\sigma}$$
If any sensor deviates by $+2.5\sigma$, the system explains **WHY** (e.g. `Abnormal engine temperature deviation: +3.2σ`).

---

## 4. REST API Documentation

### 1. GET `/api/status`
Returns the active simulator, internet status, and current decider state.
*   **Response**:
    ```json
    {
      "scenario": "NORMAL",
      "internet_connected": true,
      "decision_state": "NORMAL",
      "sync_state": "IDLE"
    }
    ```

### 2. POST `/api/inject`
Injects failures or cyberattacks into the excavator system.
*   **Payload**:
    ```json
    {
      "scenario": "BEARING_FAILURE" 
    }
    ```
    *Options*: `NORMAL`, `BEARING_FAILURE`, `HYDRAULIC_LEAK`, `SENSOR_SPOOFING`, `GPS_ATTACK`.

### 3. POST `/api/internet`
Toggles internet connectivity to test edge-local resilience and reconnection sync.
*   **Payload**:
    ```json
    {
      "connected": false
    }
    ```

### 4. POST `/api/reset`
Restores all detectors and simulator parameters to nominal status.

### 5. GET `/api/logs`
Returns the recent list of incident logs from the SQLite database.

---

## 5. Quick-Start Installation & Demo Guide

### Prerequisites
*   Node.js (v18+)
*   Python (3.10+)

### Step 1: Run backend server
1. Open a terminal and navigate to the project directory:
   ```bash
   cd backend
   ```
2. Activate virtual environment:
   ```bash
   .venv\Scripts\activate
   ```
3. Run the API:
   ```bash
   python api.py
   ```
   *(Running on `http://localhost:8000`)*

### Step 2: Run frontend client
1. Open a new terminal and navigate to:
   ```bash
   cd frontend
   ```
2. Run Vite dev server:
   ```bash
   npm run dev
   ```
   *(Running on `http://localhost:5173`)*

---

## 6. Demonstration Scenarios

1.  **Scenario 1: Normal Operation**: Machinery is running green, telemetry charts fluctuate slightly.
2.  **Scenario 2: Bearing Failure (Fault)**: Click **Inject Bearing Wear**. Temperature and vibration rise. The Isolation Forest model flags an anomaly, transitioning the machine into **SAFE MODE** (Engine throttled to 1000 RPM). XAI lists exact deviation margins.
3.  **Scenario 3: Sensor Spoofing (Cyber)**: Click **Sensor Spoofing Attack**. Pressure jumps to 9999 bar. The Cyber Rule Engine instantly detects the impossible physics and triggers an immediate **LOCKOUT** shutdown.
4.  **Scenario 4: Internet Failure**: Click **Simulate Outage**. The cloud state turns red. Inject subsequent faults. Notice that the machine continues running AI models and writing logs to SQLite locally.
5.  **Scenario 5: Reconnection Sync**: Click **Restore Connection**. Watch the sync banner transition through phases: `Uploading...` ➔ `Fleet Updated` ➔ `Audit Complete` ➔ `Cloud Synced`, writing the backup events to the main fleet database.
