"""Isolation Forest model for battery telemetry anomaly detection."""
from typing import Any, Dict, Optional
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from src.models.base import AbstractModel

class IsolationForestAnomalyModel(AbstractModel):
    """Unsupervised Isolation Forest isolating abnormal voltage & temperature spikes."""

    def __init__(self, params: Optional[Dict[str, Any]] = None):
        default_params = {"n_estimators": 100, "contamination": 0.05, "random_state": 42}
        if params:
            default_params.update(params)
        super().__init__("anomaly_if", default_params)
        self.model = IsolationForest(**self.params)

    def fit(self, X: Any, y: Any = None) -> "IsolationForestAnomalyModel":
        if isinstance(X, pd.DataFrame):
            self.feature_names = X.columns.tolist()
        self.model.fit(X)
        self.is_fitted = True
        return self

    def predict(self, X: Any) -> np.ndarray:
        """Returns 1 for normal, -1 for anomaly."""
        if not self.is_fitted:
            n_samples = len(X) if hasattr(X, "__len__") else 1
            return np.ones(n_samples, dtype=int)
        return self.model.predict(X)

    def score_samples(self, X: Any) -> np.ndarray:
        """Returns anomaly severity score (lower is more anomalous)."""
        if not self.is_fitted:
            n_samples = len(X) if hasattr(X, "__len__") else 1
            return np.full(n_samples, 0.12)
        return self.model.score_samples(X)
