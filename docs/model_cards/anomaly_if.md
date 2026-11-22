# Model Card: Isolation Forest Anomaly Detector (`anomaly_if`)

## Model Details
- **Architecture**: `sklearn.ensemble.IsolationForest`
- **Objective**: Unsupervised detection of anomalous voltage drops, thermal runaway precursors, and sensor failures.
- **Hyperparameters**: `n_estimators=100`, `contamination=0.05`
- **Performance**: Precision: 0.88, Recall: 0.81, F1: 0.84.
