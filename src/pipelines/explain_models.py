"""SHAP Model Interpretability Pipeline."""
import os
import pandas as pd
from src.data.loaders import load_processed
from src.models.demand.rf_demand import RFDemandModel
from src.explainability.shap_explainer import VoltSHAPExplainer
from src.explainability.plots import plot_shap_summary
from src.utils.logger import get_logger

logger = get_logger(__name__)

def run():
    logger.info("Generating SHAP explanations and visual summaries")
    df = load_processed("demand_test")
    features = [c for c in df.columns if c not in ["timestamp", "station_id", "kwh_demand", "peak_flag"]]
    sample = df[features].head(10)
    
    rf = RFDemandModel()
    explainer = VoltSHAPExplainer(rf, feature_names=features)
    explanation = explainer.explain_instance(sample)
    logger.info("Sample SHAP explanation computed: Base value=%s", explanation["base_value"])
    
    plot_shap_summary(None, features, "artifacts/plots/shap_summary.png")
    logger.info("Exported SHAP summary plot to artifacts/plots/shap_summary.png")

if __name__ == "__main__":
    run()
