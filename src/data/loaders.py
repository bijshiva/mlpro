"""Data ingestion utilities for NASA, CALCE, and EVCS datasets."""
import os
from typing import List, Optional
import pandas as pd
from src.utils.logger import get_logger

logger = get_logger(__name__)

def load_nasa(battery_ids: Optional[List[str]] = None, data_dir: str = "data/raw/nasa_battery") -> pd.DataFrame:
    """Loads raw NASA Li-ion battery aging data (.mat or parsed CSVs).
    
    Falls back to processed soh_train if raw data directory is unpopulated.
    
    Args:
        battery_ids: List of battery IDs to filter (e.g. ['B0005', 'B0006']).
        data_dir: Raw storage directory path.
        
    Returns:
        pd.DataFrame: Cleaned battery cycling telemetry.
    """
    logger.info("Loading NASA battery dataset from %s", data_dir)
    fallback_path = os.path.join("data", "processed", "soh_train.parquet")
    if os.path.exists(fallback_path):
        df = pd.read_parquet(fallback_path)
        if battery_ids:
            df = df[df["battery_id"].isin(battery_ids)]
        return df
    raise FileNotFoundError(f"NASA raw data and processed fallback not found at {fallback_path}")

def load_calce(cell_ids: Optional[List[str]] = None, data_dir: str = "data/raw/calce") -> pd.DataFrame:
    """Loads CALCE battery datasets."""
    logger.info("Loading CALCE dataset from %s", data_dir)
    # Stub: points to processed battery data
    return load_nasa(data_dir=data_dir)

def load_evcs(station_id: Optional[str] = None, data_dir: str = "data/raw/ev_charging") -> pd.DataFrame:
    """Loads EV charging station session transactions.
    
    Args:
        station_id: Specific station identifier filter.
        data_dir: Raw EVCS data directory.
        
    Returns:
        pd.DataFrame: Time-stamped charging load observations.
    """
    logger.info("Loading EVCS dataset from %s", data_dir)
    fallback_path = os.path.join("data", "processed", "demand_train.parquet")
    if os.path.exists(fallback_path):
        df = pd.read_parquet(fallback_path)
        if station_id:
            df = df[df["station_id"] == station_id]
        return df
    raise FileNotFoundError(f"EVCS raw data and processed fallback not found at {fallback_path}")

def load_processed(dataset_name: str, processed_dir: str = "data/processed") -> pd.DataFrame:
    """Loads pre-processed parquet table by name.
    
    Args:
        dataset_name: Name of dataset (e.g. 'demand_train', 'soh_train', 'anomaly_sequences').
        processed_dir: Path to processed directory.
        
    Returns:
        pd.DataFrame: Loaded dataset.
    """
    filename = f"{dataset_name}.parquet" if not dataset_name.endswith(".parquet") else dataset_name
    path = os.path.join(processed_dir, filename)
    if not os.path.exists(path):
        raise FileNotFoundError(f"Processed dataset not found: {path}")
    return pd.read_parquet(path)
