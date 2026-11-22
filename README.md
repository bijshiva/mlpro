# VoltMind — Intelligent EV Charging Demand Forecasting & Battery SOH Prediction

VoltMind is an end-to-end Machine Learning system developed for EV charging infrastructure optimization and battery diagnostic analytics. It combines three core ML modules:
1. **Module 1 (M1): EV Charging Demand Forecasting** (Random Forest, XGBoost, LSTM sequence forecasting).
2. **Module 2 (M2): Battery State-of-Health (SOH) & RUL Estimation** (Random Forest, XGBoost, Support Vector Regression on NASA/CALCE battery cycling datasets).
3. **Module 3 (M3): Battery Telemetry Anomaly Detection** (Isolation Forest, One-Class SVM).
4. **Cross-Cutting: SHAP Model Explainability & Interactive Dashboard** (Flask REST API + React Vite Dashboard with Recharts).
5. **Battery Degradation Simulation:** Scenario-based SOH estimates trained from `data/raw/ev_battery_degradation_1.xlsx`.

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

### Paste a Battery Dataset for SOH Predictions
Open **Live Simulator → Paste Dataset**, copy the header row and battery records
from a spreadsheet, and paste the complete table into the text box. Excel's
tab-separated clipboard data and comma-separated CSV text are supported. Include
the required battery feature columns shown in the tab; predictions are returned
for every pasted row.

### 5. Running Tests
```bash
pytest tests/ -v
# Or:
make test
```

---

## EV Battery Degradation Simulation & Excel Workbook Ingestion

### How to Upload
- **Web UI:** Navigate to **Live Simulator → Battery Degradation Simulation**. Drag and drop or browse for an Excel workbook (`.xlsx`, `.xls`) or CSV file, then click **Ingest Workbook & Run Simulation**.
- **REST API:** Send a `POST` request to `/predict/battery-dataset` with `multipart/form-data` containing the file under key `file`.

### Expected Schema & File Format
- **Worksheet:** Locates sheet named `ev_battery_degradation_v1` (case-insensitive). If missing, falls back to sheet index 1.
- **13 Required Columns (case-insensitive match, whitespace trimmed):**
  1. `Vehicle_ID`: Alphanumeric string identifier. Corrupted values in scientific notation (e.g. `"8.462e+306"`, `"2.152e+42"`, `"41395000000000"`, `"6998512"`, `"1.145e-06"`) are preserved as strings and never coerced to numbers.
  2. `Car_Model`: Categorical model name (e.g. Tesla Model 3, Ford Mustang Mach-E, Hyundai Ioniq 5, Wuling Air EV, BYD Atto 3).
  3. `Battery_Type`: Chemistry identifier (`NMC` | `LFP`).
  4. `Battery_Capacity_kWh`: Nominal battery capacity in kWh (numeric).
  5. `Vehicle_Age_Months`: Age of vehicle in months (integer).
  6. `Total_Charging_Cycles`: Accumulated charge cycle count (integer).
  7. `Avg_Temperature_C`: Operating temperature in °C (numeric; negative e.g. -12.9°C and elevated e.g. 51.4°C supported).
  8. `Fast_Charge_Ratio`: Ratio of fast charging (numeric 0.0 – 1.0; 0 and 1 accepted).
  9. `Avg_Discharge_Rate_C`: Mean discharge rate in C-rate (numeric).
  10. `Driving_Style`: Driving profile (`Aggressive` | `Moderate` | `Conservative`).
  11. `Internal_Resistance_Ohm`: Internal cell impedance in Ohms (numeric).
  12. `SoH_Percent`: Measured / baseline State-of-Health 0–100% (numeric; exactly 100 accepted).
  13. `Battery_Status`: Operational status string (e.g. `"Healthy"`).

### Data Cleansing & Robustness
- **Trailing & Empty Rows:** Fully-empty rows and rows where all key numeric fields are null are automatically skipped.
- **Safe Numeric Coercion:** Numeric parsing utilizes `pd.to_numeric(errors='coerce')` without raising unhandled crashes.

### Results Contract
- **Per-Vehicle Records:** `Vehicle_ID`, `Car_Model`, `Battery_Type`, `Input_SoH_Percent`, `Predicted_SoH_Percent`, `Degradation_Delta`, `Battery_Status`.
- **Fleet Aggregate Summary:** `fleet_mean_soh`, `median_degradation`, `count_by_battery_type`, `count_by_battery_status`, `worst_vehicle`, `best_vehicle`.
- **Success Notification:** Displays `"Parsed N rows, simulated M vehicles."`

### Error Behavior
- Missing required columns return a user-facing HTTP 400 error detailing the exact missing headers (e.g. `Missing required column(s): Battery_Status`). No 500 stack traces are exposed.
- Corrupted or unreadable workbooks return a descriptive HTTP 400 JSON message.

---

## API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | System and loaded models health check |
| `POST` | `/predict/demand` | Forecast EV charging demand (kWh) and peak indicator |
| `POST` | `/predict/soh` | Predict battery State-of-Health (%) & Remaining Useful Life |
| `POST` | `/simulate/battery` | Estimate battery SOH across additional charge cycles from user-provided vehicle conditions |
| `POST` | `/predict/battery-dataset` | Upload a CSV/XLSX dataset and predict SOH for each vehicle row |
| `POST` | `/predict/battery-pasted-data` | Paste CSV or tab-separated battery rows and predict SOH for every row |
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
