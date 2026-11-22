"""Excel ingestion module for EV battery degradation simulation datasets.

Parses and validates uploaded Excel workbooks containing battery degradation
telemetry, preserving corrupted string vehicle IDs, handling missing/blank rows,
and returning normalized DataFrames.
"""
import io
import re
from pathlib import Path
from typing import Any, BinaryIO, Dict, List, Optional, Tuple, Union

import numpy as np
import openpyxl
import pandas as pd
from openpyxl.utils.exceptions import InvalidFileException
from zipfile import BadZipFile

# Expected canonical sheet name
TARGET_SHEET_NAME = "ev_battery_degradation_v1"

# The 13 required columns (exact canonical casing)
CANONICAL_COLUMNS: List[str] = [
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
    "SoH_Percent",
    "Battery_Status",
]

# Mapping from lowercased trimmed column names to canonical names
CANONICAL_COLUMN_MAP: Dict[str, str] = {
    col.strip().lower(): col for col in CANONICAL_COLUMNS
}

# Numeric columns for validation and type-casting
NUMERIC_COLUMNS: List[str] = [
    "Battery_Capacity_kWh",
    "Vehicle_Age_Months",
    "Total_Charging_Cycles",
    "Avg_Temperature_C",
    "Fast_Charge_Ratio",
    "Avg_Discharge_Rate_C",
    "Internal_Resistance_Ohm",
    "SoH_Percent",
]

# Integer columns
INTEGER_COLUMNS: List[str] = [
    "Vehicle_Age_Months",
    "Total_Charging_Cycles",
]


def format_vehicle_id(val: Any) -> str:
    """Format and preserve Vehicle_ID values as strings.

    Handles corrupted values formatted as scientific notation (e.g. '8.462e+306',
    '2.152e+42', '1.145e-06') or large integer IDs ('41395000000000', '6998512')
    without coercing them to lossy numbers or expanding scientific notation into
    hundreds of digits.
    """
    if val is None or pd.isna(val):
        return ""
    if isinstance(val, (int, np.integer)):
        return str(val)
    if isinstance(val, (float, np.floating)):
        s = str(val)
        if "e" in s.lower():
            return s
        if val.is_integer():
            return str(int(val))
        return s
    return str(val).strip()


def locate_target_sheet(sheet_names: List[str]) -> str:
    """Locate the data sheet by name or fall back to sheet index 1.

    Finds 'ev_battery_degradation_v1' (case-insensitive, whitespace trimmed).
    If missing, falls back to sheet index 1:
      - If multiple sheets exist, index 1 (second sheet).
      - If only one sheet exists, index 0 (first sheet).
    """
    target_clean = TARGET_SHEET_NAME.strip().lower()
    for name in sheet_names:
        if name.strip().lower() == target_clean:
            return name
    if len(sheet_names) > 1:
        return sheet_names[1]
    return sheet_names[0]


def parse_excel_workbook(
    file_input: Union[str, Path, bytes, BinaryIO],
) -> pd.DataFrame:
    """Parse and validate an uploaded Excel workbook (.xlsx/.xls).

    Args:
        file_input: File path, bytes, or file-like stream of the workbook.

    Returns:
        pd.DataFrame with 13 validated, normalized, and typed columns.

    Raises:
        ValueError: If file is empty, missing required columns, or contains no valid rows.
    """
    # Normalize input stream
    if isinstance(file_input, (str, Path)):
        workbook_source = str(file_input)
    elif isinstance(file_input, bytes):
        workbook_source = io.BytesIO(file_input)
    elif hasattr(file_input, "read"):
        content = file_input.read()
        if hasattr(file_input, "seek"):
            try:
                file_input.seek(0)
            except Exception:
                pass
        workbook_source = io.BytesIO(content)
    else:
        raise ValueError("Unsupported file input type for Excel ingestion.")

    try:
        wb = openpyxl.load_workbook(workbook_source, data_only=True, read_only=True)
    except (BadZipFile, InvalidFileException, Exception) as err:
        raise ValueError(f"Could not open Excel file: {err}") from err

    sheet_names = wb.sheetnames
    if not sheet_names:
        raise ValueError("Uploaded Excel workbook has no sheets.")

    selected_sheet_name = locate_target_sheet(sheet_names)
    ws = wb[selected_sheet_name]

    rows_iter = ws.iter_rows(values_only=True)

    # Locate first non-empty header row
    header_raw = None
    for row in rows_iter:
        if row and any(c is not None and str(c).strip() != "" for c in row):
            header_raw = [str(c).strip() if c is not None else "" for c in row]
            break

    if not header_raw:
        raise ValueError("The Excel worksheet contains no header row or data.")

    # Match columns case-insensitively and trim whitespace
    col_index_to_canonical: Dict[int, str] = {}
    found_canonical: Dict[str, int] = {}
    for idx, col_name in enumerate(header_raw):
        normalized = col_name.strip().lower()
        if normalized in CANONICAL_COLUMN_MAP:
            canonical = CANONICAL_COLUMN_MAP[normalized]
            if canonical not in found_canonical:
                found_canonical[canonical] = idx
                col_index_to_canonical[idx] = canonical

    missing_cols = [c for c in CANONICAL_COLUMNS if c not in found_canonical]
    if missing_cols:
        raise ValueError(
            f"Missing required column(s): {', '.join(missing_cols)}"
        )

    records: List[Dict[str, Any]] = []

    for row in rows_iter:
        # Check fully-empty rows
        if not row or not any(c is not None and str(c).strip() != "" for c in row):
            continue

        raw_dict: Dict[str, Any] = {}
        for canonical, idx in found_canonical.items():
            raw_dict[canonical] = row[idx] if idx < len(row) else None

        # Check key numeric fields
        all_numeric_null = all(
            raw_dict[col] is None or pd.isna(raw_dict[col]) or str(raw_dict[col]).strip() == ""
            for col in NUMERIC_COLUMNS
        )
        vehicle_id_val = format_vehicle_id(raw_dict.get("Vehicle_ID"))

        # Skip rows missing Vehicle_ID + all numeric fields, or where all key numeric fields are null
        if all_numeric_null:
            continue
        if not vehicle_id_val and all_numeric_null:
            continue

        # Safely coerce numeric fields
        parsed_row: Dict[str, Any] = {
            "Vehicle_ID": vehicle_id_val,
            "Car_Model": str(raw_dict["Car_Model"]).strip() if raw_dict["Car_Model"] is not None else "",
            "Battery_Type": str(raw_dict["Battery_Type"]).strip() if raw_dict["Battery_Type"] is not None else "",
            "Driving_Style": str(raw_dict["Driving_Style"]).strip() if raw_dict["Driving_Style"] is not None else "",
            "Battery_Status": str(raw_dict["Battery_Status"]).strip() if raw_dict["Battery_Status"] is not None else "",
        }

        row_invalid = False
        for num_col in NUMERIC_COLUMNS:
            val = raw_dict[num_col]
            try:
                numeric_val = float(val)
                if not np.isfinite(numeric_val):
                    row_invalid = True
                    break
                parsed_row[num_col] = numeric_val
            except (ValueError, TypeError):
                row_invalid = True
                break

        if row_invalid:
            # Drop/flag invalid row rather than crashing
            continue

        # Integer conversions
        for int_col in INTEGER_COLUMNS:
            parsed_row[int_col] = int(round(parsed_row[int_col]))

        records.append(parsed_row)

    if not records:
        raise ValueError("No valid battery data rows found in the uploaded workbook.")

    df = pd.DataFrame(records)[CANONICAL_COLUMNS]
    return df

