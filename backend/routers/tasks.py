from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from sqlalchemy import func
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import List, Optional
from models.database import get_db, Session, AnalysisResult, TaskCompletion

router = APIRouter()

FIXED_TASKS = [
    {"task_id": "daily_training", "title": "CogniSpeak Daily Training 🏋️‍♂️", "description": "Guided speech therapy program including Breathing, Light Contacts, Easy Onsets, and Pacing.", "xp": 150, "category": "practice", "difficulty": "hard", "howTo": "Click Start on the Daily Training card to launch the guided program."},
    {"task_id": "breathing", "title": "Practice Deep Breathing", "description": "Do a 5-minute breathing exercise to reduce speaking anxiety.", "xp": 50, "category": "warmup", "difficulty": "easy", "howTo": "Inhale for 4 seconds, hold for 4, exhale for 6. Repeat for 5 minutes."},
    {"task_id": "record_speech", "title": "Record a 2-Minute Speech", "description": "Pick any topic and record yourself speaking for 2 minutes.", "xp": 100, "category": "practice", "difficulty": "medium", "howTo": "Open a recorder app, pick a topic you care about, and just talk. Don't stop or restart!"},
    {"task_id": "review_session", "title": "Review Last Session", "description": "Go to History and review your most recent session report.", "xp": 30, "category": "review", "difficulty": "easy", "howTo": "Navigate to History, click your latest session, and read through the feedback."},
    {"task_id": "tongue_twister", "title": "Tongue Twister Warmup", "description": "Practice 5 tongue twisters to warm up your articulation.", "xp": 40, "category": "warmup", "difficulty": "easy", "howTo": "Try: 'She sells seashells...', 'Peter Piper picked...', etc. Say each one 3 times fast."},
    {"task_id": "eye_contact_drill", "title": "Eye Contact Drill", "description": "Practice maintaining eye contact with yourself in a mirror for 3 minutes.", "xp": 60, "category": "practice", "difficulty": "medium", "howTo": "Stand in front of a mirror, speak about your day while maintaining eye contact with your reflection."},
]

DYNAMIC_TASK_DEFS = {
    "reduce_fillers": {"task_id": "reduce_fillers", "title": "Reduce Filler Words", "description": "Practice speaking without filler words like 'um' and 'uh'.", "xp": 80, "category": "improvement", "difficulty": "hard", "howTo": "Record yourself speaking for 1 minute. Count every filler word. Try again and beat your score."},
    "speed_up": {"task_id": "speed_up", "title": "Speed Up Delivery", "description": "Practice speaking at a faster, more engaging pace.", "xp": 70, "category": "improvement", "difficulty": "medium", "howTo": "Read a passage aloud aiming for 130-150 words per minute. Time yourself and adjust."},
    "improve_eye_contact": {"task_id": "improve_eye_contact", "title": "Improve Eye Contact", "description": "Focus on maintaining consistent eye contact during speech.", "xp": 75, "category": "improvement", "difficulty": "hard", "howTo": "Practice the triangle technique: look at one eye, the other eye, then the mouth. Cycle every 3-5 seconds."},
}

GAME_TO_DAILY_TASK_MAP = {
    "game_tongue-twister": ("tongue_twister", 40),
    "game_filler-whack": ("reduce_fillers", 80),
    "game_speed-talk": ("speed_up", 70),
}


class TaskCompleteRequest(BaseModel):
    user_name: str
    task_id: str
    xp_earned: int


class TaskItem(BaseModel):
    task_id: str
    title: str
    description: str
    xp: int
    category: str
    difficulty: str = "easy"
    howTo: str = ""
    completed: bool = False


def _get_today_range():
    today = datetime.utcnow().date()
    start = datetime(today.year, today.month, today.day)
    end = start + timedelta(days=1)
    return start, end


def _get_completed_today(db: DBSession, user_name: str) -> List[str]:
    start, end = _get_today_range()
    completions = (
        db.query(TaskCompletion.task_id)
        .filter(
            TaskCompletion.user_name == user_name,
            TaskCompletion.completed_at >= start,
            TaskCompletion.completed_at < end,
        )
        .all()
    )
    return [c.task_id for c in completions]


def _calculate_total_xp(db: DBSession, user_name: str) -> int:
    result = (
        db.query(func.sum(TaskCompletion.xp_earned))
        .filter(TaskCompletion.user_name == user_name)
        .scalar()
    )
    return result or 0


def _calculate_streak(db: DBSession, user_name: str) -> int:
    today = datetime.utcnow().date()
    streak = 0
    current_date = today

    while True:
        start = datetime(current_date.year, current_date.month, current_date.day)
        end = start + timedelta(days=1)
        count = (
            db.query(TaskCompletion)
            .filter(
                TaskCompletion.user_name == user_name,
                TaskCompletion.completed_at >= start,
                TaskCompletion.completed_at < end,
            )
            .count()
        )
        if count > 0:
            streak += 1
            current_date -= timedelta(days=1)
        else:
            break

    return streak


def _get_dynamic_tasks(db: DBSession, user_name: str) -> List[dict]:
    latest_session = (
        db.query(Session)
        .filter(Session.user_name == user_name)
        .order_by(Session.started_at.desc())
        .first()
    )
    if not latest_session:
        return []

    results = (
        db.query(AnalysisResult)
        .filter(AnalysisResult.session_id == latest_session.id)
        .all()
    )
    if not results:
        return []

    filler_counts = [r.filler_word_count for r in results if r.filler_word_count is not None]
    speech_rates = [r.speech_rate for r in results if r.speech_rate is not None]
    eye_scores = [r.eye_contact_score for r in results if r.eye_contact_score is not None]

    dynamic_tasks = []

    if filler_counts and (sum(filler_counts) / len(filler_counts)) > 5:
        dynamic_tasks.append(DYNAMIC_TASK_DEFS["reduce_fillers"])

    if speech_rates and (sum(speech_rates) / len(speech_rates)) < 100:
        dynamic_tasks.append(DYNAMIC_TASK_DEFS["speed_up"])

    if eye_scores and (sum(eye_scores) / len(eye_scores)) < 0.5:
        dynamic_tasks.append(DYNAMIC_TASK_DEFS["improve_eye_contact"])

    return dynamic_tasks


@router.get("/daily/{user_name}")
def get_daily_tasks(user_name: str, db: DBSession = Depends(get_db)):
    completed_today = _get_completed_today(db, user_name)
    total_xp = _calculate_total_xp(db, user_name)
    streak = _calculate_streak(db, user_name)

    all_tasks = list(FIXED_TASKS) + _get_dynamic_tasks(db, user_name)

    tasks = []
    for t in all_tasks:
        tasks.append(TaskItem(
            task_id=t["task_id"],
            title=t["title"],
            description=t["description"],
            xp=t["xp"],
            category=t["category"],
            difficulty=t.get("difficulty", "easy"),
            howTo=t.get("howTo", ""),
            completed=t["task_id"] in completed_today,
        ))

    return {
        "user_name": user_name,
        "tasks": [t.model_dump() for t in tasks],
        "streak": streak,
        "total_xp": total_xp,
        "completed_today": completed_today,
    }


@router.post("/complete")
def complete_task(payload: TaskCompleteRequest, db: DBSession = Depends(get_db)):
    completed_today = _get_completed_today(db, payload.user_name)
    
    is_game_or_assessment = payload.task_id.startswith("game_") or payload.task_id.startswith("assessment_")
    if not is_game_or_assessment and payload.task_id in completed_today:
        raise HTTPException(status_code=400, detail="Task already completed today")

    completion = TaskCompletion(
        user_name=payload.user_name,
        task_id=payload.task_id,
        completed_at=datetime.utcnow(),
        xp_earned=payload.xp_earned,
    )
    db.add(completion)

    # Check if a game maps to a daily/dynamic task
    mapping = GAME_TO_DAILY_TASK_MAP.get(payload.task_id)
    if mapping:
        task_to_complete, task_xp = mapping
        if task_to_complete not in completed_today:
            daily_completion = TaskCompletion(
                user_name=payload.user_name,
                task_id=task_to_complete,
                completed_at=datetime.utcnow(),
                xp_earned=task_xp,
            )
            db.add(daily_completion)

    db.commit()
    db.refresh(completion)

    total_xp = _calculate_total_xp(db, payload.user_name)
    streak = _calculate_streak(db, payload.user_name)

    return {
        "message": "Task completed",
        "task_id": payload.task_id,
        "xp_earned": payload.xp_earned,
        "total_xp": total_xp,
        "streak": streak,
    }


@router.get("/streak/{user_name}")
def get_streak(user_name: str, db: DBSession = Depends(get_db)):
    total_xp = _calculate_total_xp(db, user_name)
    streak = _calculate_streak(db, user_name)
    completed_today = _get_completed_today(db, user_name)
    level = total_xp // 1000
    xp_to_next = 1000 - (total_xp % 1000)

    # Fetch completions in the last 28 days for the dashboard heatmap
    start_date = datetime.utcnow() - timedelta(days=28)
    completions = (
        db.query(TaskCompletion)
        .filter(
            TaskCompletion.user_name == user_name,
            TaskCompletion.completed_at >= start_date
        )
        .all()
    )
    completed_28_days = [
        {"id": c.task_id, "date": c.completed_at.isoformat(), "xp": c.xp_earned}
        for c in completions
    ]

    return {
        "streak": streak,
        "total_xp": total_xp,
        "level": level,
        "xp_to_next": xp_to_next,
        "completed_today": completed_today,
        "completed_28_days": completed_28_days,
    }
