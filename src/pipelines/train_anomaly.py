"""Training pipeline for Battery Anomaly Detection (Isolation Forest, One-Class SVM)."""
import os
import pandas as pd
from src.data.loaders import load_processed
from src.models.anomaly.isolation_forest import IsolationForestAnomalyModel
from src.models.anomaly.one_class_svm import OneClassSVMAnomalyModel
from src.models.registry import ModelRegistry
from src.evaluation.metrics import compute_classification_metrics
from src.utils.io_utils import save_json
from src.utils.logger import get_logger

logger = get_logger(__name__)

def run():
    logger.info("Executing M3: Battery Anomaly Detection Pipeline")
    df = load_processed("anomaly_sequences")
    features = ["voltage", "current", "temperature", "voltage_rolling_mean", "temp_rolling_mean"]
    X = df[features]
    y_true = df["is_anomaly"]
    
    registry = ModelRegistry()
    metrics = {}
    
    # 1. Isolation Forest
    if_model = IsolationForestAnomalyModel()
    if_model.fit(X)
    if_preds = if_model.predict(X)
    if_scores = if_model.score_samples(X)
    metrics["isolation_forest"] = compute_classification_metrics(y_true.to_numpy(), if_preds, if_scores)
    registry.save_model(if_model, "anomaly_if", "v1")
    
    # 2. One-Class SVM
    ocsvm = OneClassSVMAnomalyModel()
    ocsvm.fit(X)
    ocsvm_preds = ocsvm.predict(X)
    ocsvm_scores = ocsvm.score_samples(X)
    metrics["one_class_svm"] = compute_classification_metrics(y_true.to_numpy(), ocsvm_preds, ocsvm_scores)
    registry.save_model(ocsvm, "anomaly_ocsvm", "v1")
    
    save_json(metrics, "artifacts/metrics/anomaly_metrics.json")
    logger.info("Completed Anomaly Training. Metrics: %s", metrics)

if __name__ == "__main__":
    run()
