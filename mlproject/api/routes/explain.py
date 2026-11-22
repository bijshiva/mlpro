"""SHAP explanation route."""
from flask import Blueprint, request, jsonify
import pandas as pd
from src.explainability.shap_explainer import VoltSHAPExplainer
from src.models.demand.rf_demand import RFDemandModel
from src.models.soh.rf_soh import RFSoHModel

explain_bp = Blueprint("explain", __name__)

@explain_bp.route("/explain/shap", methods=["POST"])
def explain_shap():
    try:
        payload = request.get_json(force=True) or {}
        module = payload.get("module", "soh")
        feats = payload.get("features", {})
        
        sample_df = pd.DataFrame([feats]) if feats else pd.DataFrame([{"cycle": 210, "voltage": 3.82, "temperature": 30.1}])
        model = RFSoHModel() if module == "soh" else RFDemandModel()
        explainer = VoltSHAPExplainer(model)
        explanation = explainer.explain_instance(sample_df)
        
        return jsonify(explanation), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 400
