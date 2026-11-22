"""Local parquet-backed feature store for engineered datasets."""
import os
from typing import List
import pandas as pd
from src.utils.logger import get_logger

logger = get_logger(__name__)

class FeatureStore:
    """Manages versioned, parquet-serialized feature tables."""
    
    def __init__(self, storage_dir: str = "data/processed"):
        self.storage_dir = storage_dir
        os.makedirs(self.storage_dir, exist_ok=True)

    def save_features(self, name: str, df: pd.DataFrame) -> str:
        """Saves feature dataframe to parquet table."""
        path = os.path.join(self.storage_dir, f"{name}.parquet")
        df.to_parquet(path, index=False)
        logger.info("Saved features to %s (%d rows)", path, len(df))
        return path

    def load_features(self, name: str) -> pd.DataFrame:
        """Loads feature table by name."""
        path = os.path.join(self.storage_dir, f"{name}.parquet")
        if not os.path.exists(path):
            raise FileNotFoundError(f"Feature table {name} not found at {path}")
        return pd.read_parquet(path)

    def list_features(self) -> List[str]:
        """Lists available feature tables."""
        return [f.replace(".parquet", "") for f in os.listdir(self.storage_dir) if f.endswith(".parquet")]
