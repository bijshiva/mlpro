"""Training pipeline for Battery SOH & RUL Models (RF, XGBoost, SVR)."""
import os
import pandas as pd
from src.data.loaders import load_processed
from src.models.soh.rf_soh import RFSoHModel
from src.models.soh.xgb_soh import XGBSoHModel
from src.models.soh.svr_soh import SVRSoHModel
from src.models.registry import ModelRegistry
from src.evaluation.metrics import compute_regression_metrics
from src.utils.io_utils import save_json
from src.utils.logger import get_logger

logger = get_logger(__name__)

def run():
    logger.info("Executing M2: Battery SOH Training Pipeline")
    train_df = load_processed("soh_train")
    test_df = load_processed("soh_test")
    
    features = [c for c in train_df.columns if c not in ["battery_id", "soh_percent", "rul_cycles"]]
    X_train, y_train = train_df[features], train_df["soh_percent"]
    X_test, y_test = test_df[features], test_df["soh_percent"]
    
    registry = ModelRegistry()
    metrics = {}
    
    # 1. Random Forest
    rf = RFSoHModel()
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)
    metrics["random_forest"] = compute_regression_metrics(y_test.to_numpy(), rf_preds)
    registry.save_model(rf, "soh_rf", "v1")
    
    # 2. XGBoost
    xgb = XGBSoHModel()
    xgb.fit(X_train, y_train)
    xgb_preds = xgb.predict(X_test)
    metrics["xgboost"] = compute_regression_metrics(y_test.to_numpy(), xgb_preds)
    registry.save_model(xgb, "soh_xgb", "v1")
    
    # 3. SVR
    svr = SVRSoHModel()
    svr.fit(X_train, y_train)
    svr_preds = svr.predict(X_test)
    metrics["svr"] = compute_regression_metrics(y_test.to_numpy(), svr_preds)
    registry.save_model(svr, "soh_svr", "v1")
    
    save_json(metrics, "artifacts/metrics/soh_metrics.json")
    logger.info("Completed SOH Training. Metrics: %s", metrics)

if __name__ == "__main__":
    run()
