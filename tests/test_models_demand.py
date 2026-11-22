"""Unit tests for demand forecasting models."""
import numpy as np
import pandas as pd
from src.models.demand.rf_demand import RFDemandModel
from src.models.demand.xgb_demand import XGBDemandModel
from src.models.demand.lstm_demand import LSTMDemandModel

def test_rf_demand_model():
    X = pd.DataFrame({"f1": [1, 2, 3, 4, 5], "f2": [10, 20, 30, 40, 50]})
    y = np.array([15, 25, 35, 45, 55])
    model = RFDemandModel()
    model.fit(X, y)
    preds = model.predict(X)
    assert len(preds) == 5
    assert model.is_fitted is True

def test_xgb_demand_model():
    X = pd.DataFrame({"f1": [1, 2, 3], "f2": [10, 20, 30]})
    y = np.array([15, 25, 35])
    model = XGBDemandModel()
    model.fit(X, y)
    preds = model.predict(X)
    assert len(preds) == 3

def test_lstm_demand_model():
    model = LSTMDemandModel()
    preds = model.predict(np.zeros((5, 10)))
    assert len(preds) == 5
