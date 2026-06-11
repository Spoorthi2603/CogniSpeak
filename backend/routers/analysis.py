from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from typing import List
from models.database import get_db, AnalysisResult
from schemas.schemas import AnalysisResultResponse

router = APIRouter()


@router.get("/session/{session_id}", response_model=List[AnalysisResultResponse])
def get_session_analysis(session_id: int, db: DBSession = Depends(get_db)):
    results = (
        db.query(AnalysisResult)
        .filter(AnalysisResult.session_id == session_id)
        .order_by(AnalysisResult.timestamp)
        .all()
    )
    return results


@router.get("/{analysis_id}", response_model=AnalysisResultResponse)
def get_analysis(analysis_id: int, db: DBSession = Depends(get_db)):
    result = db.query(AnalysisResult).filter(AnalysisResult.id == analysis_id).first()
    if not result:
        raise HTTPException(status_code=404, detail=f"Analysis {analysis_id} not found")
    return result
