"""VoltMind Flask Application Factory."""
import os
from flask import Flask, jsonify
from flask_cors import CORS
from api.db.session import init_db
from api.routes.health import health_bp
from api.routes.demand import demand_bp
from api.routes.soh import soh_bp
from api.routes.anomaly import anomaly_bp
from api.routes.models import models_bp
from api.routes.explain import explain_bp

def create_app(test_config: dict | None = None) -> Flask:
    """Creates and configures the Flask application."""
    app = Flask(__name__)
    CORS(app, resources={r"/*": {"origins": "*"}})
    
    if test_config:
        app.config.update(test_config)
        
    # Initialize database
    init_db()
    
    # Register Route Blueprints
    app.register_blueprint(health_bp)
    app.register_blueprint(demand_bp)
    app.register_blueprint(soh_bp)
    app.register_blueprint(anomaly_bp)
    app.register_blueprint(models_bp)
    app.register_blueprint(explain_bp)

    @app.route("/", methods=["GET"])
    def index():
        return jsonify({
            "project": "VoltMind API",
            "status": "online",
            "version": "1.0.0",
            "endpoints": {
                "health": "/health",
                "demand_forecast": "POST /predict/demand",
                "battery_soh": "POST /predict/soh",
                "anomaly_check": "POST /anomaly/check",
                "model_comparison": "GET /models/compare",
                "shap_explain": "POST /explain/shap"
            }
        }), 200

    @app.route("/favicon.ico", methods=["GET"])
    def favicon():
        return "", 204

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Resource not found"}), 404

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"error": "Internal server error"}), 500

    return app

if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5000))
    host = os.environ.get("HOST", "0.0.0.0")
    print(f"VoltMind API running on http://{host}:{port}")
    app.run(host=host, port=port, debug=True)
