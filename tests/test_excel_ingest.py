"""Acceptance tests for Excel ingestion and battery degradation simulation."""
from io import BytesIO
from pathlib import Path

import openpyxl
import pandas as pd
import pytest

from api.app import create_app
from src.data.excel_ingest import (
    CANONICAL_COLUMNS,
    format_vehicle_id,
    locate_target_sheet,
    parse_excel_workbook,
)

EXCEL_FILE_PATH = Path("data/raw/ev_battery_degradation_1.xlsx")


@pytest.fixture
def client():
    app = create_app({"TESTING": True})
    with app.test_client() as client:
        yield client


def test_format_vehicle_id():
    """Verify corrupted vehicle IDs are preserved as strings."""
    assert format_vehicle_id("8.462e+306") == "8.462e+306"
    assert format_vehicle_id(8.462e306) == "8.462e+306"
    assert format_vehicle_id("2.152e+42") == "2.152e+42"
    assert format_vehicle_id(2.152e42) == "2.152e+42"
    assert format_vehicle_id("41395000000000") == "41395000000000"
    assert format_vehicle_id(41395000000000) == "41395000000000"
    assert format_vehicle_id("6998512") == "6998512"
    assert format_vehicle_id(6998512) == "6998512"
    assert format_vehicle_id("1.145e-06") == "1.145e-06"
    assert format_vehicle_id("1fb46ae8") == "1fb46ae8"
    assert format_vehicle_id(None) == ""


def test_parse_provided_excel_file():
    """AC: Uploading provided ev_battery_degradation_1.xlsx parses all valid rows and skips blanks."""
    assert EXCEL_FILE_PATH.is_file(), f"File not found: {EXCEL_FILE_PATH}"
    df = parse_excel_workbook(EXCEL_FILE_PATH)

    # Expect roughly 400+ rows; provided file contains exactly 599 valid rows
    assert len(df) >= 400
    assert len(df) == 599

    # All 13 columns present in exact canonical casing
    assert list(df.columns) == CANONICAL_COLUMNS

    # AC: Corrupted Vehicle_IDs (scientific-notation strings) preserved as strings
    vids = df["Vehicle_ID"].tolist()
    assert "8.462e+306" in vids
    assert "2.152e+42" in vids
    assert "7.945e+181" in vids
    assert "6998512" in vids
    assert "41395000000000" in vids

    # AC: Negative and high temperatures accepted
    temps = df["Avg_Temperature_C"]
    assert (temps < 0).any(), "Should accept negative temperatures"
    assert temps.min() <= -12.0
    assert (temps > 45.0).any(), "Should accept high temperatures"
    assert temps.max() >= 51.0

    # AC: SoH = 100 rows accepted
    soh_100_rows = df[df["SoH_Percent"] == 100.0]
    assert len(soh_100_rows) > 0, "Should contain rows with SoH == 100"

    # Fast charge ratio boundary values
    fc = df["Fast_Charge_Ratio"]
    assert (fc == 0.0).any() or (fc <= 0.05).any()
    assert (fc == 1.0).any() or (fc >= 0.99).any()


def test_sheet_lookup_and_fallback():
    """AC: Locates sheet 'ev_battery_degradation_v1' or falls back to sheet index 1."""
    assert locate_target_sheet(["ev_battery_degradation_v1"]) == "ev_battery_degradation_v1"
    assert locate_target_sheet(["EV_BATTERY_DEGRADATION_V1"]) == "EV_BATTERY_DEGRADATION_V1"
    assert locate_target_sheet(["Sheet0", "ev_battery_degradation_v1"]) == "ev_battery_degradation_v1"
    # Fallback to index 1 (second sheet when multiple)
    assert locate_target_sheet(["Cover", "DataSheet"]) == "DataSheet"
    # Fallback to index 0 when only 1 sheet
    assert locate_target_sheet(["OnlyOneSheet"]) == "OnlyOneSheet"


def test_missing_required_column_returns_user_error(client):
    """AC: Missing required column returns user-facing error listing missing columns, not stack trace."""
    # Create an in-memory workbook missing 'Battery_Status' and 'SoH_Percent'
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "ev_battery_degradation_v1"
    ws.append([
        "Vehicle_ID",
        "Car_Model",
        "Battery_Type",
        "Battery_Capacity_kWh",
        "Vehicle_Age_Months",
        "Total_Charging_Cycles",
        "Avg_Temperature_C",
        "Fast_Charge_Ratio",
        "Avg_Discharge_Rate_C",
        "Driving_Style",
        "Internal_Resistance_Ohm",
        # Missing SoH_Percent and Battery_Status
    ])
    ws.append([
        "veh-001", "Tesla Model 3", "NMC", 75, 20, 200, 22.0, 0.4, 1.2, "Moderate", 0.03
    ])

    buf = BytesIO()
    wb.save(buf)
    buf.seek(0)

    # Test direct parser
    with pytest.raises(ValueError) as exc_info:
        parse_excel_workbook(buf)
    err_msg = str(exc_info.value)
    assert "Missing required column(s)" in err_msg
    assert "SoH_Percent" in err_msg
    assert "Battery_Status" in err_msg

    # Test via API endpoint
    buf.seek(0)
    res = client.post(
        "/predict/battery-dataset",
        data={"file": (buf, "missing_columns.xlsx")},
        content_type="multipart/form-data",
    )
    assert res.status_code == 400
    data = res.get_json()
    assert "error" in data
    assert "Missing required column(s)" in data["error"]
    assert "SoH_Percent" in data["error"]


def test_end_to_end_simulation_and_contract(client):
    """AC: End-to-end simulation returns per-vehicle results contract and summary metrics."""
    with open(EXCEL_FILE_PATH, "rb") as f:
        file_bytes = f.read()

    res = client.post(
        "/predict/battery-dataset",
        data={"file": (BytesIO(file_bytes), "ev_battery_degradation_1.xlsx")},
        content_type="multipart/form-data",
    )
    assert res.status_code == 200
    data = res.get_json()

    # Success state message
    assert "Parsed 599 rows, simulated 599 vehicles." in data["message"]
    assert data["parsed_rows"] == 599
    assert data["simulated_vehicles"] == 599
    assert data["record_count"] == 599

    # Per-vehicle results contract
    predictions = data["predictions"]
    assert len(predictions) == 599
    first = predictions[0]

    required_per_vehicle_fields = [
        "Vehicle_ID",
        "Car_Model",
        "Battery_Type",
        "Input_SoH_Percent",
        "Predicted_SoH_Percent",
        "Degradation_Delta",
        "Battery_Status",
    ]
    for field in required_per_vehicle_fields:
        assert field in first, f"Missing required per-vehicle field: {field}"

    assert first["Vehicle_ID"] == "1fb46ae8"
    assert first["Car_Model"] == "Tesla Model 3"
    assert first["Battery_Type"] == "NMC"
    assert first["Input_SoH_Percent"] == 94.6
    assert isinstance(first["Predicted_SoH_Percent"], (int, float))
    assert isinstance(first["Degradation_Delta"], (int, float))
    assert first["Battery_Status"] == "Healthy"

    # Corrupted ID vehicle in predictions
    corrupted_row = next(r for r in predictions if r["Vehicle_ID"] == "8.462e+306")
    assert corrupted_row["Vehicle_ID"] == "8.462e+306"

    # Aggregate summary metrics
    summary = data["summary"]
    assert "fleet_mean_soh" in summary
    assert "median_degradation" in summary
    assert "count_by_battery_type" in summary
    assert "count_by_battery_status" in summary
    assert "worst_vehicle" in summary
    assert "best_vehicle" in summary

    assert summary["fleet_mean_soh"] > 80.0
    assert summary["median_degradation"] > 0.0
    assert "NMC" in summary["count_by_battery_type"]
    assert "LFP" in summary["count_by_battery_type"]
    assert "Healthy" in summary["count_by_battery_status"]

    assert summary["worst_vehicle"]["Predicted_SoH_Percent"] <= summary["best_vehicle"]["Predicted_SoH_Percent"]
    assert summary["worst_vehicle"]["Vehicle_ID"]
    assert summary["best_vehicle"]["Vehicle_ID"]


def test_simulation_idempotence(client):
    """AC: Running the simulation twice on the same file is idempotent."""
    with open(EXCEL_FILE_PATH, "rb") as f:
        file_bytes = f.read()

    res1 = client.post(
        "/predict/battery-dataset",
        data={"file": (BytesIO(file_bytes), "ev_battery_degradation_1.xlsx")},
        content_type="multipart/form-data",
    )
    res2 = client.post(
        "/predict/battery-dataset",
        data={"file": (BytesIO(file_bytes), "ev_battery_degradation_1.xlsx")},
        content_type="multipart/form-data",
    )

    assert res1.status_code == 200
    assert res2.status_code == 200
    data1 = res1.get_json()
    data2 = res2.get_json()

    assert data1["summary"]["fleet_mean_soh"] == data2["summary"]["fleet_mean_soh"]
    assert data1["summary"]["median_degradation"] == data2["summary"]["median_degradation"]
    assert data1["predictions"][0]["Predicted_SoH_Percent"] == data2["predictions"][0]["Predicted_SoH_Percent"]
    assert data1["predictions"][-1]["Predicted_SoH_Percent"] == data2["predictions"][-1]["Predicted_SoH_Percent"]

