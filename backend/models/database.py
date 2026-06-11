from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

DATABASE_URL = "postgresql://postgres:Spoo%40123@localhost:5432/cognispeak"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Session(Base):
    __tablename__ = "sessions"
    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String, index=True, nullable=False)
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)
    duration_seconds = Column(Float, nullable=True)
    overall_score = Column(Float, nullable=True)
    analysis_results = relationship("AnalysisResult", back_populates="session", cascade="all, delete-orphan")
    progress_records = relationship("ProgressRecord", back_populates="session", cascade="all, delete-orphan")


class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    speech_rate = Column(Float, nullable=True)
    pause_count = Column(Integer, nullable=True)
    filler_word_count = Column(Integer, nullable=True)
    eye_contact_score = Column(Float, nullable=True)
    facial_anxiety_score = Column(Float, nullable=True)
    confidence_level = Column(Float, nullable=True)
    feedback_text = Column(Text, nullable=True)
    anxiety_score = Column(Float, nullable=True)
    transcription = Column(Text, nullable=True)
    session = relationship("Session", back_populates="analysis_results")


class ProgressRecord(Base):
    __tablename__ = "progress_records"
    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String, index=True, nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    anxiety_score = Column(Float, nullable=True)
    confidence_score = Column(Float, nullable=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    session = relationship("Session", back_populates="progress_records")


class TaskCompletion(Base):
    __tablename__ = "task_completions"
    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String, index=True, nullable=False)
    task_id = Column(String, nullable=False)
    completed_at = Column(DateTime, default=datetime.utcnow)
    xp_earned = Column(Integer, default=0)


def init_db():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

