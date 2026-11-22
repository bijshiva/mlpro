"""Model Registry for saving, loading, versioning, and registering models."""
import os
import json
from typing import Any, Dict, Optional
from src.utils.logger import get_logger

logger = get_logger(__name__)

class ModelRegistry:
    """Manages versioned model artifacts and metadata serialisation."""

    def __init__(self, registry_dir: str = "artifacts/models"):
        self.registry_dir = registry_dir
        os.makedirs(self.registry_dir, exist_ok=True)

    def get_model_path(self, model_name: str, version: str = "v1", ext: str = "joblib") -> str:
        return os.path.join(self.registry_dir, f"{model_name}_{version}.{ext}")

    def save_model(self, model_obj: Any, model_name: str, version: str = "v1", metadata: Optional[Dict[str, Any]] = None) -> str:
        path = self.get_model_path(model_name, version)
        model_obj.save(path)
        meta_path = path.replace(".joblib", "_meta.json")
        meta = metadata or {}
        meta.update({"model_name": model_name, "version": version, "artifact_path": path})
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(meta, f, indent=2)
        logger.info("Registered model %s (%s) at %s", model_name, version, path)
        return path

    def load_model(self, model_class: Any, model_name: str, version: str = "v1") -> Any:
        path = self.get_model_path(model_name, version)
        inst = model_class()
        if os.path.exists(path):
            inst.load(path)
        return inst
