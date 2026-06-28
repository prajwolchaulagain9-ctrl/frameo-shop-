"""
app/models.py — All Pydantic models (request/response schemas)
"""

from pydantic import BaseModel
from typing import List, Optional


# ── Auth / Users ──────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: str
    full_name: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    role: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ── Frames ────────────────────────────────────────────────────────────────────

class Frame(BaseModel):
    id: str
    name: str
    type: str
    description: str
    price: float
    sizes: List[str]
    image_url: str
    inset_x: Optional[float] = 18.0
    inset_y: Optional[float] = 18.0
    frame_scale_x: Optional[float] = 1.0
    frame_scale_y: Optional[float] = 1.0


class FrameCreate(BaseModel):
    name: str
    type: str
    description: str
    price: float
    sizes: List[str]
    image_url: Optional[str] = ""
    inset_x: Optional[float] = 18.0
    inset_y: Optional[float] = 18.0
    frame_scale_x: Optional[float] = 1.0
    frame_scale_y: Optional[float] = 1.0


class FrameUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    sizes: Optional[List[str]] = None
    image_url: Optional[str] = None
    inset_x: Optional[float] = None
    inset_y: Optional[float] = None
    frame_scale_x: Optional[float] = None
    frame_scale_y: Optional[float] = None


# ── Orders ────────────────────────────────────────────────────────────────────

class OrderCreate(BaseModel):
    customer_name: str
    phone: str
    address: str
    email: Optional[str] = None
    frame_id: str
    size: str
    uploaded_image_url: str
    adjust_scale: Optional[float] = 1.0
    adjust_x: Optional[float] = 0.0
    adjust_y: Optional[float] = 0.0


class Order(OrderCreate):
    id: str
    status: str
    created_at: str
    customer_id: Optional[str] = None
