from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from models.database import get_db, Session
from services.report_generator import ReportGenerator

router = APIRouter()
report_gen = ReportGenerator()


@router.get("/{user_name}")
def get_user_history(user_name: str, db: DBSession = Depends(get_db)):
    sessions = (
        db.query(Session)
        .filter(Session.user_name == user_name)
        .order_by(Session.started_at.desc())
        .all()
    )
    result = []
    for s in sessions:
        result.append({
            "id": s.id,
            "user_name": s.user_name,
            "started_at": s.started_at.isoformat() if s.started_at else None,
            "ended_at": s.ended_at.isoformat() if s.ended_at else None,
            "duration_seconds": s.duration_seconds,
            "overall_score": s.overall_score,
        })
    return result


@router.get("/progress/{user_name}")
def get_user_progress(user_name: str, db: DBSession = Depends(get_db)):
    sessions = (
        db.query(Session)
        .filter(Session.user_name == user_name, Session.overall_score.isnot(None))
        .order_by(Session.started_at)
        .all()
    )
    trend = []
    for s in sessions:
        trend.append({
            "session_id": s.id,
            "date": s.started_at.isoformat() if s.started_at else None,
            "overall_score": s.overall_score,
            "duration_seconds": s.duration_seconds,
        })
    return {"user_name": user_name, "progress": trend}


@router.delete("/session/{session_id}")
def delete_session(session_id: int, db: DBSession = Depends(get_db)):
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail=f"Session {session_id} not found")
    db.delete(session)
    db.commit()
    return {"message": f"Session {session_id} deleted successfully"}
