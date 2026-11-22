"""Unit tests for cleaning, scaling, and encoding."""
import numpy as np
import pandas as pd
from src.preprocessing.clean import handle_missing_values, remove_outliers_iqr
from src.preprocessing.scale import VoltScaler
from src.preprocessing.encode import encode_cyclical_features

def test_handle_missing_values():
    df = pd.DataFrame({"a": [1.0, np.nan, 3.0], "b": [10.0, 20.0, np.nan]})
    cleaned = handle_missing_values(df, strategy="interpolate")
    assert cleaned.isnull().sum().sum() == 0

def test_remove_outliers_iqr():
    df = pd.DataFrame({"val": [10, 11, 12, 10, 11, 100]})
    cleaned = remove_outliers_iqr(df, columns=["val"], factor=1.5)
    assert 100 not in cleaned["val"].values

def test_volt_scaler():
    df = pd.DataFrame({"f1": [1.0, 2.0, 3.0], "f2": [10.0, 20.0, 30.0]})
    scaler = VoltScaler(scaler_type="standard")
    scaled = scaler.fit_transform(df)
    assert np.isclose(scaled["f1"].mean(), 0.0)

def test_encode_cyclical_features():
    df = pd.DataFrame({"hour": [0, 6, 12, 18]})
    encoded = encode_cyclical_features(df, "hour", 24.0)
    assert "hour_sin" in encoded.columns
    assert "hour_cos" in encoded.columns
    assert np.isclose(encoded["hour_sin"].iloc[0], 0.0)
