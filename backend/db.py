import sqlite3
import os
import json
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "sentinel_edge.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create logs table with correct AUTOINCREMENT syntax
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS incident_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            event_type TEXT NOT NULL, -- 'INFO', 'WARNING', 'FAULT', 'CYBER_ATTACK', 'SYNC'
            message TEXT NOT NULL,
            state TEXT NOT NULL, -- 'NORMAL', 'WARNING', 'SAFE_MODE', 'LOCKOUT'
            details TEXT, -- JSON string containing specific metadata
            sync_status TEXT DEFAULT 'UNSYNCED' -- 'UNSYNCED', 'SYNCING', 'SYNCED'
        )
    """)
    
    # Create telemetry snapshots table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS telemetry_snapshots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            log_id INTEGER,
            timestamp TEXT NOT NULL,
            telemetry TEXT NOT NULL, -- JSON string of all sensor values
            FOREIGN KEY (log_id) REFERENCES incident_logs (id)
        )
    """)
    
    conn.commit()
    conn.close()

def get_connection():
    return sqlite3.connect(DB_PATH)

def insert_log(event_type: str, message: str, state: str, details: dict = None, telemetry: dict = None):
    conn = get_connection()
    cursor = conn.cursor()
    timestamp = datetime.now().isoformat()
    details_str = json.dumps(details) if details else "{}"
    
    cursor.execute(
        "INSERT INTO incident_logs (timestamp, event_type, message, state, details, sync_status) VALUES (?, ?, ?, ?, ?, 'UNSYNCED')",
        (timestamp, event_type, message, state, details_str)
    )
    log_id = cursor.lastrowid
    
    if telemetry:
        telemetry_str = json.dumps(telemetry)
        cursor.execute(
            "INSERT INTO telemetry_snapshots (log_id, timestamp, telemetry) VALUES (?, ?, ?)",
            (log_id, timestamp, telemetry_str)
        )
        
    conn.commit()
    conn.close()
    return log_id

def get_unsynced_logs():
    conn = get_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM incident_logs WHERE sync_status = 'UNSYNCED' ORDER BY timestamp ASC")
    logs = [dict(row) for row in cursor.fetchall()]
    
    # Load snapshots for these logs
    for log in logs:
        cursor.execute("SELECT telemetry FROM telemetry_snapshots WHERE log_id = ?", (log['id'],))
        snapshot = cursor.fetchone()
        if snapshot:
            log['telemetry'] = json.loads(snapshot['telemetry'])
        else:
            log['telemetry'] = None
            
    conn.close()
    return logs

def mark_logs_synced(log_ids):
    if not log_ids:
        return
    conn = get_connection()
    cursor = conn.cursor()
    placeholders = ",".join("?" for _ in log_ids)
    cursor.execute(f"UPDATE incident_logs SET sync_status = 'SYNCED' WHERE id IN ({placeholders})", tuple(log_ids))
    conn.commit()
    conn.close()

def get_all_logs(limit=100):
    conn = get_connection()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM incident_logs ORDER BY id DESC LIMIT ?", (limit,))
    logs = [dict(row) for row in cursor.fetchall()]
    
    for log in logs:
        cursor.execute("SELECT telemetry FROM telemetry_snapshots WHERE log_id = ?", (log['id'],))
        snapshot = cursor.fetchone()
        if snapshot:
            log['telemetry'] = json.loads(snapshot['telemetry'])
        else:
            log['telemetry'] = None
            
    conn.close()
    return logs
