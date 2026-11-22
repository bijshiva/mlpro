"""Unit tests for battery SOH models."""
import numpy as np
import pandas as pd
from src.models.soh.rf_soh import RFSoHModel
from src.models.soh.xgb_soh import XGBSoHModel
from src.models.soh.svr_soh import SVRSoHModel

def test_soh_models():
    X = pd.DataFrame({"cycle": [10, 20, 30], "voltage": [3.8, 3.7, 3.6]})
    y = np.array([98.0, 95.0, 92.0])
    
    rf = RFSoHModel().fit(X, y)
    assert len(rf.predict(X)) == 3
    
    xgb = XGBSoHModel().fit(X, y)
    assert len(xgb.predict(X)) == 3
    
    svr = SVRSoHModel().fit(X, y)
    assert len(svr.predict(X)) == 3
