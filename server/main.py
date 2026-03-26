"""Nexus Pulse — FastAPI backend."""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from cache.state import CacheState
from services.sync_service import SyncService
from services.pg_client import close_pool


# ---------------------------------------------------------------------------
# Lifespan
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("=" * 50)
    print("NEXUS PULSE BACKEND — STARTING")
    print("=" * 50)

    cache = CacheState()
    sync = SyncService(cache)
    app.state.cache = cache
    app.state.sync = sync

    # Initial sync
    try:
        await sync.run_sync()
    except Exception as e:
        print(f"[STARTUP] Initial sync failed: {e}")

    sync.start()
    print("[STARTUP] Ready at http://localhost:8000")
    yield

    sync.stop()
    await close_pool()
    print("[SHUTDOWN] Cleanup complete")


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title="Nexus Pulse API", version="0.1.0", lifespan=lifespan)

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]
env_origins = os.getenv("CORS_ALLOWED_ORIGINS", "")
if env_origins:
    origins.extend(o.strip() for o in env_origins.split(",") if o.strip())

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.get("/api/status")
async def status():
    return app.state.cache.status()


@app.get("/api/overview")
async def overview():
    return app.state.cache.overview


@app.get("/api/adoption")
async def adoption():
    return app.state.cache.adoption


@app.get("/api/feedback")
async def feedback():
    return app.state.cache.feedback


@app.get("/api/pipeline")
async def pipeline():
    return app.state.cache.pipeline


@app.get("/api/cost")
async def cost():
    return app.state.cache.cost


@app.get("/api/domains")
async def domains():
    return app.state.cache.domains


@app.post("/api/sync")
async def trigger_sync(full: bool = False):
    sync: SyncService = app.state.sync
    if app.state.cache.is_syncing:
        raise HTTPException(409, "Sync already in progress")
    try:
        await sync.run_sync()
        return {"success": True}
    except Exception as e:
        raise HTTPException(500, f"Sync failed: {e}")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
