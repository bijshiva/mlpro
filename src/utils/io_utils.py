"""I/O serialization utilities for models, metadata, and JSON."""
import os
import json
from typing import Any
import joblib

def save_json(data: Any, path: str, indent: int = 2) -> None:
    """Writes serializable data structure to JSON."""
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=indent)

def load_json(path: str) -> Any:
    """Loads JSON file from disk."""
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def save_joblib(obj: Any, path: str) -> None:
    """Serializes object using joblib."""
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    joblib.dump(obj, path)

def load_joblib(path: str) -> Any:
    """Deserializes joblib artifact."""
    return joblib.load(path)
