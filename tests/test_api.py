"""Integration tests for Flask API endpoints."""
from io import BytesIO

import pandas as pd
import pytest
from api.app import create_app

@pytest.fixture
def client():
    app = create_app({"TESTING": True})
    with app.test_client() as client:
        yield client

def test_index_endpoint(client):
    res = client.get("/")
    assert res.status_code == 200
    data = res.get_json()
    assert data["project"] == "VoltMind API"
    assert data["status"] == "online"

def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"
    assert data["modules"]["demand_forecasting"] is True

def test_predict_demand(client):
    payload = {
        "hour": 14,
        "day_of_week": 3,
        "station_id": "S01",
        "temperature": 28.5,
        "lag_1h": 12.4,
        "model": "xgboost"
    }
    res = client.post("/predict/demand", json=payload)
    assert res.status_code == 200
    data = res.get_json()
    assert "forecast_kwh" in data
    assert "peak_flag" in data
    assert data["model"] == "xgboost"

def test_predict_soh(client):
    payload = {
        "cycle": 210,
        "voltage": 3.82,
        "current": -1.5,
        "temperature": 30.1,
        "capacity": 1.62,
        "model": "xgboost"
    }
    res = client.post("/predict/soh", json=payload)
    assert res.status_code == 200
    data = res.get_json()
    assert "soh_percent" in data
    assert "rul_cycles" in data

def test_simulate_battery_degradation(client):
    payload = {
        "car_model": "Tesla Model 3",
        "battery_type": "NMC",
        "battery_capacity_kwh": 75,
        "vehicle_age_months": 41,
        "charging_cycles": 390,
        "average_temperature_c": 21.5,
        "fast_charge_ratio": 0.51,
        "average_discharge_rate_c": 2.22,
        "internal_resistance_ohm": 0.0362,
        "driving_style": "Aggressive",
        "additional_cycles": 100,
    }
    res = client.post("/simulate/battery", json=payload)

    assert res.status_code == 200
    data = res.get_json()
    assert data["dataset_records"] == 599
    assert data["trajectory"][0]["cycle"] == 390
    assert data["trajectory"][-1]["cycle"] == 490
    assert data["projected_soh_percent"] == data["trajectory"][-1]["soh_percent"]
    assert data["conclusion"]["status"]
    assert "does not predict end-of-life" in data["limitation"]

    later_cycle_payload = {**payload, "charging_cycles": 490, "additional_cycles": 20}
    later_cycle_res = client.post("/simulate/battery", json=later_cycle_payload)
    assert later_cycle_res.status_code == 200
    assert later_cycle_res.get_json()["starting_soh_percent"] != data["starting_soh_percent"]

def test_battery_simulation_rejects_cycles_beyond_dataset(client):
    payload = {
        "car_model": "Tesla Model 3",
        "battery_type": "NMC",
        "battery_capacity_kwh": 75,
        "vehicle_age_months": 41,
        "charging_cycles": 1400,
        "average_temperature_c": 21.5,
        "fast_charge_ratio": 0.51,
        "average_discharge_rate_c": 2.22,
        "internal_resistance_ohm": 0.0362,
        "driving_style": "Aggressive",
        "additional_cycles": 100,
    }
    res = client.post("/simulate/battery", json=payload)

    assert res.status_code == 400
    assert "exceeds the dataset maximum" in res.get_json()["error"]

@pytest.mark.parametrize("extension", ["csv", "xlsx"])
def test_predict_uploaded_battery_dataset(client, extension):
    rows = pd.DataFrame(
        [
            {
                "Vehicle_ID": "test-001",
                "Car_Model": "Tesla Model 3",
                "Battery_Type": "NMC",
                "Battery_Capacity_kWh": 75,
                "Vehicle_Age_Months": 41,
                "Total_Charging_Cycles": 390,
                "Avg_Temperature_C": 21.5,
                "Fast_Charge_Ratio": 0.51,
                "Avg_Discharge_Rate_C": 2.22,
                "Driving_Style": "Aggressive",
                "Internal_Resistance_Ohm": 0.0362,
                "SoH_Percent": 99.0,
                "Battery_Status": "Healthy",
            }
        ]
    )
    if extension == "csv":
        uploaded_file = BytesIO(rows.to_csv(index=False).encode("utf-8"))
    else:
        uploaded_file = BytesIO()
        rows.to_excel(uploaded_file, index=False)
        uploaded_file.seek(0)
    res = client.post(
        "/predict/battery-dataset",
        data={"file": (uploaded_file, f"battery-input.{extension}")},
        content_type="multipart/form-data",
    )

    assert res.status_code == 200
    data = res.get_json()
    assert data["record_count"] == 1
    assert data["predictions"][0]["vehicle_id"] == "test-001"
    assert data["predictions"][0]["observed_soh_percent"] == 99.0
    assert data["predictions"][0]["predicted_soh_percent"] != 99.0
    assert data["predictions"][0]["health_status"] == "Monitor"
    status_counts = data["summary"]
    assert (
        status_counts["healthy_estimate_count"]
        + status_counts["monitor_count"]
        + status_counts["inspection_advised_count"]
        == 1
    )

def test_uploaded_battery_dataset_rejects_missing_features(client):
    csv_file = BytesIO(b"Vehicle_ID,SoH_Percent\nincomplete-001,90\n")
    res = client.post(
        "/predict/battery-dataset",
        data={"file": (csv_file, "incomplete.csv")},
        content_type="multipart/form-data",
    )

    assert res.status_code == 400
    assert "Missing required columns" in res.get_json()["error"]

def test_predict_pasted_battery_dataset_with_tab_separated_rows(client):
    pasted_data = (
        "Vehicle_ID\tCar_Model\tBattery_Type\tBattery_Capacity_kWh\t"
        "Vehicle_Age_Months\tTotal_Charging_Cycles\tAvg_Temperature_C\t"
        "Fast_Charge_Ratio\tAvg_Discharge_Rate_C\tInternal_Resistance_Ohm\tDriving_Style\n"
        "paste-001\tTesla Model 3\tNMC\t75\t41\t390\t21.5\t0.51\t2.22\t0.0362\tAggressive\n"
        "paste-002\tHyundai Ioniq 5\tNMC\t72.6\t27\t225\t20\t0.35\t2.5\t0.0265\tModerate"
    )
    res = client.post("/predict/battery-pasted-data", json={"data": pasted_data})

    assert res.status_code == 200
    data = res.get_json()
    assert data["source_name"] == "Pasted dataset"
    assert data["record_count"] == 2
    assert [row["vehicle_id"] for row in data["predictions"]] == ["paste-001", "paste-002"]

def test_predict_pasted_battery_dataset_requires_a_table(client):
    res = client.post("/predict/battery-pasted-data", json={"data": "   "})

    assert res.status_code == 400
    assert "header row" in res.get_json()["error"]

def test_anomaly_check(client):
    payload = {
        "voltage_seq": [3.8, 3.81, 3.82, 3.79],
        "model": "isolation_forest"
    }
    res = client.post("/anomaly/check", json=payload)
    assert res.status_code == 200
    data = res.get_json()
    assert "is_anomaly" in data
    assert "score" in data

def test_models_compare(client):
    res = client.get("/models/compare")
    assert res.status_code == 200
    data = res.get_json()
    assert "demand" in data
    assert "soh" in data
    assert "anomaly" in data

def test_explain_shap(client):
    payload = {
        "module": "soh",
        "features": {"cycle": 210, "voltage": 3.82, "temperature": 30.1}
    }
    res = client.post("/explain/shap", json=payload)
    assert res.status_code == 200
    data = res.get_json()
    assert "base_value" in data
    assert "contributions" in data
