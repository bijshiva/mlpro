"""Validation schema for battery SOH and RUL predictions."""
from typing import Optional
from pydantic import BaseModel, Field

class SoHPredictionRequest(BaseModel):
    cycle: int = Field(..., ge=1, description="Battery cycle count")
    voltage: float = Field(..., description="Measured voltage in Volts")
    current: float = Field(-1.5, description="Discharge current in Amperes")
    temperature: float = Field(25.0, description="Operating cell temperature in Celsius")
    capacity: Optional[float] = Field(1.8, description="Estimated discharge capacity in Ah")
    model: Optional[str] = Field("xgboost", description="Model variant: random_forest, xgboost, svr")

class SoHPredictionResponse(BaseModel):
    soh_percent: float
    rul_cycles: int
    model: str
    degradation_trend: str
