"""
app/routers/frames.py — Frame catalog CRUD
  - GET  /api/frames          → public (list all frames)
  - GET  /api/frames/{id}     → public (single frame)
  - POST /api/frames          → admin only (create)
  - PUT  /api/frames/{id}     → admin only (update)
  - DELETE /api/frames/{id}   → admin only (delete)
"""

import uuid

from fastapi import APIRouter, HTTPException, Depends

from app.database import db
from app.models import Frame, FrameCreate, FrameUpdate
from app.auth.utils import get_current_admin
from typing import List

router = APIRouter(prefix="/api/frames", tags=["Frames"])


# ── Public ─────────────────────────────────────────────────────────────────────

@router.get("", response_model=List[Frame])
async def get_frames():
    return db["frames"]


@router.get("/{frame_id}", response_model=Frame)
async def get_frame(frame_id: str):
    frame = next((f for f in db["frames"] if f["id"] == frame_id), None)
    if not frame:
        raise HTTPException(status_code=404, detail="Frame not found")
    return frame


# ── Admin only ─────────────────────────────────────────────────────────────────

@router.post("", response_model=Frame)
async def create_frame(
    payload: FrameCreate,
    _: dict = Depends(get_current_admin),
):
    new_frame = {"id": str(uuid.uuid4()), **payload.dict()}
    db["frames"].append(new_frame)
    return new_frame


@router.put("/{frame_id}", response_model=Frame)
async def update_frame(
    frame_id: str,
    payload: FrameUpdate,
    _: dict = Depends(get_current_admin),
):
    for i, frame in enumerate(db["frames"]):
        if frame["id"] == frame_id:
            updated = {
                **frame,
                **{k: v for k, v in payload.dict().items() if v is not None},
            }
            db["frames"][i] = updated
            return updated
    raise HTTPException(status_code=404, detail="Frame not found")


@router.delete("/{frame_id}")
async def delete_frame(
    frame_id: str,
    _: dict = Depends(get_current_admin),
):
    for i, frame in enumerate(db["frames"]):
        if frame["id"] == frame_id:
            db["frames"].pop(i)
            return {"message": "Frame deleted successfully"}
    raise HTTPException(status_code=404, detail="Frame not found")
