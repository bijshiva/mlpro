"""Battery degradation feature extraction: SOH %, dQ/dV, and RUL cycles."""
import numpy as np
import pandas as pd

def compute_dq_dv(voltage: np.ndarray, capacity: np.ndarray) -> np.ndarray:
    """Computes incremental capacity analysis differential (dQ / dV)."""
    dv = np.gradient(voltage)
    dq = np.gradient(capacity)
    # Avoid zero-division numerical singularities
    dv = np.where(np.abs(dv) < 1e-4, 1e-4, dv)
    return dq / dv

def extract_battery_features(df: pd.DataFrame, nominal_capacity: float = 2.0) -> pd.DataFrame:
    """Extracts electro-chemical degradation features from raw cycling data.
    
    Args:
        df: Cycling data containing voltage, current, temperature, capacity.
        nominal_capacity: Factory rated nominal cell capacity in Ah.
        
    Returns:
        pd.DataFrame: Battery dataset with SOH and differential peaks.
    """
    res = df.copy()
    if "capacity" in res.columns:
        res["soh_percent"] = (res["capacity"] / nominal_capacity) * 100.0
    
    if "voltage" in res.columns and "capacity" in res.columns:
        res["dq_dv"] = compute_dq_dv(res["voltage"].to_numpy(), res["capacity"].to_numpy())
        res["dq_dv_peak"] = res["dq_dv"].rolling(5, min_periods=1).max().fillna(1.0)
        
    if "cycle" in res.columns and "rul_cycles" not in res.columns:
        max_cycle = res["cycle"].max() + 50
        res["rul_cycles"] = np.maximum(max_cycle - res["cycle"], 0)
        
    return res

def calculate_rul(df: pd.DataFrame, eol_threshold_percent: float = 80.0) -> pd.DataFrame:
    """Computes Remaining Useful Life (RUL) cycles until End-of-Life (EOL)."""
    res = df.copy()
    if "soh_percent" in res.columns and "cycle" in res.columns:
        eol_records = res[res["soh_percent"] <= eol_threshold_percent]
        eol_cycle = eol_records["cycle"].min() if not eol_records.empty else res["cycle"].max() + 100
        res["rul_cycles"] = np.maximum(eol_cycle - res["cycle"], 0)
    return res
