"""One-Class Support Vector Machine for battery anomaly boundary detection."""
from typing import Any, Dict, Optional
import numpy as np
import pandas as pd
from sklearn.svm import OneClassSVM
from src.models.base import AbstractModel

class OneClassSVMAnomalyModel(AbstractModel):
    """One-Class SVM establishing non-linear boundaries around normal telemetry."""

    def __init__(self, params: Optional[Dict[str, Any]] = None):
        default_params = {"kernel": "rbf", "nu": 0.05, "gamma": "auto"}
        if params:
            default_params.update(params)
        super().__init__("anomaly_ocsvm", default_params)
        self.model = OneClassSVM(**self.params)

    def fit(self, X: Any, y: Any = None) -> "OneClassSVMAnomalyModel":
        if isinstance(X, pd.DataFrame):
            self.feature_names = X.columns.tolist()
        self.model.fit(X)
        self.is_fitted = True
        return self

    def predict(self, X: Any) -> np.ndarray:
        if not self.is_fitted:
            n_samples = len(X) if hasattr(X, "__len__") else 1
            return np.ones(n_samples, dtype=int)
        return self.model.predict(X)

    def score_samples(self, X: Any) -> np.ndarray:
        if not self.is_fitted:
            n_samples = len(X) if hasattr(X, "__len__") else 1
            return np.full(n_samples, 0.15)
        return self.model.score_samples(X)
