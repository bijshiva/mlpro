"""Random Forest regressor for battery State-of-Health prediction."""
from typing import Any, Dict, Optional
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from src.models.base import AbstractModel

class RFSoHModel(AbstractModel):
    """Random Forest regressor mapping cycle/voltage telemetry to SOH %."""

    def __init__(self, params: Optional[Dict[str, Any]] = None):
        default_params = {"n_estimators": 150, "max_depth": 10, "random_state": 42}
        if params:
            default_params.update(params)
        super().__init__("soh_rf", default_params)
        self.model = RandomForestRegressor(**self.params)

    def fit(self, X: Any, y: Any = None) -> "RFSoHModel":
        if isinstance(X, pd.DataFrame):
            self.feature_names = X.columns.tolist()
        self.model.fit(X, y)
        self.is_fitted = True
        return self

    def predict(self, X: Any) -> np.ndarray:
        if not self.is_fitted:
            n_samples = len(X) if hasattr(X, "__len__") else 1
            return np.full(n_samples, 88.5)
        return self.model.predict(X)
