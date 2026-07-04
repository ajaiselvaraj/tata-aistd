import asyncio
import logging
from datetime import datetime
from backend.db import insert_log, get_unsynced_logs, mark_logs_synced

logger = logging.getLogger("LoggerManager")

class LoggerManager:
    def __init__(self, simulator):
        self.simulator = simulator
        # Sync state tracker: 'IDLE', 'UPLOADING', 'FLEET_UPDATED', 'AUDIT_COMPLETE', 'CLOUD_SYNCED'
        self.sync_state = "IDLE"
        self.is_syncing = False
        
    def log_event(self, event_type: str, message: str, details: dict = None) -> int:
        """
        Record incident log locally into SQLite.
        Includes a snapshot of current telemetry.
        """
        telemetry = self.simulator.get_telemetry()
        state = self.simulator.decision_state
        
        log_id = insert_log(
            event_type=event_type,
            message=message,
            state=state,
            details=details,
            telemetry=telemetry
        )
        logger.info(f"Recorded event to local DB: {message} ({event_type})")
        return log_id

    async def trigger_reconciliation(self, on_state_change_cb=None):
        """
        Reconcile local logs with mock fleet cloud once internet is restored.
        Uses the multi-stage sync timeline: Uploading -> Fleet Updated -> Audit Complete -> Cloud Synced.
        """
        if self.is_syncing:
            return
            
        unsynced = get_unsynced_logs()
        if not unsynced:
            logger.info("Reconciliation requested, but no unsynced logs in local database.")
            return

        self.is_syncing = True
        logger.info(f"Reconciling {len(unsynced)} local logs with fleet management...")
        
        # Helper to invoke callback if provided
        async def set_state(state):
            self.sync_state = state
            if on_state_change_cb:
                await on_state_change_cb(state)
            await asyncio.sleep(1.0) # 1 second delay per stage for demonstration visual effect
            
        try:
            # Stage 1: Uploading
            await set_state("Uploading...")
            
            # Stage 2: Fleet Updated
            await set_state("Fleet Updated")
            
            # Stage 3: Audit Complete
            await set_state("Audit Complete")
            
            # Stage 4: Cloud Synced & update local database
            log_ids = [log["id"] for log in unsynced]
            mark_logs_synced(log_ids)
            
            await set_state("Cloud Synced")
            
            # Reset back to IDLE after a short delay
            await asyncio.sleep(2.0)
            self.sync_state = "IDLE"
            if on_state_change_cb:
                await on_state_change_cb("IDLE")
                
        except Exception as e:
            logger.error(f"Reconciliation error: {str(e)}")
            self.sync_state = "IDLE"
            if on_state_change_cb:
                await on_state_change_cb("IDLE")
        finally:
            self.is_syncing = False
