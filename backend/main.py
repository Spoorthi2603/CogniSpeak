import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.websockets import WebSocket
from models.database import init_db
from routers import session, analysis, history, tasks
from websocket_handler import handle_live_analysis

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing CogniSpeak AI backend...")
    init_db()
    logger.info("Database initialized. Server ready.")
    yield
    logger.info("Shutting down CogniSpeak AI backend.")


app = FastAPI(
    title="CogniSpeak AI",
    description="Real-time AI-powered public speaking anxiety detection and coaching API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(session.router, prefix="/api/session", tags=["session"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(history.router, prefix="/api/history", tags=["history"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["tasks"])


@app.websocket("/ws/live-analysis")
async def websocket_endpoint(websocket: WebSocket):
    await handle_live_analysis(websocket)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "CogniSpeak AI", "version": "1.0.0"}


@app.get("/")
def root():
    return {
        "message": "Welcome to CogniSpeak AI API",
        "docs": "/docs",
        "websocket": "ws://localhost:8000/ws/live-analysis",
    }
