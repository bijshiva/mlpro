"""Battery SOH and RUL prediction route."""
from flask import Blueprint, request, jsonify
from api.schemas.soh_schema import SoHPredictionRequest
from api.services.predictor import PredictorService

soh_bp = Blueprint("soh", __name__)

@soh_bp.route("/predict/soh", methods=["POST"])
def predict_soh():
    try:
        payload = request.get_json(force=True) or {}
        req = SoHPredictionRequest(**payload)
        res = PredictorService.predict_soh(req.model_dump())
        return jsonify(res), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
