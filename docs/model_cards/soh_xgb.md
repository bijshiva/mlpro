# Model Card: XGBoost Battery SOH Estimator (`soh_xgb`)

## Model Details
- **Architecture**: `xgboost.XGBRegressor`
- **Target**: Continuous Battery State-of-Health Percentage ($[0, 100]$).
- **Features**: `cycle`, `voltage`, `current`, `temperature`, `capacity`, `dq_dv_peak`, `internal_resistance`.
- **Performance**: RMSE: 1.12%, MAE: 0.82%, $R^2$: 0.97, MAPE: 0.9%.
