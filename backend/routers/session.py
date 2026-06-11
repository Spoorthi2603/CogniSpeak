from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from datetime import datetime
from models.database import get_db, Session, TaskCompletion
from schemas.schemas import SessionCreate, SessionResponse
from services.report_generator import ReportGenerator

router = APIRouter()
report_gen = ReportGenerator()


@router.post("/start", response_model=SessionResponse)
def start_session(payload: SessionCreate, db: DBSession = Depends(get_db)):
    session = Session(user_name=payload.user_name, started_at=datetime.utcnow())
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.post("/end/{session_id}")
def end_session(session_id: int, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail=f"Session {session_id} not found")
    session.ended_at = datetime.utcnow()
    if session.started_at:
        session.duration_seconds = (session.ended_at - session.started_at).total_seconds()
    db.commit()
    
    # Auto-complete record_speech task if session was active
    auto_completed = None
    if session.duration_seconds and session.duration_seconds >= 10.0:
        from routers.tasks import _get_completed_today
        completed_today = _get_completed_today(db, session.user_name)
        if "record_speech" not in completed_today:
            completion = TaskCompletion(
                user_name=session.user_name,
                task_id="record_speech",
                completed_at=datetime.utcnow(),
                xp_earned=100,
            )
            db.add(completion)
            db.commit()
            auto_completed = {"task_id": "record_speech", "xp_earned": 100}

    report = report_gen.generate_session_report(session_id, db)
    return {
        "message": "Session ended",
        "session_id": session_id,
        "report": report,
        "auto_completed": auto_completed
    }


@router.get("/{session_id}")
def get_session(session_id: int, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail=f"Session {session_id} not found")
    report = report_gen.generate_session_report(session_id, db)
    return {
        "id": session.id,
        "user_name": session.user_name,
        "started_at": session.started_at.isoformat() if session.started_at else None,
        "ended_at": session.ended_at.isoformat() if session.ended_at else None,
        "duration_seconds": session.duration_seconds,
        "overall_score": session.overall_score,
        "report": report,
    }
