"""
app/routers/upload.py — Image upload endpoint
  - POST /api/upload → authenticated users only
"""

import os
import uuid
import shutil

from fastapi import APIRouter, HTTPException, UploadFile, File, Depends

from app.config import ALLOWED_IMAGE_EXTENSIONS, UPLOAD_DIR
from app.auth.utils import get_current_user

router = APIRouter(prefix="/api", tags=["Upload"])


@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    _: dict = Depends(get_current_user),
):
    """Upload a customer photo. Only JPG and PNG are accepted."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    ext = file.filename.split(".")[-1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Only {ALLOWED_IMAGE_EXTENSIONS} formats are allowed",
        )

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    filename = f"{uuid.uuid4()}.{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return {"image_url": f"/uploads/{filename}"}
