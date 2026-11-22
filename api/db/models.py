"""SQLAlchemy ORM models for logging predictions and anomaly events."""
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime
from sqlalchemy.orm import declarative_base

Base = declarative_base()

def utc_now():
    return datetime.now(timezone.utc)

class PredictionLog(Base):
    """Tracks every prediction query for auditing and drift monitoring."""
    __tablename__ = "prediction_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    timestamp = Column(DateTime, default=utc_now)
    module = Column(String(50), nullable=False)
    model_name = Column(String(50), nullable=False)
    input_payload = Column(String(1000), nullable=False)
    output_payload = Column(String(1000), nullable=False)
    latency_ms = Column(Float, default=0.0)

class AnomalyEvent(Base):
    """Stores flagged battery telemetry anomalies."""
    __tablename__ = "anomaly_events"

    id = Column(Integer, primary_key=True, autoincrement=True)
    timestamp = Column(DateTime, default=utc_now)
    battery_id = Column(String(50), default="B0005")
    anomaly_score = Column(Float, nullable=False)
    reason = Column(String(255), nullable=False)
    resolved = Column(Boolean, default=False)
