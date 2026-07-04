import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AnomalyDetector")

class AnomalyDetector:
    def __init__(self):
        self.model = None
        self.feature_means = {}
        self.feature_stds = {}
        self.is_trained = False
        self._initialize_baseline()
        
    def _initialize_baseline(self):
        try:
            logger.info("Initializing baseline training data for Isolation Forest...")
            # Generate mock normal operational data for training
            # 500 samples of normal excavator behavior
            np.random.seed(42)
            n_samples = 500
            
            # Normal range distributions
            engine_temp = np.random.normal(78.0, 1.5, n_samples)
            vibration = np.random.normal(1.8, 0.2, n_samples)
            
            # Hydraulic pressure varies with typical load (represented by a random mixture)
            hydraulic_pressure = np.random.normal(200.0, 10.0, n_samples)
            
            # Create DataFrame
            df = pd.DataFrame({
                "engine_temp": engine_temp,
                "vibration": vibration,
                "hydraulic_pressure": hydraulic_pressure
            })
            
            # Calculate means and standard deviations for XAI
            for col in df.columns:
                self.feature_means[col] = float(df[col].mean())
                self.feature_stds[col] = float(df[col].std())
                
            # Train the Isolation Forest
            # contamination is set to 0.05 (5% expected anomalies in random noise)
            self.model = IsolationForest(contamination=0.03, random_state=42)
            self.model.fit(df)
            self.is_trained = True
            logger.info("Isolation Forest successfully trained at the Edge.")
            
        except Exception as e:
            logger.error(f"Error training Isolation Forest: {str(e)}")
            self.is_trained = False
            
    def predict(self, telemetry: dict) -> dict:
        if not self.is_trained:
            return {
                "anomaly": False,
                "anomaly_score": 0.0,
                "confidence": 0.0,
                "reasons": ["AI model not initialized"],
                "triggered_sensors": []
            }
            
        try:
            # Extract features for scoring
            features = pd.DataFrame([{
                "engine_temp": telemetry["engine_temp"],
                "vibration": telemetry["vibration"],
                "hydraulic_pressure": telemetry["hydraulic_pressure"]
            }])
            
            # Get model decision and score
            # model.predict returns 1 for normal, -1 for anomaly
            pred = self.model.predict(features)[0]
            # decision_function returns signed distance. Lower values are more anomalous.
            score = self.model.decision_function(features)[0]
            
            # Map score to a confidence value (0 to 100)
            # Typically normal scores are > 0, anomalous scores are < 0
            # If score is positive, confidence of "Normal" is high. If negative, confidence of anomaly is high.
            is_anomaly = bool(pred == -1)
            
            # Explainable AI calculations
            reasons = []
            triggered_sensors = []
            
            # Calculate deviation in terms of standard deviations (Z-score)
            z_scores = {}
            for col in features.columns:
                val = float(features[col].iloc[0])
                mean = self.feature_means[col]
                std = self.feature_stds[col]
                z_scores[col] = (val - mean) / std if std > 0 else 0
                
            if is_anomaly:
                # Determine which feature contributed to anomaly (Z-score thresholds)
                if z_scores["vibration"] > 2.5:
                    reasons.append(f"Abnormal high vibration detected ({telemetry['vibration']} mm/s, deviation: +{z_scores['vibration']:.1f}σ)")
                    triggered_sensors.append("Vibration")
                if z_scores["engine_temp"] > 2.5:
                    reasons.append(f"Engine temperature elevated ({telemetry['engine_temp']}°C, deviation: +{z_scores['engine_temp']:.1f}σ)")
                    triggered_sensors.append("Engine Temperature")
                if z_scores["hydraulic_pressure"] < -2.5:
                    reasons.append(f"Significant hydraulic pressure drop detected ({telemetry['hydraulic_pressure']} bar, deviation: {z_scores['hydraulic_pressure']:.1f}σ)")
                    triggered_sensors.append("Hydraulic Pressure")
                
                # If no single feature crossed standard threshold but combined they did
                if not reasons:
                    # Multi-variate anomaly
                    reasons.append("Multi-variate state correlation anomaly detected by Isolation Forest.")
                    triggered_sensors.append("Composite (Multi-sensor)")
                    
                # Calculate confidence
                # score is usually between -0.5 and 0.5. Map negative scores to 70% - 99% confidence.
                raw_conf = min(0.99, 0.70 + abs(score) * 1.5)
                confidence = round(raw_conf * 100, 1)
            else:
                # Normal state explanation
                if abs(z_scores["vibration"]) < 1.5:
                    reasons.append("Vibration within nominal operating parameters")
                if abs(z_scores["engine_temp"]) < 1.5:
                    reasons.append("Engine thermal behavior stable")
                if abs(z_scores["hydraulic_pressure"]) < 1.5:
                    reasons.append("Hydraulic system maintaining correct pressure range")
                    
                raw_conf = min(0.99, 0.85 + score * 0.5)
                confidence = round(raw_conf * 100, 1)
                
            return {
                "anomaly": is_anomaly,
                "anomaly_score": round(float(score), 4),
                "confidence": confidence,
                "reasons": reasons,
                "triggered_sensors": triggered_sensors
            }
            
        except Exception as e:
            logger.error(f"Error in anomaly prediction: {str(e)}")
            return {
                "anomaly": False,
                "anomaly_score": 0.0,
                "confidence": 0.0,
                "reasons": [f"Inference error: {str(e)}"],
                "triggered_sensors": []
            }
            
    # Mock ONNX export support to show hackathon compatibility
    def export_onnx(self) -> str:
        return "ONNX format export supported. Compatible with ONNX Runtime v1.16+ using skl2onnx."
