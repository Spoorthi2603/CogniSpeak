from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class SessionCreate(BaseModel):
    user_name: str


class SessionResponse(BaseModel):
    id: int
    user_name: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    duration_seconds: Optional[float] = None
    overall_score: Optional[float] = None

    class Config:
        from_attributes = True


class AnalysisResultCreate(BaseModel):
    session_id: int
    speech_rate: Optional[float] = None
    pause_count: Optional[int] = None
    filler_word_count: Optional[int] = None
    eye_contact_score: Optional[float] = None
    facial_anxiety_score: Optional[float] = None
    confidence_level: Optional[float] = None
    feedback_text: Optional[str] = None
    anxiety_score: Optional[float] = None
    transcription: Optional[str] = None


class AnalysisResultResponse(BaseModel):
    id: int
    session_id: int
    timestamp: datetime
    speech_rate: Optional[float] = None
    pause_count: Optional[int] = None
    filler_word_count: Optional[int] = None
    eye_contact_score: Optional[float] = None
    facial_anxiety_score: Optional[float] = None
    confidence_level: Optional[float] = None
    feedback_text: Optional[str] = None
    anxiety_score: Optional[float] = None
    transcription: Optional[str] = None

    class Config:
        from_attributes = True


class ProgressRecordCreate(BaseModel):
    user_name: str
    anxiety_score: Optional[float] = None
    confidence_score: Optional[float] = None
    session_id: int


class ProgressRecordResponse(BaseModel):
    id: int
    user_name: str
    date: datetime
    anxiety_score: Optional[float] = None
    confidence_score: Optional[float] = None
    session_id: int

    class Config:
        from_attributes = True


class LiveFeedbackPayload(BaseModel):
    session_id: int
    frame_b64: Optional[str] = None
    audio_b64: Optional[str] = None
    audio_duration: Optional[float] = 1.0


class LiveFeedbackResponse(BaseModel):
    feedback: str
    anxiety_level: str
    confidence_score: float
    anxiety_score: float
    speech_rate: float
    eye_contact: float
    filler_words_detected: List[str]
    suggestions: List[str]
    transcription: Optional[str] = None


class TimelinePoint(BaseModel):
    timestamp: str
    anxiety_score: float
    confidence_score: float
    speech_rate: float


class SessionReport(BaseModel):
    session_id: int
    user_name: str
    overall_score: float
    duration_seconds: float
    strengths: List[str]
    areas_to_improve: List[str]
    personalized_suggestions: List[str]
    detailed_metrics: dict
    timeline_data: List[TimelinePoint]
