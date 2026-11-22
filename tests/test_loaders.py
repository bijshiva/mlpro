"""Unit tests for data loaders and validators."""
import pytest
import pandas as pd
from src.data.loaders import load_processed, load_evcs, load_nasa
from src.data.validators import validate_demand_schema, validate_soh_schema

def test_load_processed_demand():
    df = load_processed("demand_train")
    assert isinstance(df, pd.DataFrame)
    assert not df.empty
    assert "kwh_demand" in df.columns

def test_load_processed_soh():
    df = load_processed("soh_train")
    assert isinstance(df, pd.DataFrame)
    assert not df.empty
    assert "soh_percent" in df.columns

def test_validate_demand_schema():
    df_valid = pd.DataFrame({"hour": [10], "temperature": [24.0], "kwh_demand": [35.0]})
    assert validate_demand_schema(df_valid) is True
    
    df_invalid = pd.DataFrame({"other_col": [1]})
    assert validate_demand_schema(df_invalid) is False
