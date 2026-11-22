# VoltMind System Architecture

## Overview
VoltMind provides end-to-end intelligence for Electric Vehicle (EV) charging operators and fleet managers. The system bridges operational demand forecasting with electro-chemical battery state-of-health estimation and anomaly monitoring.

```
┌──────────────────────────────────────────────────────────────────────┐
│                         VOLTMIND SYSTEM                              │
│                                                                      │
│  ┌────────────┐    ┌──────────────┐    ┌────────────────────────┐   │
│  │  RAW DATA  │───▶│ PREPROCESSING│───▶│  FEATURE ENGINEERING   │   │
│  │  (NASA,    │    │  PIPELINE    │    │  (lags, rolling stats, │   │
│  │   CALCE,   │    │ (clean,      │    │   cyclical encoding)   │   │
│  │   EVCS)    │    │  impute,     │    └───────────┬────────────┘   │
│  └────────────┘    │  outliers)   │                │                │
│                    └──────────────┘                │                │
│                                                    ▼                │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    TRAINING LAYER                            │   │
│  │                                                              │   │
│  │  MODULE 1              MODULE 2              MODULE 3        │   │
│  │  Demand Forecast       Battery SOH           Anomaly Detect  │   │
│  │  ┌────────────┐        ┌────────────┐        ┌────────────┐  │   │
│  │  │ RandomForest│        │ RandomForest│        │ Isolation  │  │   │
│  │  │ XGBoost    │        │ XGBoost    │        │ Forest     │  │   │
│  │  │ LSTM       │        │ SVR        │        │ OneClassSVM│  │   │
│  │  └─────┬──────┘        └─────┬──────┘        └─────┬──────┘  │   │
│  │        │                     │                     │         │   │
│  │        ▼                     ▼                     ▼         │   │
│  │  Model Registry (joblib + metadata JSON)                     │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                    │                │
│                                                    ▼                │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │              EXPLAINABILITY LAYER (SHAP)                     │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                    │                │
│                                                    ▼                │
│  ┌───────────────────────────┐    ┌────────────────────────────┐   │
│  │   BACKEND API (Flask)      │◀──▶│  DB (SQLite / SQLAlchemy)  │   │
│  │   /predict/demand          │    │  predictions, logs,        │   │
│  │   /predict/soh             │    │  model metadata, sessions  │   │
│  │   /anomaly/check           │    └────────────────────────────┘   │
│  │   /models/compare          │                                     │
│  │   /explain/shap            │                                     │
│  └───────────┬───────────────┘                                     │
│              │                                                      │
│              ▼                                                      │
│  ┌───────────────────────────┐                                     │
│  │   FRONTEND (React + Vite)  │                                     │
│  │   Dashboard · Charts ·     │                                     │
│  │   Simulator · Model Compare│                                     │
│  └───────────────────────────┘                                     │
└──────────────────────────────────────────────────────────────────────┘
```

## Data Ingestion & Engineering
- **M1 (Demand)**: Lagged values (1h, 2h, 3h, 6h, 12h, 24h), rolling window statistics (mean, std), cyclical sine/cosine transforms for hour and day-of-week.
- **M2 (Battery SOH)**: Incremental capacity analysis ($dQ/dV$), capacity fade slope, RUL thresholding.
- **M3 (Anomaly)**: Rolling variance and deviation features across high-frequency voltage and temperature sequences.
