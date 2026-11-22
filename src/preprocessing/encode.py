"""Feature encoding utilities (cyclical sine/cosine, one-hot)."""
import numpy as np
import pandas as pd

def encode_cyclical_features(df: pd.DataFrame, col: str, max_val: float) -> pd.DataFrame:
    """Encodes periodic temporal features into sine and cosine orthogonal dimensions.
    
    Args:
        df: Input DataFrame.
        col: Column name to transform (e.g. 'hour', 'day_of_week').
        max_val: Maximum cycle boundary (e.g. 24 for hour, 7 for day_of_week).
        
    Returns:
        pd.DataFrame: DataFrame augmented with {col}_sin and {col}_cos.
    """
    res = df.copy()
    res[f"{col}_sin"] = np.sin(2 * np.pi * res[col] / max_val)
    res[f"{col}_cos"] = np.cos(2 * np.pi * res[col] / max_val)
    return res

def one_hot_encode_stations(df: pd.DataFrame, station_col: str = "station_id") -> pd.DataFrame:
    """One-hot encodes EV charging station identifiers."""
    if station_col in df.columns:
        return pd.get_dummies(df, columns=[station_col], prefix="station", drop_first=False)
    return df
