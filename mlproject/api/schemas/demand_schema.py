"""Validation schema for EV charging demand forecast."""
from typing import Optional
from pydantic import BaseModel, Field

class DemandPredictionRequest(BaseModel):
    hour: int = Field(..., ge=0, le=23, description="Hour of the day (0-23)")
    day_of_week: int = Field(..., ge=0, le=6, description="Day of the week (0=Mon, 6=Sun)")
    station_id: Optional[str] = Field("S01", description="Charging station identifier")
    temperature: float = Field(25.0, description="Ambient temperature in Celsius")
    lag_1h: Optional[float] = Field(15.0, description="Demand reading 1 hour prior (kWh)")
    model: Optional[str] = Field("xgboost", description="Model variant: random_forest, xgboost, lstm")

class DemandPredictionResponse(BaseModel):
    forecast_kwh: float
    peak_flag: bool
    model: str
    confidence: float
