"""Feature scaling pipelines (StandardScaler, MinMaxScaler)."""
from typing import List, Optional
import os
import joblib
import pandas as pd
from sklearn.preprocessing import StandardScaler, MinMaxScaler

class VoltScaler:
    """Custom Scaler supporting both Standard and MinMax normalization."""
    
    def __init__(self, scaler_type: str = "standard"):
        self.scaler_type = scaler_type
        self.scaler = StandardScaler() if scaler_type == "standard" else MinMaxScaler()
        self.feature_names: Optional[List[str]] = None

    def fit(self, df: pd.DataFrame, features: Optional[List[str]] = None) -> "VoltScaler":
        self.feature_names = features or df.columns.tolist()
        self.scaler.fit(df[self.feature_names])
        return self

    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        res = df.copy()
        if self.feature_names is None:
            raise ValueError("Scaler is not fitted yet.")
        scaled_vals = self.scaler.transform(res[self.feature_names])
        res[self.feature_names] = scaled_vals
        return res

    def fit_transform(self, df: pd.DataFrame, features: Optional[List[str]] = None) -> pd.DataFrame:
        self.fit(df, features)
        return self.transform(df)

    def save(self, path: str) -> None:
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        joblib.dump({"scaler": self.scaler, "features": self.feature_names, "type": self.scaler_type}, path)

    @classmethod
    def load(cls, path: str) -> "VoltScaler":
        data = joblib.load(path)
        inst = cls(scaler_type=data["type"])
        inst.scaler = data["scaler"]
        inst.feature_names = data["features"]
        return inst
