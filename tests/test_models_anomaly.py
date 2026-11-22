"""Unit tests for anomaly detection models."""
import numpy as np
import pandas as pd
from src.models.anomaly.isolation_forest import IsolationForestAnomalyModel
from src.models.anomaly.one_class_svm import OneClassSVMAnomalyModel

def test_anomaly_models():
    X = pd.DataFrame({"v": [3.8, 3.81, 3.79, 4.5], "t": [25, 25.2, 24.8, 55.0]})
    
    if_model = IsolationForestAnomalyModel().fit(X)
    preds = if_model.predict(X)
    assert len(preds) == 4
    
    ocsvm = OneClassSVMAnomalyModel().fit(X)
    preds_svm = ocsvm.predict(X)
    assert len(preds_svm) == 4
