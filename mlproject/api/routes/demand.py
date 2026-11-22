"""EV Charging Demand prediction route."""
from flask import Blueprint, request, jsonify
from api.schemas.demand_schema import DemandPredictionRequest
from api.services.predictor import PredictorService

demand_bp = Blueprint("demand", __name__)

@demand_bp.route("/predict/demand", methods=["POST"])
def predict_demand():
    try:
        payload = request.get_json(force=True) or {}
        req = DemandPredictionRequest(**payload)
        res = PredictorService.predict_demand(req.model_dump())
        return jsonify(res), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
