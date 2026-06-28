"""
app/auth/router.py — Authentication endpoints (register, login, me)
"""

import uuid
from datetime import datetime

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm

from app.database import db
from app.models import UserRegister, UserOut, Token
from app.auth.utils import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

router = APIRouter(prefix="/api/auth", tags=["Auth"])


# ── Helpers ────────────────────────────────────────────────────────────────────

def _get_user_by_email(email: str):
    return next((u for u in db["users"] if u["email"] == email), None)


def _user_out(user: dict) -> UserOut:
    return UserOut(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        role=user["role"],
    )


def _make_token_response(user: dict) -> Token:
    token = create_access_token(data={"sub": user["id"], "role": user["role"]})
    return Token(access_token=token, token_type="bearer", user=_user_out(user))


# ── Routes ─────────────────────────────────────────────────────────────────────

@router.post("/register", response_model=Token)
async def register(payload: UserRegister):
    """Create a new customer account."""
    if _get_user_by_email(payload.email):
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = {
        "id": str(uuid.uuid4()),
        "email": payload.email,
        "full_name": payload.full_name,
        "hashed_password": hash_password(payload.password),
        "role": "customer",
        "created_at": datetime.utcnow().isoformat(),
    }
    db["users"].append(new_user)
    return _make_token_response(new_user)


@router.post("/login", response_model=Token)
async def login(payload: UserRegister):
    """Login for both customers and admins (JSON body)."""
    user = _get_user_by_email(payload.email)
    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return _make_token_response(user)


@router.post("/token")
async def login_form(form_data: OAuth2PasswordRequestForm = Depends()):
    """OAuth2 form-based login (used by Swagger UI's Authorize button)."""
    user = _get_user_by_email(form_data.username)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(data={"sub": user["id"], "role": user["role"]})
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me", response_model=UserOut)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Return the currently authenticated user's profile."""
    return _user_out(current_user)
