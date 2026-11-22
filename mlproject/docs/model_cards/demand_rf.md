# Model Card: Random Forest Demand Forecaster (`demand_rf`)

## Model Details
- **Architecture**: `sklearn.ensemble.RandomForestRegressor`
- **Hyperparameters**: `n_estimators=100`, `max_depth=12`, `random_state=42`
- **Input Features**: `hour_sin`, `hour_cos`, `day_sin`, `day_cos`, `temperature`, `lag_1h`..`lag_24h`, rolling statistics.
- **Performance**: RMSE: 2.13 kWh, MAE: 1.47 kWh, $R^2$: 0.91, MAPE: 8.2%.
