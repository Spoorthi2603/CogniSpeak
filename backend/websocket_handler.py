import asyncio
import base64
import json
import logging
from collections import defaultdict, deque
from typing import Optional

from fastapi import WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session as DBSession

from models.database import AnalysisResult, SessionLocal
from services.speech_analyzer import SpeechAnalyzer
from services.facial_analyzer import FacialAnalyzer
from services.anxiety_scorer import AnxietyScorer

logger = logging.getLogger(__name__)

_speech_analyzer: Optional[SpeechAnalyzer] = None
_facial_analyzer: Optional[FacialAnalyzer] = None
_anxiety_scorer: Optional[AnxietyScorer] = None

# Per-session rolling score buffer (last 5 scores) for display smoothing on client
_session_score_buffers: dict = defaultdict(lambda: deque(maxlen=5))


def get_analyzers():
    global _speech_analyzer, _facial_analyzer, _anxiety_scorer
    if _speech_analyzer is None:
        _speech_analyzer = SpeechAnalyzer()
    if _facial_analyzer is None:
        _facial_analyzer = FacialAnalyzer()
    if _anxiety_scorer is None:
        _anxiety_scorer = AnxietyScorer()
    return _speech_analyzer, _facial_analyzer, _anxiety_scorer


async def handle_live_analysis(websocket: WebSocket):
    await websocket.accept()
    speech_analyzer, facial_analyzer, anxiety_scorer = get_analyzers()
    db: DBSession = SessionLocal()

    # Reset EMA at the start of each WebSocket session
    anxiety_scorer.reset_ema()
    session_id = None

    try:
        while True:
            # ----------------------------------------------------------------
            # Receive payload
            # ----------------------------------------------------------------
            try:
                raw = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
            except asyncio.TimeoutError:
                await websocket.send_text(
                    json.dumps({"error": "timeout", "message": "No data received for 30s"})
                )
                continue

            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({"error": "invalid_json"}))
                continue

            session_id      = payload.get("session_id")
            frame_b64       = payload.get("frame_b64")
            audio_b64       = payload.get("audio_b64")
            audio_duration  = float(payload.get("audio_duration", 1.0))
            browser_transcript = payload.get("browser_transcript")

            # ----------------------------------------------------------------
            # Decode frame and audio
            # ----------------------------------------------------------------
            frame_bytes = _safe_b64_decode(frame_b64, "frame")
            audio_bytes = _safe_b64_decode(audio_b64, "audio")

            # Input validation — skip analysis if both inputs are empty
            if not frame_bytes and not audio_bytes and browser_transcript is None:
                await websocket.send_text(
                    json.dumps({
                        "error": "no_data",
                        "message": "Both frame and audio are empty. Skipping analysis.",
                    })
                )
                continue

            # ----------------------------------------------------------------
            # Run speech and facial analysis concurrently
            # ----------------------------------------------------------------
            loop = asyncio.get_event_loop()
            speech_task = loop.run_in_executor(
                None,
                speech_analyzer.analyze_audio_chunk,
                audio_bytes or b"",
                audio_duration,
                browser_transcript,
            )
            facial_task = loop.run_in_executor(
                None,
                facial_analyzer.analyze_frame,
                frame_bytes or b"",
            )
            speech_metrics, facial_metrics = await asyncio.gather(speech_task, facial_task)

            # ----------------------------------------------------------------
            # Anxiety scoring
            # ----------------------------------------------------------------
            score_result = anxiety_scorer.calculate_anxiety_score(speech_metrics, facial_metrics)

            # Per-session rolling buffer for smoothed display score
            is_simulated   = score_result.get("is_simulated", False)
            anxiety_score  = score_result.get("anxiety_score")

            smoothed_display_score = anxiety_score   # default — already EMA-smoothed
            if session_id and anxiety_score is not None:
                buf = _session_score_buffers[session_id]
                buf.append(anxiety_score)
                smoothed_display_score = round(sum(buf) / len(buf), 1)

            confidence_score = score_result.get("confidence_score")
            smoothed_confidence = (
                round(max(0.0, min(100.0, 100.0 - smoothed_display_score)), 1)
                if smoothed_display_score is not None else None
            )

            feedback = _build_feedback_text(
                score_result.get("anxiety_level", "Low"),
                smoothed_confidence or 0.0,
                speech_metrics.get("speech_rate", 0),
                is_simulated,
            )

            # ----------------------------------------------------------------
            # Build response — include data quality flags for the frontend
            # ----------------------------------------------------------------
            response = {
                "feedback":              feedback,
                "anxiety_level":         score_result.get("anxiety_level", "Low"),
                "confidence_score":      smoothed_confidence,
                "anxiety_score":         smoothed_display_score,
                "speech_rate":           speech_metrics.get("speech_rate", 0.0),
                "eye_contact":           facial_metrics.get("eye_contact_score", 0.0),
                "head_stability":        facial_metrics.get("head_stability_score", 0.0),
                "filler_words_detected": speech_metrics.get("filler_words", []),
                "suggestions":           score_result.get("suggestions", []),
                "transcription":         speech_metrics.get("transcription", ""),
                "is_simulated":          is_simulated,
                "data_quality": {
                    "facial_real":   not is_simulated,
                    "has_audio":     bool(audio_bytes),
                    "has_video":     bool(frame_bytes),
                    "has_transcript": bool(speech_metrics.get("transcription", "")),
                },
            }

            # ----------------------------------------------------------------
            # Persist to database
            # ----------------------------------------------------------------
            if session_id and anxiety_score is not None:
                try:
                    analysis_record = AnalysisResult(
                        session_id=session_id,
                        speech_rate=speech_metrics.get("speech_rate"),
                        pause_count=speech_metrics.get("pause_count"),
                        filler_word_count=speech_metrics.get("filler_word_count"),
                        eye_contact_score=facial_metrics.get("eye_contact_score"),
                        facial_anxiety_score=facial_metrics.get("facial_tension_score"),
                        confidence_level=confidence_score,
                        feedback_text=feedback,
                        anxiety_score=anxiety_score,
                        transcription=speech_metrics.get("transcription"),
                    )
                    db.add(analysis_record)
                    db.commit()
                except Exception as e:
                    logger.error(f"Failed to persist analysis result: {e}")
                    db.rollback()

            await websocket.send_text(json.dumps(response))

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
        # Clean up session buffer on disconnect
        if session_id and session_id in _session_score_buffers:
            del _session_score_buffers[session_id]
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await websocket.send_text(json.dumps({"error": str(e)}))
        except Exception:
            pass
    finally:
        db.close()


def _safe_b64_decode(b64_str: Optional[str], label: str) -> Optional[bytes]:
    """Safely decode a base64 string, stripping the data-URI prefix if present."""
    if not b64_str:
        return None
    try:
        if "," in b64_str:
            b64_str = b64_str.split(",", 1)[1]
        return base64.b64decode(b64_str)
    except Exception as e:
        logger.warning(f"Failed to decode {label}: {e}")
        return None


def _build_feedback_text(
    anxiety_level: str,
    confidence_score: float,
    speech_rate: float,
    is_simulated: bool,
) -> str:
    simulated_note = " (facial data estimated)" if is_simulated else ""
    if anxiety_level == "High":
        return (
            f"High anxiety detected{simulated_note}. "
            f"Take a breath and slow down. Confidence: {confidence_score:.0f}%"
        )
    elif anxiety_level == "Moderate":
        return (
            f"Moderate anxiety{simulated_note}. "
            f"You are doing okay — maintain eye contact and steady pace. "
            f"Confidence: {confidence_score:.0f}%"
        )
    elif anxiety_level == "Insufficient Data":
        return "Waiting for audio and video data — please ensure your camera and microphone are active."
    else:
        if speech_rate > 0:
            return (
                f"Great job! Low anxiety detected{simulated_note}. "
                f"Speaking at {speech_rate:.0f} wpm. Confidence: {confidence_score:.0f}%"
            )
        return f"Great job! Low anxiety detected{simulated_note}. Confidence: {confidence_score:.0f}%"
