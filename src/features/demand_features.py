"""EV charging demand feature engineering: lags, rolling metrics, peak flags."""
from typing import List
import numpy as np
import pandas as pd
from src.preprocessing.encode import encode_cyclical_features

def create_demand_features(
    df: pd.DataFrame,
    lag_hours: List[int] = [1, 2, 3, 6, 12, 24],
    rolling_windows: List[int] = [3, 6, 24],
    target_col: str = "kwh_demand"
) -> pd.DataFrame:
    """Constructs lagged demand and rolling statistics features.
    
    Args:
        df: Input dataframe containing timestamp and target demand.
        lag_hours: List of hourly lag intervals.
        rolling_windows: Rolling calculation window sizes.
        target_col: Target column name.
        
    Returns:
        pd.DataFrame: Engineered feature dataset.
    """
    res = df.copy()
    if target_col in res.columns:
        for lag in lag_hours:
            res[f"lag_{lag}h"] = res[target_col].shift(lag)
        for w in rolling_windows:
            res[f"rolling_mean_{w}h"] = res[target_col].rolling(w, min_periods=1).mean()
            res[f"rolling_std_{w}h"] = res[target_col].rolling(w, min_periods=1).std().fillna(0)
            
    if "hour" in res.columns:
        res = encode_cyclical_features(res, "hour", 24.0)
    if "day_of_week" in res.columns:
        res = encode_cyclical_features(res, "day_of_week", 7.0)
        
    return res.bfill().ffill()

def compute_peak_flags(df: pd.DataFrame, target_col: str = "kwh_demand", threshold_pct: float = 80.0) -> pd.DataFrame:
    """Labels peak charging intervals based on percentile thresholds."""
    res = df.copy()
    if target_col in res.columns:
        thresh = np.percentile(res[target_col], threshold_pct)
        res["peak_flag"] = (res[target_col] >= thresh).astype(int)
    return res
