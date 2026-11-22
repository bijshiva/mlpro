# VoltMind 12-Week Milestone & Team Plan

## Team Work Breakdown
| Member | Responsibilities | Key Files |
|---|---|---|
| **Member A** | Data Loaders, Cleaning, EDA, Splits | `src/data/*`, `src/preprocessing/*`, `notebooks/01-03` |
| **Member B** | Demand M1 Features, 3 Models, Tuning | `src/features/demand_features.py`, `src/models/demand/*`, `notebooks/04` |
| **Member C** | Battery M2 SOH, M3 Anomaly, SHAP | `src/features/battery_features.py`, `src/models/soh/*`, `src/models/anomaly/*`, `src/explainability/*`, `notebooks/05-07` |
| **Member D** | Platform API, DB, Frontend, Tests, CI | `api/*`, `frontend/*`, `tests/*`, `docker-compose.yml` |

## 12-Week Roadmap
- **Weeks 1–2**: Datasets downloaded, EDA notebooks done, requirements.txt frozen.
- **Week 3**: Preprocessing pipeline + processed parquet files.
- **Weeks 4–5**: M1 trained (RF + XGB) + metrics logged.
- **Week 6**: M1 LSTM + comparison + LSTM notebook.
- **Weeks 7–8**: M2 SOH models trained + RUL target + comparison.
- **Week 9**: M3 anomaly models + threshold tuning.
- **Week 10**: SHAP explanations + plots saved.
- **Week 11**: Flask API + endpoints tested + DB logging.
- **Week 12**: React dashboard + end-to-end demo + docs.
