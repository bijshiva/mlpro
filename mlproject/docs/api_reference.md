# VoltMind REST API Reference

Base URL: `http://localhost:5000`

### 1. `GET /health`
Returns service availability and loaded module flags.

### 2. `POST /predict/demand`
Forecasts charging demand (kWh).
```json
{
  "hour": 14,
  "day_of_week": 3,
  "station_id": "S01",
  "temperature": 28.5,
  "lag_1h": 12.4,
  "model": "xgboost"
}
```
**Response**:
```json
{
  "forecast_kwh": 42.1,
  "peak_flag": true,
  "model": "xgboost",
  "confidence": 0.87
}
```

### 3. `POST /predict/soh`
Estimates battery SOH and RUL.
```json
{
  "cycle": 210,
  "voltage": 3.82,
  "current": -1.5,
  "temperature": 30.1,
  "capacity": 1.62,
  "model": "xgboost"
}
```
**Response**:
```json
{
  "soh_percent": 87.3,
  "rul_cycles": 145,
  "model": "xgboost",
  "degradation_trend": "stable"
}
```

### 4. `POST /anomaly/check`
Scans telemetry sequence for anomalies.
```json
{
  "voltage_seq": [3.8, 3.82, 3.79, 4.3],
  "temp_seq": [25.0, 25.2, 25.1, 42.0],
  "model": "isolation_forest"
}
```
**Response**:
```json
{
  "is_anomaly": true,
  "score": 0.35,
  "reason": "voltage instability or thermal surge"
}
```

### 5. `GET /models/compare`
Returns cross-module benchmarking metrics.

### 6. `POST /explain/shap`
Computes SHAP feature importance for an observation.
```json
{
  "module": "soh",
  "features": {"cycle": 210, "voltage": 3.82, "temperature": 30.1}
}
```
