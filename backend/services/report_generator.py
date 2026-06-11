import logging
from typing import List
from sqlalchemy.orm import Session as DBSession
from models.database import Session, AnalysisResult

logger = logging.getLogger(__name__)


class ReportGenerator:
    def generate_session_report(self, session_id: int, db: DBSession) -> dict:
        try:
            session = db.query(Session).filter(Session.id == session_id).first()
            if not session:
                return {"error": f"Session {session_id} not found"}
            results: List[AnalysisResult] = (
                db.query(AnalysisResult)
                .filter(AnalysisResult.session_id == session_id)
                .order_by(AnalysisResult.timestamp)
                .all()
            )
            if not results:
                return self._empty_report(session)
            speech_rates = [r.speech_rate for r in results if r.speech_rate is not None]
            filler_counts = [r.filler_word_count for r in results if r.filler_word_count is not None]
            eye_contacts = [r.eye_contact_score for r in results if r.eye_contact_score is not None]
            anxiety_scores = [r.anxiety_score for r in results if r.anxiety_score is not None]
            confidence_scores = [r.confidence_level for r in results if r.confidence_level is not None]
            facial_scores = [r.facial_anxiety_score for r in results if r.facial_anxiety_score is not None]
            pause_counts = [r.pause_count for r in results if r.pause_count is not None]
            avg_speech_rate = self._avg(speech_rates)
            avg_filler_count = self._avg(filler_counts)
            avg_eye_contact = self._avg(eye_contacts)
            avg_anxiety = self._avg(anxiety_scores)
            avg_confidence = self._avg(confidence_scores)
            avg_facial_anxiety = self._avg(facial_scores)
            total_pauses = sum(pause_counts)
            overall_score = round(max(0.0, min(100.0, 100.0 - avg_anxiety)), 1)
            strengths = self._identify_strengths(avg_speech_rate, avg_filler_count, avg_eye_contact, avg_anxiety)
            areas_to_improve = self._identify_improvements(avg_speech_rate, avg_filler_count, avg_eye_contact, avg_anxiety, avg_facial_anxiety)
            personalized_suggestions = self._generate_personalized_suggestions(avg_speech_rate, avg_filler_count, avg_eye_contact, avg_anxiety, total_pauses)
            timeline_data = []
            for i, r in enumerate(results):
                timeline_data.append({
                    "timestamp": r.timestamp.isoformat() if r.timestamp else str(i),
                    "anxiety_score": r.anxiety_score or 0.0,
                    "confidence_score": r.confidence_level or 0.0,
                    "speech_rate": r.speech_rate or 0.0,
                })
            session.overall_score = overall_score
            db.commit()
            return {
                "session_id": session_id,
                "user_name": session.user_name,
                "overall_score": overall_score,
                "duration_seconds": session.duration_seconds or 0.0,
                "strengths": strengths,
                "areas_to_improve": areas_to_improve,
                "personalized_suggestions": personalized_suggestions,
                "detailed_metrics": {
                    "avg_speech_rate": round(avg_speech_rate, 1),
                    "avg_filler_count": round(avg_filler_count, 1),
                    "avg_eye_contact": round(avg_eye_contact, 1),
                    "avg_anxiety": round(avg_anxiety, 1),
                    "avg_confidence": round(avg_confidence, 1),
                    "avg_facial_anxiety": round(avg_facial_anxiety, 1),
                    "total_pauses": total_pauses,
                    "total_analysis_points": len(results),
                },
                "timeline_data": timeline_data,
            }
        except Exception as e:
            logger.error(f"Error generating report for session {session_id}: {e}")
            return {"error": str(e)}

    def _avg(self, values: list) -> float:
        return sum(values) / len(values) if values else 0.0

    def _identify_strengths(self, speech_rate, filler_count, eye_contact, anxiety) -> List[str]:
        strengths = []
        if 100 <= speech_rate <= 150:
            strengths.append("Excellent speech rate - 100-150 wpm, perfectly paced for an audience.")
        if filler_count < 1:
            strengths.append("Minimal filler words - speech was clear and direct.")
        if eye_contact > 70:
            strengths.append("Strong eye contact - you maintained confident visual engagement.")
        if anxiety < 33:
            strengths.append("Low anxiety indicators - you appeared calm and composed.")
        if not strengths:
            strengths.append("You completed a full speaking session - consistency builds confidence!")
        return strengths

    def _identify_improvements(self, speech_rate, filler_count, eye_contact, anxiety, facial_anxiety) -> List[str]:
        improvements = []
        if speech_rate > 150:
            improvements.append(f"Speech rate too high ({speech_rate:.0f} wpm) - practice slowing down.")
        elif speech_rate < 100 and speech_rate > 0:
            improvements.append(f"Speech rate too low ({speech_rate:.0f} wpm) - work on speaking more fluidly.")
        if filler_count >= 2:
            improvements.append(f"High filler word usage ({filler_count:.0f} per point) - practice pause instead of filler.")
        if eye_contact < 50:
            improvements.append("Eye contact needs improvement - practice speaking to a camera.")
        if anxiety > 66:
            improvements.append("Overall anxiety level is high - breathing exercises and rehearsal will help.")
        if facial_anxiety > 60:
            improvements.append("Facial tension was elevated - work on relaxation techniques before speaking.")
        return improvements

    def _generate_personalized_suggestions(self, speech_rate, filler_count, eye_contact, anxiety, total_pauses) -> List[str]:
        suggestions = []
        if speech_rate > 150:
            suggestions.append("Practice the pause and breathe technique: after every key point, pause for 2 seconds.")
        if speech_rate < 100 and speech_rate > 0:
            suggestions.append("Record yourself reading aloud and aim to increase your pacing gradually.")
        if filler_count >= 2:
            suggestions.append("Try the filler word jar exercise: pay a small penalty every time you say um or uh during practice.")
        if eye_contact < 50:
            suggestions.append("Place a sticky note with eyes drawn on it next to your camera to maintain gaze focus.")
        if anxiety > 66:
            suggestions.append("Practice the 4-7-8 breathing technique before sessions: inhale 4s, hold 7s, exhale 8s.")
        if total_pauses > 8:
            suggestions.append("Work on your transitions between ideas to reduce hesitation pauses.")
        if not suggestions:
            suggestions.append("Continue regular practice sessions - you are showing great progress!")
            suggestions.append("Try recording in different environments to build adaptability.")
        return suggestions

    def _empty_report(self, session) -> dict:
        return {
            "session_id": session.id,
            "user_name": session.user_name,
            "overall_score": 0.0,
            "duration_seconds": session.duration_seconds or 0.0,
            "strengths": ["Session recorded - analysis data will appear after speaking."],
            "areas_to_improve": [],
            "personalized_suggestions": ["Try a longer session to get detailed analytics."],
            "detailed_metrics": {},
            "timeline_data": [],
        }
