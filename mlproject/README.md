# VoltMind — Intelligent EV Charging Demand Forecasting & Battery SOH Prediction

VoltMind is an end-to-end Machine Learning system developed for EV charging infrastructure optimization and battery diagnostic analytics. It combines three core ML modules:
1. **Module 1 (M1): EV Charging Demand Forecasting** (Random Forest, XGBoost, LSTM sequence forecasting).
2. **Module 2 (M2): Battery State-of-Health (SOH) & RUL Estimation** (Random Forest, XGBoost, Support Vector Regression on NASA/CALCE battery cycling datasets).
3. **Module 3 (M3): Battery Telemetry Anomaly Detection** (Isolation Forest, One-Class SVM).
4. **Cross-Cutting: SHAP Model Explainability & Interactive Dashboard** (Flask REST API + React Vite Dashboard with Recharts).

---

## System Architecture

```
┌────────────┐    ┌──────────────┐    ┌────────────────────────┐
│  RAW DATA  │───▶│ PREPROCESSING│───▶│  FEATURE ENGINEERING   │
│  (NASA,    │    │  PIPELINE    │    │  (lags, rolling stats, │
│   CALCE,   │    │ (clean,      │    │   cyclical encoding)   │
│   EVCS)    │    │  impute,     │    └───────────┬────────────┘
└────────────┘    │  outliers)   │                │
                  └──────────────┘                │
                                                  ▼
┌─────────────────────────────────────────────────────────────┐
│                    TRAINING LAYER                            │
│  MODULE 1              MODULE 2              MODULE 3        │
│  Demand Forecast       Battery SOH           Anomaly Detect  │
│  [RF, XGB, LSTM]       [RF, XGB, SVR]        [IForest, OCSVM]│
└─────────────────────────────────────────────────────────────┘
                                                  │
                                                  ▼
┌─────────────────────────────────────────────────────────────┐
│              EXPLAINABILITY LAYER (SHAP)                     │
└─────────────────────────────────────────────────────────────┘
                                                  │
                                                  ▼
┌───────────────────────────┐    ┌────────────────────────────┐
│   BACKEND API (Flask)      │◀──▶│  DB (SQLite / SQLAlchemy)  │
│   /predict/demand          │    │  predictions, logs,        │
│   /predict/soh             │    │  model metadata, sessions  │
│   /anomaly/check           │    └────────────────────────────┘
│   /models/compare          │
│   /explain/shap            │
└───────────┬───────────────┘
            │
            ▼
┌───────────────────────────┐
│   FRONTEND (React + Vite) │
│   Dashboard · Analytics · │
│   Battery · Simulator     │
└───────────────────────────┘
```

---

## Quickstart Setup

### 1. Python Environment Setup
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

### 2. Run Data Processing & Model Training
```bash
# Execute training pipelines
python -m src.pipelines.train_demand
python -m src.pipelines.train_soh
python -m src.pipelines.train_anomaly
python -m src.pipelines.run_comparison
python -m src.pipelines.explain_models

# Or use Makefile shortcuts:
make train
```

### 3. Launch the Backend API
```bash
python -m api.app
# Or:
make api
# API runs at http://localhost:5000
```

### 4. Launch the React Frontend
```bash
cd frontend
npm install
npm run dev
# Or from root:
make ui
# UI runs at http://localhost:5173
```

### 5. Running Tests
```bash
pytest tests/ -v
# Or:
make test
```

---

## API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | System and loaded models health check |
| `POST` | `/predict/demand` | Forecast EV charging demand (kWh) and peak indicator |
| `POST` | `/predict/soh` | Predict battery State-of-Health (%) & Remaining Useful Life |
| `POST` | `/anomaly/check` | Analyze telemetry sequence for anomalous behavior |
| `GET` | `/models/compare` | Retrieve comparative benchmark metrics across all models |
| `POST` | `/explain/shap` | Compute SHAP feature contributions for a given observation |

---

## Repository Structure

- `src/` — Modular core library: data loaders, preprocessing, feature engineering, models, evaluation, and pipelines.
- `api/` — Production Flask application with schemas, services, and SQLite logging.
- `frontend/` — Modern React + Vite application with Recharts visualizations.
- `notebooks/` — 7 standardized notebooks matching each development phase.
- `artifacts/` — Saved model binaries, scalers, comparison metrics, and plots.
- `tests/` — Comprehensive test suite covering data, preprocessing, models, and API.
- `docs/` — System architecture, dataset documentation, model cards, and team roadmap.
