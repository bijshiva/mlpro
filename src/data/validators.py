"""Schema and data integrity validators."""
from typing import List
import pandas as pd
from src.utils.logger import get_logger

logger = get_logger(__name__)

def validate_demand_schema(df: pd.DataFrame) -> bool:
    """Validates schema for demand forecasting data."""
    required_cols: List[str] = ["hour", "temperature", "kwh_demand"]
    missing = [c for c in required_cols if c not in df.columns]
    if missing:
        logger.error("Demand dataframe missing required columns: %s", missing)
        return False
    if df["kwh_demand"].isnull().any():
        logger.warning("Demand data contains null target values")
        return False
    return True

def validate_soh_schema(df: pd.DataFrame) -> bool:
    """Validates schema for battery SOH training data."""
    required_cols: List[str] = ["cycle", "voltage", "temperature", "soh_percent"]
    missing = [c for c in required_cols if c not in df.columns]
    if missing:
        logger.error("SOH dataframe missing required columns: %s", missing)
        return False
    return True

def validate_anomaly_schema(df: pd.DataFrame) -> bool:
    """Validates schema for battery anomaly sequence telemetry."""
    required_cols: List[str] = ["voltage", "temperature"]
    missing = [c for c in required_cols if c not in df.columns]
    if missing:
        logger.error("Anomaly sequence missing required columns: %s", missing)
        return False
    return True
