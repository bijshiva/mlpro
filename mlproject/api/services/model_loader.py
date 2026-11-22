"""Lazy loader and caching layer for model registry artifacts."""
from typing import Any, Dict
from src.models.demand.rf_demand import RFDemandModel
from src.models.demand.xgb_demand import XGBDemandModel
from src.models.demand.lstm_demand import LSTMDemandModel
from src.models.soh.rf_soh import RFSoHModel
from src.models.soh.xgb_soh import XGBSoHModel
from src.models.soh.svr_soh import SVRSoHModel
from src.models.anomaly.isolation_forest import IsolationForestAnomalyModel
from src.models.anomaly.one_class_svm import OneClassSVMAnomalyModel
from src.models.registry import ModelRegistry

class ModelLoaderService:
    """Manages memory-cached model instances loaded on demand."""

    def __init__(self):
        self.registry = ModelRegistry()
        self._cache: Dict[str, Any] = {}

    def get_demand_model(self, model_type: str = "xgboost"):
        key = f"demand_{model_type}"
        if key not in self._cache:
            if model_type == "random_forest":
                self._cache[key] = self.registry.load_model(RFDemandModel, "demand_rf", "v1")
            elif model_type == "lstm":
                self._cache[key] = self.registry.load_model(LSTMDemandModel, "demand_lstm", "v1")
            else:
                self._cache[key] = self.registry.load_model(XGBDemandModel, "demand_xgb", "v1")
        return self._cache[key]

    def get_soh_model(self, model_type: str = "xgboost"):
        key = f"soh_{model_type}"
        if key not in self._cache:
            if model_type == "random_forest":
                self._cache[key] = self.registry.load_model(RFSoHModel, "soh_rf", "v1")
            elif model_type == "svr":
                self._cache[key] = self.registry.load_model(SVRSoHModel, "soh_svr", "v1")
            else:
                self._cache[key] = self.registry.load_model(XGBSoHModel, "soh_xgb", "v1")
        return self._cache[key]

    def get_anomaly_model(self, model_type: str = "isolation_forest"):
        key = f"anomaly_{model_type}"
        if key not in self._cache:
            if model_type == "one_class_svm":
                self._cache[key] = self.registry.load_model(OneClassSVMAnomalyModel, "anomaly_ocsvm", "v1")
            else:
                self._cache[key] = self.registry.load_model(IsolationForestAnomalyModel, "anomaly_if", "v1")
        return self._cache[key]

loader_service = ModelLoaderService()
