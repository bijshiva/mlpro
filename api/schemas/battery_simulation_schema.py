"""Validation schema for battery degradation simulations."""
from typing import Literal

from pydantic import BaseModel, Field


class BatterySimulationRequest(BaseModel):
    car_model: Literal[
        "BYD Atto 3",
        "Ford Mustang Mach-E",
        "Hyundai Ioniq 5",
        "Tesla Model 3",
        "Wuling Air EV",
    ]
    battery_type: Literal["LFP", "NMC"]
    battery_capacity_kwh: float = Field(..., ge=26, le=88)
    vehicle_age_months: int = Field(..., ge=1, le=96)
    charging_cycles: int = Field(..., ge=6, le=1436)
    average_temperature_c: float = Field(..., ge=-12.9, le=51.4)
    fast_charge_ratio: float = Field(..., ge=0, le=1)
    average_discharge_rate_c: float = Field(..., ge=0.5, le=2.5)
    internal_resistance_ohm: float = Field(..., ge=0.02, le=0.08)
    driving_style: Literal["Aggressive", "Conservative", "Moderate"]
    additional_cycles: int = Field(..., ge=1, le=1430)
