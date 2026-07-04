import asyncio
import json
import logging
from typing import Set
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

try:
    from backend.db import init_db, get_all_logs
    from backend.sensor_simulator import SensorSimulator
    from backend.anomaly_detector import AnomalyDetector
    from backend.cyber_detector import CyberDetector
    from backend.decision_engine import DecisionEngine
    from backend.logger import LoggerManager
except ImportError:
    from db import init_db, get_all_logs
    from sensor_simulator import SensorSimulator
    from anomaly_detector import AnomalyDetector
    from cyber_detector import CyberDetector
    from decision_engine import DecisionEngine
    from logger import LoggerManager

# Logging Setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("api")

app = FastAPI(title="SentinelEdge - Edge AI API", version="1.0.0")

# Enable CORS for frontend Vite development server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Core Instances
simulator = SensorSimulator()
anomaly_detector = AnomalyDetector()
cyber_detector = CyberDetector()
decision_engine = DecisionEngine()
logger_manager = LoggerManager(simulator)

# Active WebSocket connections
active_connections: Set[WebSocket] = set()

# Cache previous states to log transitions
last_logged_state = "NORMAL"
last_logged_scenario = "NORMAL"

class ScenarioPayload(BaseModel):
    scenario: str # NORMAL, BEARING_FAILURE, HYDRAULIC_LEAK, SENSOR_SPOOFING, GPS_ATTACK

class InternetPayload(BaseModel):
    connected: bool

@app.on_event("startup")
async def startup_event():
    init_db()
    logger.info("Database initialized successfully.")
    # Log startup event
    logger_manager.log_event("INFO", "SentinelEdge Digital Immune System initialized and monitoring smart excavator.", {"status": "started"})
    # Start the background simulator tick task
    asyncio.create_task(sensor_tick_loop())

async def broadcast_message(message: dict):
    if not active_connections:
        return
    message_str = json.dumps(message)
    disconnected = []
    for ws in active_connections:
        try:
            await ws.send_text(message_str)
        except Exception:
            disconnected.append(ws)
    for ws in disconnected:
        active_connections.remove(ws)

async def handle_sync_state_change(sync_state: str):
    """Callback for logger manager to broadcast sync state updates to frontend"""
    logger.info(f"Sync state transition: {sync_state}")
    # Log synchronization phases in SQLite
    if sync_state in ["Fleet Updated", "Cloud Synced"]:
        # Log this internally
        logger_manager.log_event("SYNC", f"Fleet sync state update: {sync_state}", {"sync_state": sync_state})
        
    await broadcast_message({
        "type": "SYNC_UPDATE",
        "sync_state": sync_state
    })

async def sensor_tick_loop():
    """Background loop that ticks every second, runs Edge AI models, evaluates safety, and broadcasts telemetry."""
    global last_logged_state, last_logged_scenario
    
    while True:
        try:
            # 1. Update sensors
            telemetry = simulator.tick()
            
            # 2. Run Edge ML Inference (Isolation Forest)
            anomaly_result = anomaly_detector.predict(telemetry)
            
            # 3. Run Edge Cyber Detection
            cyber_result = cyber_detector.analyze(telemetry)
            
            # 4. Run Edge Safety Decision Engine
            new_state, recommended_action = decision_engine.evaluate(anomaly_result, cyber_result)
            simulator.set_decision_state(new_state)
            telemetry["decision_state"] = new_state
            
            # 5. Log incidents/transitions in SQLite if state changed or a scenario occurred
            if new_state != last_logged_state:
                event_type = "INFO"
                if new_state == "SAFE_MODE":
                    event_type = "FAULT"
                elif new_state == "LOCKOUT":
                    event_type = "CYBER_ATTACK"
                    
                msg = f"State transition: {last_logged_state} -> {new_state}. {decision_engine.last_reason}"
                logger_manager.log_event(
                    event_type=event_type,
                    message=msg,
                    details={
                        "previous_state": last_logged_state,
                        "new_state": new_state,
                        "reason": decision_engine.last_reason,
                        "anomaly_result": anomaly_result,
                        "cyber_result": cyber_result,
                        "action_taken": recommended_action
                    }
                )
                last_logged_state = new_state
                
            if simulator.scenario != last_logged_scenario:
                # Log scenario injection
                if simulator.scenario != "NORMAL":
                    logger_manager.log_event(
                        event_type="INFO",
                        message=f"Simulation Injection Alert: {simulator.scenario} triggered by operator.",
                        details={"scenario": simulator.scenario}
                    )
                else:
                    logger_manager.log_event(
                        event_type="INFO",
                        message="Simulation Reset: Excavator restored to Normal state.",
                        details={"scenario": "NORMAL"}
                    )
                last_logged_scenario = simulator.scenario

            # 6. Broadcast telemetry and AI decisions
            payload = {
                "type": "TELEMETRY",
                "telemetry": telemetry,
                "ai_decision": {
                    "state": new_state,
                    "recommended_action": recommended_action,
                    "reason": decision_engine.last_reason,
                    "anomaly_detection": anomaly_result,
                    "cyber_detection": cyber_result
                },
                "sync_state": logger_manager.sync_state
            }
            await broadcast_message(payload)
            
        except Exception as e:
            logger.error(f"Error in sensor tick loop: {str(e)}")
            
        await asyncio.sleep(1.0)

# WebSocket connection endpoint
@app.websocket("/ws/telemetry")
async def websocket_telemetry(websocket: WebSocket):
    await websocket.accept()
    active_connections.add(websocket)
    logger.info(f"New client connected. Total clients: {len(active_connections)}")
    try:
        # Send initial status
        logs = get_all_logs(20)
        await websocket.send_text(json.dumps({
            "type": "INITIAL_STATE",
            "logs": logs,
            "sync_state": logger_manager.sync_state,
            "onnx_support": anomaly_detector.export_onnx()
        }))
        
        while True:
            # Keep connection alive, listen for any client messages if needed
            data = await websocket.receive_text()
            logger.info(f"Received websocket frame: {data}")
            
    except WebSocketDisconnect:
        active_connections.remove(websocket)
        logger.info(f"Client disconnected. Total clients: {len(active_connections)}")
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        if websocket in active_connections:
            active_connections.remove(websocket)

# REST Endpoints
@app.get("/api/status")
def get_status():
    return {
        "scenario": simulator.scenario,
        "internet_connected": simulator.internet_connected,
        "decision_state": simulator.decision_state,
        "sync_state": logger_manager.sync_state,
        "onnx_export": anomaly_detector.export_onnx()
    }

@app.post("/api/inject")
def inject_scenario(payload: ScenarioPayload):
    sc = payload.scenario.upper()
    valid = ["NORMAL", "BEARING_FAILURE", "HYDRAULIC_LEAK", "SENSOR_SPOOFING", "GPS_ATTACK"]
    if sc not in valid:
        raise HTTPException(status_code=400, detail=f"Invalid scenario. Must be one of {valid}")
        
    simulator.set_scenario(sc)
    
    # If resetting to Normal, clear detectors and state machine too
    if sc == "NORMAL":
        simulator.reset()
        cyber_detector.reset()
        decision_engine.reset()
        
    logger.info(f"Injected scenario: {sc}")
    return {"status": "success", "scenario": sc}

@app.post("/api/internet")
def set_internet_connectivity(payload: InternetPayload):
    was_connected = simulator.internet_connected
    simulator.set_internet(payload.connected)
    
    # Trigger reconciliation if reconnecting
    if payload.connected and not was_connected:
        logger.info("Internet connection restored. Triggering database sync...")
        # Run asynchronously in background
        asyncio.create_task(logger_manager.trigger_reconciliation(handle_sync_state_change))
        
    logger.info(f"Internet connected state set to: {payload.connected}")
    return {"status": "success", "internet_connected": payload.connected}

@app.post("/api/reset")
def reset_machine():
    simulator.reset()
    cyber_detector.reset()
    decision_engine.reset()
    
    global last_logged_state, last_logged_scenario
    last_logged_state = "NORMAL"
    last_logged_scenario = "NORMAL"
    
    logger_manager.log_event("INFO", "Operator issued manual system reset. Sensors and state engine recalibrated.")
    return {"status": "success", "message": "Machine reset complete"}

@app.get("/api/logs")
def get_logs():
    return get_all_logs(50)

@app.get("/api/onnx")
def get_onnx():
    return {
        "framework": "ONNX Runtime",
        "compatibility": True,
        "model_type": "Isolation Forest",
        "inputs": ["engine_temp", "vibration", "hydraulic_pressure"],
        "export_details": anomaly_detector.export_onnx()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)
