"""Configuration loader for VoltMind."""
import os
from typing import Any, Dict
import yaml

DEFAULT_CONFIG_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "config", "config.yaml")

def load_config(config_path: str | None = None) -> Dict[str, Any]:
    """Loads YAML configuration file safely.
    
    Args:
        config_path: Path to config.yaml. Defaults to config/config.yaml.
        
    Returns:
        Dict[str, Any]: Parsed configuration dictionary.
    """
    path = config_path or os.path.abspath(DEFAULT_CONFIG_PATH)
    if not os.path.exists(path):
        # Fallback to local default if file is missing
        return {
            "project": {"name": "VoltMind", "version": "1.0.0", "random_seed": 42},
            "paths": {
                "processed_dir": "data/processed",
                "models_dir": "artifacts/models",
                "scalers_dir": "artifacts/scalers",
                "metrics_dir": "artifacts/metrics"
            }
        }
    with open(path, "r", encoding="utf-8") as f:
        return yaml.safe_load(f) or {}
