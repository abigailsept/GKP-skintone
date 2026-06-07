from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import DATABASE_URL

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class AnalysisRecord(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    skin_tone_category = Column(String, nullable=False)
    undertone = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    recommended_shade = Column(String, nullable=False)
    recommended_code = Column(String, nullable=False)
    avg_r = Column(Float)
    avg_g = Column(Float)
    avg_b = Column(Float)
    avg_h = Column(Float)
    avg_s = Column(Float)
    avg_v = Column(Float)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
