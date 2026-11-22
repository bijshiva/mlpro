"""Abstract Base Class for all VoltMind machine learning models."""
from abc import ABC, abstractmethod
from typing import Any, Dict, Optional
import os
import sys
import joblib
import numpy as np

# Compatibility alias for unpickling models saved with older scikit-learn
try:
    import sklearn._loss.loss
    sys.modules["_loss"] = sklearn._loss.loss
except (ImportError, AttributeError):
    pass


class AbstractModel(ABC):
    """Abstract base class establishing the contract for models in VoltMind."""

    def __init__(self, model_name: str, params: Optional[Dict[str, Any]] = None):
        self.model_name = model_name
        self.params = params or {}
        self.model: Any = None
        self.is_fitted: bool = False
        self.feature_names: Optional[list] = None

    @abstractmethod
    def fit(self, X: Any, y: Any = None) -> "AbstractModel":
        """Fits the underlying model with training data."""
        pass

    @abstractmethod
    def predict(self, X: Any) -> np.ndarray:
        """Generates predictions for feature matrix X."""
        pass

    def save(self, path: str) -> None:
        """Serializes model instance and metadata to disk."""
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        payload = {
            "model_name": self.model_name,
            "params": self.params,
            "model": self.model,
            "is_fitted": self.is_fitted,
            "feature_names": self.feature_names
        }
        joblib.dump(payload, path)

    def load(self, path: str) -> "AbstractModel":
        """Loads serialized model state from disk."""
        payload = joblib.load(path)
        self.model_name = payload["model_name"]
        self.params = payload["params"]
        self.model = payload["model"]
        self.is_fitted = payload["is_fitted"]
        self.feature_names = payload.get("feature_names")
        return self
