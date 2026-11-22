"""Data cleaning, missing value handling, and outlier filtering."""
from typing import List, Optional
import numpy as np
import pandas as pd

def handle_missing_values(df: pd.DataFrame, strategy: str = "interpolate") -> pd.DataFrame:
    """Handles missing numerical and categorical values in DataFrames.
    
    Args:
        df: Input pandas DataFrame.
        strategy: 'interpolate', 'ffill', 'median', or 'drop'.
        
    Returns:
        pd.DataFrame: Cleaned DataFrame.
    """
    cleaned = df.copy()
    num_cols = cleaned.select_dtypes(include=[np.number]).columns
    
    if strategy == "interpolate":
        cleaned[num_cols] = cleaned[num_cols].interpolate(method="linear").bfill().ffill()
    elif strategy == "ffill":
        cleaned = cleaned.ffill().bfill()
    elif strategy == "median":
        for col in num_cols:
            cleaned[col] = cleaned[col].fillna(cleaned[col].median())
    elif strategy == "drop":
        cleaned = cleaned.dropna()
    else:
        raise ValueError(f"Unknown missing value strategy: {strategy}")
    return cleaned

def remove_outliers_iqr(
    df: pd.DataFrame,
    columns: Optional[List[str]] = None,
    factor: float = 1.5
) -> pd.DataFrame:
    """Filters statistical outliers using Interquartile Range (IQR)."""
    cleaned = df.copy()
    cols = columns or cleaned.select_dtypes(include=[np.number]).columns.tolist()
    
    for col in cols:
        q1 = cleaned[col].quantile(0.25)
        q3 = cleaned[col].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - factor * iqr
        upper = q3 + factor * iqr
        cleaned = cleaned[(cleaned[col] >= lower) & (cleaned[col] <= upper)]
    return cleaned.reset_index(drop=True)

def remove_outliers_zscore(
    df: pd.DataFrame,
    columns: Optional[List[str]] = None,
    threshold: float = 3.0
) -> pd.DataFrame:
    """Filters outliers exceeding standard deviation z-score threshold."""
    cleaned = df.copy()
    cols = columns or cleaned.select_dtypes(include=[np.number]).columns.tolist()
    
    for col in cols:
        mean = cleaned[col].mean()
        std = cleaned[col].std()
        if std > 0:
            z_scores = np.abs((cleaned[col] - mean) / std)
            cleaned = cleaned[z_scores <= threshold]
    return cleaned.reset_index(drop=True)
