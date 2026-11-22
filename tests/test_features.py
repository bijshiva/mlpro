"""Unit tests for feature engineering pipelines."""
import pandas as pd
from src.features.demand_features import create_demand_features, compute_peak_flags
from src.features.battery_features import extract_battery_features, calculate_rul

def test_create_demand_features():
    df = pd.DataFrame({
        "timestamp": pd.date_range("2026-01-01", periods=30, freq="h"),
        "hour": [i % 24 for i in range(30)],
        "day_of_week": [(i // 24) % 7 for i in range(30)],
        "kwh_demand": [20.0 + i for i in range(30)]
    })
    res = create_demand_features(df, lag_hours=[1, 2], rolling_windows=[3])
    assert "lag_1h" in res.columns
    assert "rolling_mean_3h" in res.columns
    assert "hour_sin" in res.columns

def test_extract_battery_features():
    df = pd.DataFrame({
        "cycle": [1, 2, 3],
        "voltage": [3.8, 3.79, 3.78],
        "capacity": [1.9, 1.88, 1.86]
    })
    res = extract_battery_features(df, nominal_capacity=2.0)
    assert "soh_percent" in res.columns
    assert res["soh_percent"].iloc[0] == 95.0
