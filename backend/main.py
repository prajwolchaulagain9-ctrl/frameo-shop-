"""
main.py — Application entry point

Run with:
    python main.py
    -- or --
    uvicorn main:app --reload
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import UPLOAD_DIR
from app.auth.router import router as auth_router
from app.routers.frames import router as frames_router
from app.routers.orders import router as orders_router
from app.routers.upload import router as upload_router
from app.routers.admin import router as admin_router

# ── App instance ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="Photo Frame Studio API",
    description="Backend API for the Photo Frame Studio — browse frames, upload photos, place orders.",
    version="1.0.0",
)

# ── Middleware ─────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static file serving (uploaded images) ─────────────────────────────────────

os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ── Routers ────────────────────────────────────────────────────────────────────

app.include_router(auth_router)
app.include_router(frames_router)
app.include_router(orders_router)
app.include_router(upload_router)
app.include_router(admin_router)


# ── Health check ──────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def health_check():
    return {"status": "ok", "message": "Photo Frame Studio API is running 🖼️"}


# ── Dev runner ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
