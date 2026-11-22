"""Database engine and session management."""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, scoped_session
from api.db.models import Base

DEFAULT_DB_URL = os.environ.get("DATABASE_URL", "sqlite:///voltmind.db")

engine = create_engine(DEFAULT_DB_URL, connect_args={"check_same_thread": False} if "sqlite" in DEFAULT_DB_URL else {})
SessionLocal = scoped_session(sessionmaker(autocommit=False, autoflush=False, bind=engine))

def init_db():
    """Creates database tables if they do not exist."""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Context session generator."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
