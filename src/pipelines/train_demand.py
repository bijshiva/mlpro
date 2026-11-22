"""Training pipeline for Demand Forecasting Models (RF, XGBoost, LSTM)."""
import os
import pandas as pd
from src.data.loaders import load_processed
from src.models.demand.rf_demand import RFDemandModel
from src.models.demand.xgb_demand import XGBDemandModel
from src.models.demand.lstm_demand import LSTMDemandModel
from src.models.registry import ModelRegistry
from src.evaluation.metrics import compute_regression_metrics
from src.utils.io_utils import save_json
from src.utils.logger import get_logger

logger = get_logger(__name__)

def run():
    logger.info("Executing M1: Demand Forecasting Training Pipeline")
    train_df = load_processed("demand_train")
    test_df = load_processed("demand_test")
    
    features = [c for c in train_df.columns if c not in ["timestamp", "station_id", "kwh_demand", "peak_flag"]]
    X_train, y_train = train_df[features], train_df["kwh_demand"]
    X_test, y_test = test_df[features], test_df["kwh_demand"]
    
    registry = ModelRegistry()
    metrics = {}
    
    # 1. Random Forest
    rf = RFDemandModel()
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)
    metrics["random_forest"] = compute_regression_metrics(y_test.to_numpy(), rf_preds)
    registry.save_model(rf, "demand_rf", "v1")
    
    # 2. XGBoost
    xgb = XGBDemandModel()
    xgb.fit(X_train, y_train)
    xgb_preds = xgb.predict(X_test)
    metrics["xgboost"] = compute_regression_metrics(y_test.to_numpy(), xgb_preds)
    registry.save_model(xgb, "demand_xgb", "v1")
    
    # 3. LSTM
    lstm = LSTMDemandModel()
    lstm.fit(X_train, y_train)
    lstm_preds = lstm.predict(X_test)
    metrics["lstm"] = compute_regression_metrics(y_test.to_numpy(), lstm_preds)
    registry.save_model(lstm, "demand_lstm", "v1")
    
    save_json(metrics, "artifacts/metrics/demand_metrics.json")
    logger.info("Completed Demand Training. Metrics: %s", metrics)

if __name__ == "__main__":
    run()
