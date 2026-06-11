# CogniSpeak AI

> Real-Time AI-Powered Public Speaking Anxiety Detection & Coaching System

CogniSpeak AI analyzes your speech and facial expressions live using your device camera and microphone. It detects anxiety indicators such as fast speech, filler words, long pauses, and nervous facial cues, then provides instant personalized feedback. After each session it generates a detailed performance report with scores and improvement suggestions.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 + TailwindCSS 3 |
| Backend | Python 3.10+ + FastAPI |
| AI/ML | OpenAI Whisper, MediaPipe, OpenCV, librosa |
| Communication | WebSocket (real-time) + REST API |
| Storage | SQLite via SQLAlchemy |

---

## Project Structure

```
cognispeak-ai/
├── frontend/                  # React + Vite app
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Route pages
│   │   ├── hooks/             # Custom React hooks
│   │   └── services/          # API client
│   └── ...
└── backend/                   # FastAPI app
    ├── routers/               # API route handlers
    ├── services/              # AI analysis services
    ├── models/                # SQLAlchemy models
    └── schemas/               # Pydantic schemas
```

---

## Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm 9+

---

### Backend Setup

```bash
cd cognispeak-ai/backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

The backend will be available at: http://localhost:8000
API docs (Swagger UI): http://localhost:8000/docs

---

### Frontend Setup

```bash
cd cognispeak-ai/frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend will be available at: http://localhost:5173

---

## API Endpoints

### REST

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/session/start` | Start a new session |
| POST | `/api/session/end/{id}` | End session & generate report |
| GET | `/api/session/{id}` | Get session details & report |
| GET | `/api/history/{user}` | Get all sessions for a user |
| GET | `/api/history/progress/{user}` | Get progress trend data |
| DELETE | `/api/history/session/{id}` | Delete a session |

### WebSocket

| Endpoint | Description |
|----------|-------------|
| `ws://localhost:8000/ws/live-analysis` | Real-time analysis stream |

**WebSocket message format (send):**
```json
{
  "session_id": 1,
  "frame_b64": "<base64 JPEG image>",
  "audio_b64": "<base64 audio chunk>",
  "audio_duration": 1.0
}
```

**WebSocket message format (receive):**
```json
{
  "feedback": "Great job! Low anxiety detected. Confidence: 82%",
  "anxiety_level": "Low",
  "confidence_score": 82.0,
  "anxiety_score": 18.0,
  "speech_rate": 125.0,
  "eye_contact": 78.5,
  "filler_words_detected": [],
  "suggestions": ["Excellent performance!"],
  "transcription": "Hello everyone, today I want to talk about..."
}
```

---

## Key AI Features

### Speech Analysis
- **Transcription**: OpenAI Whisper (base model) or Google Speech Recognition fallback
- **Speech Rate**: Words-per-minute calculated from transcript + duration
  - < 100 wpm → Too slow
  - 100–150 wpm → Ideal range
  - > 150 wpm → Too fast
- **Filler Words**: Detected: um, uh, like, you know, so, basically, actually, literally, right, okay, well, kind of, sort of, i mean, you see
- **Pause Detection**: Silent segment analysis using energy thresholds

### Facial Analysis (MediaPipe)
- **Eye Contact Score**: Iris gaze deviation from camera center
- **Facial Tension Score**: Brow furrowing + lip compression landmarks
- **Head Stability Score**: Nose-to-face-center deviation

### Anxiety Scoring (Weighted)
| Component | Weight |
|-----------|--------|
| Speech Rate | 25% |
| Filler Words | 20% |
| Pauses | 15% |
| Eye Contact | 20% |
| Facial Tension | 20% |

**Anxiety Levels:**
- 0–33 → Low (green)
- 34–66 → Moderate (orange)
- 67–100 → High (red, pulsing ring)

---

## Notes

- **No signup required** — just enter your name on first session. Name is stored in localStorage.
- **Privacy** — all analysis happens locally; no data sent to external servers.
- **ML Models** — Whisper and MediaPipe run locally. First startup may take a moment to load models.
- **Fallback** — if Whisper is unavailable (no GPU/model), the system falls back to Google Speech Recognition. If MediaPipe fails, simulated facial metrics are used so the app still runs.

---

## Browser Requirements

- Chrome 90+ or Firefox 90+ (for WebRTC/MediaRecorder support)
- Camera and microphone permissions must be granted

---

## License

MIT License — free to use and modify.
