"""Time-aware and cycle-aware dataset splitting strategies."""
from typing import Tuple
import pandas as pd

def time_aware_train_test_split(
    df: pd.DataFrame,
    time_col: str = "timestamp",
    test_size: float = 0.2
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Splits time series sequentially without lookahead bias.
    
    Args:
        df: Input DataFrame.
        time_col: Datetime column for chronological sorting.
        test_size: Proportion of records allocated to test set.
        
    Returns:
        Tuple[pd.DataFrame, pd.DataFrame]: (train_df, test_df)
    """
    df_sorted = df.sort_values(time_col).reset_index(drop=True)
    split_idx = int(len(df_sorted) * (1.0 - test_size))
    train_df = df_sorted.iloc[:split_idx].copy()
    test_df = df_sorted.iloc[split_idx:].copy()
    return train_df, test_df

def cycle_aware_battery_split(
    df: pd.DataFrame,
    cycle_col: str = "cycle",
    test_size: float = 0.25
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Splits battery degradation telemetry chronologically across cycle index."""
    df_sorted = df.sort_values(cycle_col).reset_index(drop=True)
    split_idx = int(len(df_sorted) * (1.0 - test_size))
    return df_sorted.iloc[:split_idx].copy(), df_sorted.iloc[split_idx:].copy()
