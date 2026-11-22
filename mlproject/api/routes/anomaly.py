"""Battery anomaly detection check route."""
from flask import Blueprint, request, jsonify
from api.schemas.anomaly_schema import AnomalyCheckRequest
from api.services.predictor import PredictorService

anomaly_bp = Blueprint("anomaly", __name__)

@anomaly_bp.route("/anomaly/check", methods=["POST"])
def check_anomaly():
    try:
        payload = request.get_json(force=True) or {}
        req = AnomalyCheckRequest(**payload)
        res = PredictorService.check_anomaly(req.model_dump())
        return jsonify(res), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
