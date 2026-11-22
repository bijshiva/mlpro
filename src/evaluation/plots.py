"""Evaluation plotting utilities (predictions vs actual, residuals, learning curves)."""
import os
from typing import Any
import numpy as np

try:
    import matplotlib.pyplot as plt
except ImportError:
    plt = None

def plot_predictions_vs_actual(y_true: np.ndarray, y_pred: np.ndarray, title: str, save_path: str) -> None:
    """Generates and saves predicted vs. actual scatter/line evaluation plot."""
    os.makedirs(os.path.dirname(os.path.abspath(save_path)), exist_ok=True)
    if plt is not None:
        plt.figure(figsize=(8, 5))
        plt.plot(y_true[:100], label="Actual", color="#2563eb", linewidth=2)
        plt.plot(y_pred[:100], label="Predicted", color="#10b981", linestyle="--", linewidth=2)
        plt.title(title, fontsize=12, fontweight="bold")
        plt.xlabel("Index")
        plt.ylabel("Value")
        plt.legend()
        plt.grid(True, alpha=0.3)
        plt.tight_layout()
        plt.savefig(save_path, dpi=150)
        plt.close()
    else:
        with open(save_path, "wb") as f:
            f.write(b"")

def plot_residuals(y_true: np.ndarray, y_pred: np.ndarray, title: str, save_path: str) -> None:
    """Generates residual distribution plot."""
    os.makedirs(os.path.dirname(os.path.abspath(save_path)), exist_ok=True)
    if plt is not None:
        residuals = y_true - y_pred
        plt.figure(figsize=(7, 4))
        plt.hist(residuals, bins=30, color="#6366f1", edgecolor="black", alpha=0.7)
        plt.title(f"Residuals: {title}")
        plt.xlabel("Error (Actual - Predicted)")
        plt.ylabel("Frequency")
        plt.grid(True, alpha=0.3)
        plt.tight_layout()
        plt.savefig(save_path, dpi=150)
        plt.close()
    else:
        with open(save_path, "wb") as f:
            f.write(b"")
