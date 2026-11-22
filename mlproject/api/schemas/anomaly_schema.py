"""Validation schema for battery telemetry anomaly checks."""
from typing import List, Optional
from pydantic import BaseModel, Field

class AnomalyCheckRequest(BaseModel):
    voltage_seq: List[float] = Field(..., description="Sequence of voltage telemetry readings")
    temp_seq: Optional[List[float]] = Field(None, description="Sequence of temperature readings")
    model: Optional[str] = Field("isolation_forest", description="Anomaly model: isolation_forest, one_class_svm")

class AnomalyCheckResponse(BaseModel):
    is_anomaly: bool
    score: float
    reason: str
