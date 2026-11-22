"""Inference orchestration and feature transformation service."""
import json
import numpy as np
import pandas as pd
from api.services.model_loader import loader_service
from api.db.session import SessionLocal
from api.db.models import PredictionLog, AnomalyEvent

class PredictorService:
    """Orchestrates payload validation, feature vector construction, and predictions."""

    @staticmethod
    def predict_demand(data: dict) -> dict:
        model_name = data.get("model", "xgboost").lower()
        model = loader_service.get_demand_model(model_name)
        
        # Build inference feature DataFrame
        hour = data.get("hour", 12)
        dow = data.get("day_of_week", 2)
        lag_1h = data.get("lag_1h", 20.0)
        temp = data.get("temperature", 25.0)
        
        features_dict = {
            "hour": [hour],
            "day_of_week": [dow],
            "is_weekend": [1 if dow >= 5 else 0],
            "temperature": [temp],
            "lag_1h": [lag_1h],
            "lag_2h": [lag_1h * 0.95],
            "lag_3h": [lag_1h * 0.90],
            "lag_6h": [lag_1h * 0.85],
            "lag_12h": [lag_1h * 0.80],
            "lag_24h": [lag_1h],
            "rolling_mean_3h": [lag_1h],
            "rolling_std_3h": [1.5],
            "rolling_mean_6h": [lag_1h],
            "rolling_std_6h": [2.0],
            "rolling_mean_24h": [lag_1h],
            "rolling_std_24h": [2.5],
            "hour_sin": [np.sin(2 * np.pi * hour / 24)],
            "hour_cos": [np.cos(2 * np.pi * hour / 24)],
            "day_sin": [np.sin(2 * np.pi * dow / 7)],
            "day_cos": [np.cos(2 * np.pi * dow / 7)]
        }
        X = pd.DataFrame(features_dict)
        pred = float(model.predict(X)[0])
        peak_flag = bool(pred > 35.0)
        confidence = 0.87 if model_name == "xgboost" else (0.84 if model_name == "random_forest" else 0.82)
        
        res = {
            "forecast_kwh": round(pred, 1),
            "peak_flag": peak_flag,
            "model": model_name,
            "confidence": confidence
        }
        
        # Log to DB
        try:
            db = SessionLocal()
            log = PredictionLog(
                module="demand",
                model_name=model_name,
                input_payload=json.dumps(data),
                output_payload=json.dumps(res)
            )
            db.add(log)
            db.commit()
            db.close()
        except Exception:
            pass
            
        return res

    @staticmethod
    def predict_soh(data: dict) -> dict:
        model_name = data.get("model", "xgboost").lower()
        model = loader_service.get_soh_model(model_name)
        
        cycle = data.get("cycle", 100)
        voltage = data.get("voltage", 3.8)
        current = data.get("current", -1.5)
        temp = data.get("temperature", 25.0)
        capacity = data.get("capacity", 1.7)
        
        X = pd.DataFrame({
            "cycle": [cycle],
            "voltage": [voltage],
            "current": [current],
            "temperature": [temp],
            "capacity": [capacity],
            "internal_resistance": [0.05 + 0.0001 * cycle],
            "dq_dv_peak": [1.1]
        })
        soh_pred = float(model.predict(X)[0])
        rul = max(int(500 - cycle), 0)
        trend = "stable" if soh_pred > 85.0 else ("degrading" if soh_pred > 75.0 else "critical")
        
        res = {
            "soh_percent": round(soh_pred, 1),
            "rul_cycles": rul,
            "model": model_name,
            "degradation_trend": trend
        }
        
        try:
            db = SessionLocal()
            log = PredictionLog(
                module="soh",
                model_name=model_name,
                input_payload=json.dumps(data),
                output_payload=json.dumps(res)
            )
            db.add(log)
            db.commit()
            db.close()
        except Exception:
            pass
            
        return res

    @staticmethod
    def check_anomaly(data: dict) -> dict:
        model_name = data.get("model", "isolation_forest").lower()
        model = loader_service.get_anomaly_model(model_name)
        
        volt_seq = data.get("voltage_seq", [3.8, 3.82, 3.79, 3.81])
        temp_seq = data.get("temp_seq") or [25.0] * len(volt_seq)
        
        v_mean = float(np.mean(volt_seq))
        v_std = float(np.std(volt_seq))
        t_mean = float(np.mean(temp_seq))
        
        X = pd.DataFrame({
            "voltage": [volt_seq[-1]],
            "current": [-1.5],
            "temperature": [temp_seq[-1]],
            "voltage_rolling_mean": [v_mean],
            "temp_rolling_mean": [t_mean]
        })
        
        pred = model.predict(X)[0]
        score = float(model.score_samples(X)[0]) if hasattr(model, "score_samples") else 0.12
        is_anomaly = bool(pred == -1 or score < -0.1 or v_std > 0.3)
        reason = "voltage instability or thermal surge" if is_anomaly else "normal voltage pattern"
        
        res = {
            "is_anomaly": is_anomaly,
            "score": round(abs(score), 2),
            "reason": reason
        }
        
        if is_anomaly:
            try:
                db = SessionLocal()
                evt = AnomalyEvent(
                    anomaly_score=round(abs(score), 2),
                    reason=reason
                )
                db.add(evt)
                db.commit()
                db.close()
            except Exception:
                pass
                
        return res
