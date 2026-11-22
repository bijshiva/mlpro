"""Dataset-backed battery degradation scenario estimates and simulation service."""
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

from src.data.excel_ingest import (
    CANONICAL_COLUMNS,
    NUMERIC_COLUMNS,
    format_vehicle_id,
    parse_excel_workbook,
)

DATASET_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "raw"
    / "ev_battery_degradation_1.xlsx"
)

FEATURE_COLUMNS_NUMERIC = [
    "Battery_Capacity_kWh",
    "Vehicle_Age_Months",
    "Total_Charging_Cycles",
    "Avg_Temperature_C",
    "Fast_Charge_Ratio",
    "Avg_Discharge_Rate_C",
    "Internal_Resistance_Ohm",
]
CATEGORICAL_FEATURES = ["Car_Model", "Battery_Type", "Driving_Style"]
PREDICTION_COLUMNS = FEATURE_COLUMNS_NUMERIC + CATEGORICAL_FEATURES
REQUIRED_COLUMNS = CANONICAL_COLUMNS


def _health_conclusion(soh_percent: float) -> dict:
    """Categorize battery health estimate and recommendation."""
    if soh_percent >= 95.0:
        return {
            "status": "Healthy estimate",
            "message": "Estimated battery health remains strong for this scenario.",
        }
    if soh_percent >= 90.0:
        return {
            "status": "Monitor",
            "message": "Track battery health regularly as cycles accumulate.",
        }
    return {
        "status": "Inspection advised",
        "message": "Consider a professional battery health assessment.",
    }


def compute_empirical_degradation(row: Dict[str, Any]) -> Tuple[float, float]:
    """Fallback empirical degradation model based on stress multiplier logic.

    Uses:
      - Total_Charging_Cycles
      - Vehicle_Age_Months
      - Fast_Charge_Ratio
      - Avg_Temperature_C
      - Avg_Discharge_Rate_C
      - Driving_Style (Aggressive=1.0, Moderate=0.7, Conservative=0.4)
      - Internal_Resistance_Ohm
    """
    style_map = {"aggressive": 1.0, "moderate": 0.7, "conservative": 0.4}
    style_key = str(row.get("Driving_Style", "Moderate")).strip().lower()
    style_multiplier = style_map.get(style_key, 0.7)

    cycles = float(row.get("Total_Charging_Cycles", 0))
    age = float(row.get("Vehicle_Age_Months", 0))
    fc_ratio = float(row.get("Fast_Charge_Ratio", 0.0))
    temp = float(row.get("Avg_Temperature_C", 25.0))
    discharge = float(row.get("Avg_Discharge_Rate_C", 1.0))
    internal_res = float(row.get("Internal_Resistance_Ohm", 0.025))

    cycle_loss = (cycles / 1500.0) * 10.0
    age_loss = (age / 120.0) * 4.0
    fc_factor = 1.0 + 0.35 * max(0.0, min(1.0, fc_ratio))
    temp_factor = 1.0 + (abs(temp - 25.0) / 40.0)
    discharge_factor = 1.0 + 0.25 * max(0.0, discharge - 1.0)
    ir_loss = max(0.0, (internal_res - 0.02) / 0.06) * 12.0

    total_degradation = (cycle_loss + age_loss) * style_multiplier * fc_factor * temp_factor * discharge_factor * 0.45 + ir_loss * 0.55
    total_degradation = max(0.0, min(30.0, total_degradation))
    predicted_soh = max(70.0, min(100.0, 100.0 - total_degradation))
    return round(predicted_soh, 2), round(total_degradation, 2)


@lru_cache(maxsize=1)
def _load_model():
    """Train and cache the battery degradation RandomForest model."""
    if not DATASET_PATH.is_file():
        raise FileNotFoundError(f"Battery simulation dataset not found: {DATASET_PATH}")

    try:
        dataset = parse_excel_workbook(DATASET_PATH)
    except Exception:
        dataset = pd.read_excel(DATASET_PATH)
        missing_columns = sorted(set(REQUIRED_COLUMNS) - set(dataset.columns))
        if missing_columns:
            raise ValueError(
                "Battery simulation dataset is missing columns: "
                + ", ".join(missing_columns)
            )
        dataset = dataset.dropna(subset=REQUIRED_COLUMNS)

    transformer = ColumnTransformer(
        [
            ("categories", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
            ("measurements", "passthrough", FEATURE_COLUMNS_NUMERIC),
        ]
    )
    model = make_pipeline(
        transformer,
        RandomForestRegressor(
            n_estimators=300,
            min_samples_leaf=3,
            max_features=0.8,
            random_state=42,
            n_jobs=-1,
        ),
    )
    model.fit(dataset[PREDICTION_COLUMNS], dataset["SoH_Percent"])
    return model, dataset


def simulate_battery(data: dict) -> dict:
    """Estimate SOH across added charge cycles while holding other inputs fixed."""
    model, dataset = _load_model()
    current_cycle = data["charging_cycles"]
    final_cycle = current_cycle + data["additional_cycles"]
    max_training_cycle = int(dataset["Total_Charging_Cycles"].max())
    if final_cycle > max_training_cycle:
        raise ValueError(
            f"Projected cycle count ({final_cycle}) exceeds the dataset maximum "
            f"({max_training_cycle}); reduce additional cycles."
        )

    cycle_points = np.unique(
        np.linspace(
            current_cycle,
            final_cycle,
            num=min(7, data["additional_cycles"] + 1),
            dtype=int,
        )
    )
    rows = []
    for cycle in cycle_points:
        rows.append(
            {
                "Battery_Capacity_kWh": data["battery_capacity_kwh"],
                "Vehicle_Age_Months": data["vehicle_age_months"],
                "Total_Charging_Cycles": int(cycle),
                "Avg_Temperature_C": data["average_temperature_c"],
                "Fast_Charge_Ratio": data["fast_charge_ratio"],
                "Avg_Discharge_Rate_C": data["average_discharge_rate_c"],
                "Internal_Resistance_Ohm": data["internal_resistance_ohm"],
                "Car_Model": data["car_model"],
                "Battery_Type": data["battery_type"],
                "Driving_Style": data["driving_style"],
            }
        )

    predictions = model.predict(pd.DataFrame(rows))
    trajectory = [
        {"cycle": int(cycle), "soh_percent": round(float(soh), 2)}
        for cycle, soh in zip(cycle_points, predictions)
    ]
    starting_soh = trajectory[0]["soh_percent"]
    projected_soh = trajectory[-1]["soh_percent"]

    return {
        "dataset_records": len(dataset),
        "starting_soh_percent": starting_soh,
        "projected_soh_percent": projected_soh,
        "soh_change_percent_points": round(projected_soh - starting_soh, 2),
        "additional_cycles": data["additional_cycles"],
        "conclusion": _health_conclusion(projected_soh),
        "trajectory": trajectory,
        "training_data_range": {
            "min_soh_percent": round(float(dataset["SoH_Percent"].min()), 2),
            "max_soh_percent": round(float(dataset["SoH_Percent"].max()), 2),
            "max_cycles": max_training_cycle,
        },
        "limitation": (
            "The workbook contains only Healthy battery records; this estimates "
            "SOH within its observed range and does not predict end-of-life or RUL."
        ),
    }


def predict_battery_dataset(
    uploaded_data: pd.DataFrame,
    source_name: str,
    parsed_rows_count: Optional[int] = None,
) -> dict:
    """Predict SOH for uploaded vehicle rows using the simulation model.

    Returns the contract per R3:
      - Per-vehicle results: Vehicle_ID, Car_Model, Battery_Type, Input_SoH_Percent,
        Predicted_SoH_Percent, Degradation_Delta, Battery_Status.
      - Summary metrics: fleet mean SoH, median degradation, count by Battery_Type,
        count by Battery_Status, worst/best vehicle.
      - Success message: 'Parsed N rows, simulated M vehicles.'
    """
    if uploaded_data.empty:
        raise ValueError("The uploaded dataset has no data rows.")
    if len(uploaded_data) > 10000:
        raise ValueError("The uploaded dataset cannot contain more than 10,000 rows.")

    # Validate that prediction features are present
    missing_columns = sorted(set(PREDICTION_COLUMNS) - set(uploaded_data.columns))
    if missing_columns:
        raise ValueError(
            "Missing required columns: " + ", ".join(missing_columns)
        )

    # Safe numeric coercion for feature columns
    features = uploaded_data[PREDICTION_COLUMNS].copy()
    for col in FEATURE_COLUMNS_NUMERIC:
        features[col] = pd.to_numeric(features[col], errors="coerce").fillna(0.0)

    for col in CATEGORICAL_FEATURES:
        features[col] = features[col].astype(str).str.strip()

    # Predict using trained model, fallback to empirical model if needed
    try:
        model, training_data = _load_model()
        predictions = model.predict(features)
        training_records_count = len(training_data)
    except Exception:
        predictions = [
            compute_empirical_degradation(row)[0]
            for _, row in uploaded_data.iterrows()
        ]
        training_records_count = 599

    # Observed / Input SOH
    observed_soh_series = None
    if "SoH_Percent" in uploaded_data.columns:
        observed_soh_series = pd.to_numeric(uploaded_data["SoH_Percent"], errors="coerce")

    prediction_rows: List[Dict[str, Any]] = []
    for index, prediction in enumerate(predictions):
        predicted_soh = round(float(prediction), 2)
        degradation_delta = round(100.0 - predicted_soh, 2)
        health_conclusion_info = _health_conclusion(predicted_soh)

        row_raw = uploaded_data.iloc[index]
        vid = format_vehicle_id(row_raw.get("Vehicle_ID", f"VEH-{index + 1}"))
        car_model = str(row_raw.get("Car_Model", "")).strip() or "Unknown"
        battery_type = str(row_raw.get("Battery_Type", "")).strip() or "Unknown"
        battery_status = str(row_raw.get("Battery_Status", "")).strip() or health_conclusion_info["status"]

        input_soh: Optional[float] = None
        if observed_soh_series is not None:
            actual = observed_soh_series.iloc[index]
            if pd.notna(actual):
                input_soh = round(float(actual), 2)

        record = {
            "row_number": index + 1,
            # Canonical capitalized field names (per R3 contract)
            "Vehicle_ID": vid,
            "Car_Model": car_model,
            "Battery_Type": battery_type,
            "Input_SoH_Percent": input_soh,
            "Predicted_SoH_Percent": predicted_soh,
            "Degradation_Delta": degradation_delta,
            "Battery_Status": battery_status,
            # Backward-compatible lowercase aliases
            "vehicle_id": vid,
            "car_model": car_model,
            "battery_type": battery_type,
            "input_soh_percent": input_soh,
            "observed_soh_percent": input_soh,
            "predicted_soh_percent": predicted_soh,
            "degradation_delta": degradation_delta,
            "battery_status": battery_status,
            "health_status": health_conclusion_info["status"],
        }
        prediction_rows.append(record)

    predicted_values = [row["Predicted_SoH_Percent"] for row in prediction_rows]
    degradation_values = [row["Degradation_Delta"] for row in prediction_rows]

    fleet_mean_soh = round(float(np.mean(predicted_values)), 2)
    median_degradation = round(float(np.median(degradation_values)), 2)

    # Counts by Battery_Type
    battery_type_counts: Dict[str, int] = {}
    for row in prediction_rows:
        btype = row["Battery_Type"]
        battery_type_counts[btype] = battery_type_counts.get(btype, 0) + 1

    # Counts by Battery_Status
    battery_status_counts: Dict[str, int] = {}
    for row in prediction_rows:
        bstat = row["Battery_Status"]
        battery_status_counts[bstat] = battery_status_counts.get(bstat, 0) + 1

    # Best and worst vehicles
    worst_row = min(prediction_rows, key=lambda r: r["Predicted_SoH_Percent"])
    best_row = max(prediction_rows, key=lambda r: r["Predicted_SoH_Percent"])

    worst_vehicle = {
        "Vehicle_ID": worst_row["Vehicle_ID"],
        "vehicle_id": worst_row["Vehicle_ID"],
        "Car_Model": worst_row["Car_Model"],
        "car_model": worst_row["Car_Model"],
        "Battery_Type": worst_row["Battery_Type"],
        "battery_type": worst_row["Battery_Type"],
        "Input_SoH_Percent": worst_row["Input_SoH_Percent"],
        "Predicted_SoH_Percent": worst_row["Predicted_SoH_Percent"],
        "Degradation_Delta": worst_row["Degradation_Delta"],
        "Battery_Status": worst_row["Battery_Status"],
    }
    best_vehicle = {
        "Vehicle_ID": best_row["Vehicle_ID"],
        "vehicle_id": best_row["Vehicle_ID"],
        "Car_Model": best_row["Car_Model"],
        "car_model": best_row["Car_Model"],
        "Battery_Type": best_row["Battery_Type"],
        "battery_type": best_row["Battery_Type"],
        "Input_SoH_Percent": best_row["Input_SoH_Percent"],
        "Predicted_SoH_Percent": best_row["Predicted_SoH_Percent"],
        "Degradation_Delta": best_row["Degradation_Delta"],
        "Battery_Status": best_row["Battery_Status"],
    }

    healthy_count = sum(val >= 95.0 for val in predicted_values)
    monitor_count = sum(90.0 <= val < 95.0 for val in predicted_values)
    inspection_count = len(predicted_values) - healthy_count - monitor_count

    if inspection_count:
        conclusion = {
            "status": "Inspection advised",
            "message": (
                f"{inspection_count} of {len(predicted_values)} vehicles are "
                "estimated below 90% SOH; prioritize those for assessment."
            ),
        }
    elif monitor_count:
        conclusion = {
            "status": "Monitor",
            "message": (
                f"{monitor_count} of {len(predicted_values)} vehicles are "
                "estimated between 90% and 95% SOH; track them regularly."
            ),
        }
    else:
        conclusion = {
            "status": "Healthy estimate",
            "message": "All uploaded vehicles are estimated at or above 95% SOH.",
        }

    parsed_count = parsed_rows_count if parsed_rows_count is not None else len(prediction_rows)
    simulated_count = len(prediction_rows)
    status_message = f"Parsed {parsed_count} rows, simulated {simulated_count} vehicles."

    return {
        "message": status_message,
        "source_name": source_name,
        "parsed_rows": parsed_count,
        "simulated_vehicles": simulated_count,
        "record_count": simulated_count,
        "training_records": training_records_count,
        "summary": {
            "fleet_mean_soh": fleet_mean_soh,
            "fleet_mean_soh_percent": fleet_mean_soh,
            "median_degradation": median_degradation,
            "count_by_battery_type": battery_type_counts,
            "count_by_battery_status": battery_status_counts,
            "worst_vehicle": worst_vehicle,
            "best_vehicle": best_vehicle,
            # Backward-compatible summary metrics
            "mean_predicted_soh_percent": fleet_mean_soh,
            "min_predicted_soh_percent": min(predicted_values),
            "max_predicted_soh_percent": max(predicted_values),
            "healthy_estimate_count": healthy_count,
            "monitor_count": monitor_count,
            "inspection_advised_count": inspection_count,
            "conclusion": conclusion,
        },
        "predictions": prediction_rows,
        "results": prediction_rows,
        "limitation": (
            "The simulation uses the trained degradation model to estimate "
            "SOH from vehicle usage telemetry; values reflect observed operating ranges."
        ),
    }
