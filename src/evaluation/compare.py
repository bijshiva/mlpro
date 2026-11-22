"""Cross-module comparison generator aggregating model metrics into comparison.json."""
import os
import json
from typing import Any, Dict
from src.utils.logger import get_logger

logger = get_logger(__name__)

class ModelComparator:
    """Builds and serializes comparison tables across all VoltMind models."""

    def __init__(self, output_path: str = "artifacts/metrics/comparison.json"):
        self.output_path = output_path
        self.comparison_data: Dict[str, Any] = {
            "demand": {},
            "soh": {},
            "anomaly": {}
        }

    def add_module_metrics(self, module: str, model_key: str, metrics: Dict[str, Any]) -> None:
        if module not in self.comparison_data:
            self.comparison_data[module] = {}
        self.comparison_data[module][model_key] = metrics

    def export(self) -> Dict[str, Any]:
        os.makedirs(os.path.dirname(os.path.abspath(self.output_path)), exist_ok=True)
        with open(self.output_path, "w", encoding="utf-8") as f:
            json.dump(self.comparison_data, f, indent=2)
        logger.info("Exported comparison metrics to %s", self.output_path)
        return self.comparison_data
