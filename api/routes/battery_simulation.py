"""Battery degradation simulation route."""
import csv
from io import StringIO
from pathlib import Path
from zipfile import BadZipFile

import pandas as pd
from flask import Blueprint, jsonify, request
from openpyxl.utils.exceptions import InvalidFileException
from pydantic import ValidationError
from werkzeug.exceptions import BadRequest

from api.schemas.battery_simulation_schema import BatterySimulationRequest
from api.services.battery_simulator import predict_battery_dataset, simulate_battery
from src.data.excel_ingest import CANONICAL_COLUMN_MAP, format_vehicle_id, parse_excel_workbook

battery_simulation_bp = Blueprint("battery_simulation", __name__)


@battery_simulation_bp.route("/simulate/battery", methods=["POST"])
def simulate_battery_degradation():
    try:
        payload = request.get_json(force=True) or {}
        if not isinstance(payload, dict):
            return jsonify({"error": "Simulation input must be a JSON object."}), 400
        req = BatterySimulationRequest(**payload)
        result = simulate_battery(req.model_dump())
        return jsonify(result), 200
    except (BadRequest, ValidationError, ValueError) as error:
        return jsonify({"error": str(error)}), 400
    except FileNotFoundError as error:
        return jsonify({"error": str(error)}), 503


@battery_simulation_bp.route("/predict/battery-dataset", methods=["POST"])
def predict_uploaded_battery_dataset():
    uploaded_file = request.files.get("file")
    if uploaded_file is None or not uploaded_file.filename:
        return jsonify({"error": "Choose a CSV or XLSX file to upload."}), 400

    filename = Path(uploaded_file.filename).name
    extension = Path(uploaded_file.filename).suffix.lower()
    if extension not in {".csv", ".xlsx", ".xls"}:
        return jsonify({"error": "Only .csv, .xlsx, and .xls files are supported."}), 400

    try:
        if extension in {".xlsx", ".xls"}:
            uploaded_data = parse_excel_workbook(uploaded_file.stream)
        else:
            uploaded_data = pd.read_csv(uploaded_file.stream, dtype=str)
            # Normalize column names case-insensitively
            renamed = {}
            for col in uploaded_data.columns:
                norm = str(col).strip().lower()
                if norm in CANONICAL_COLUMN_MAP:
                    renamed[col] = CANONICAL_COLUMN_MAP[norm]
            uploaded_data = uploaded_data.rename(columns=renamed)
            if "Vehicle_ID" in uploaded_data.columns:
                uploaded_data["Vehicle_ID"] = uploaded_data["Vehicle_ID"].apply(format_vehicle_id)
            if "Battery_Status" not in uploaded_data.columns:
                uploaded_data["Battery_Status"] = "Healthy"
    except (
        BadZipFile,
        InvalidFileException,
        UnicodeDecodeError,
        pd.errors.ParserError,
    ) as error:
        return jsonify({"error": f"Could not read the uploaded dataset: {error}"}), 400
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except Exception as error:
        return jsonify({"error": f"Failed to parse uploaded file: {error}"}), 400

    try:
        result = predict_battery_dataset(
            uploaded_data,
            filename,
            parsed_rows_count=len(uploaded_data),
        )
        return jsonify(result), 200
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except FileNotFoundError as error:
        return jsonify({"error": str(error)}), 503
    except Exception as error:
        return jsonify({"error": f"Simulation failed: {error}"}), 400


@battery_simulation_bp.route("/predict/battery-pasted-data", methods=["POST"])
def predict_pasted_battery_dataset():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), str):
        return jsonify({"error": "Paste your tabular data into the data field."}), 400

    pasted_data = payload["data"].strip()
    if not pasted_data:
        return jsonify({"error": "Paste a header row and at least one data row."}), 400

    try:
        dialect = csv.Sniffer().sniff(pasted_data[:8192], delimiters=",\t;")
        uploaded_data = pd.read_csv(
            StringIO(pasted_data),
            sep=dialect.delimiter,
            skipinitialspace=True,
            dtype=str,
        )
        renamed = {}
        for col in uploaded_data.columns:
            norm = str(col).strip().lower()
            if norm in CANONICAL_COLUMN_MAP:
                renamed[col] = CANONICAL_COLUMN_MAP[norm]
        uploaded_data = uploaded_data.rename(columns=renamed)
        if "Vehicle_ID" in uploaded_data.columns:
            uploaded_data["Vehicle_ID"] = uploaded_data["Vehicle_ID"].apply(format_vehicle_id)
        if "Battery_Status" not in uploaded_data.columns:
            uploaded_data["Battery_Status"] = "Healthy"
    except (csv.Error, pd.errors.ParserError, ValueError) as error:
        return jsonify(
            {"error": f"Could not read the pasted table. Copy the header and data rows: {error}"}
        ), 400

    try:
        result = predict_battery_dataset(
            uploaded_data,
            "Pasted dataset",
            parsed_rows_count=len(uploaded_data),
        )
        return jsonify(result), 200
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except FileNotFoundError as error:
        return jsonify({"error": str(error)}), 503
    except Exception as error:
        return jsonify({"error": f"Simulation failed: {error}"}), 400
