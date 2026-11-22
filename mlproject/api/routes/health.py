"""Health check endpoint."""
from flask import Blueprint, jsonify

health_bp = Blueprint("health", __name__)

@health_bp.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "service": "VoltMind API",
        "version": "1.0.0",
        "modules": {
            "demand_forecasting": True,
            "battery_soh": True,
            "anomaly_detection": True,
            "shap_explainability": True
        }
    }), 200
