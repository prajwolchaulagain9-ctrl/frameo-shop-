"""
app/routers/admin.py — Admin-only endpoints
  - GET /api/admin/stats      → dashboard analytics
  - GET /api/admin/customers  → list all registered customers
"""

from fastapi import APIRouter, Depends

from app.database import db
from app.auth.utils import get_current_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/stats")
async def get_stats(_: dict = Depends(get_current_admin)):
    orders = db["orders"]
    return {
        "total_orders": len(orders),
        "pending":       sum(1 for o in orders if o["status"] == "Pending"),
        "processing":    sum(1 for o in orders if o["status"] == "Processing"),
        "completed":     sum(1 for o in orders if o["status"] in ("Completed", "Delivered")),
        "total_customers": sum(1 for u in db["users"] if u["role"] == "customer"),
    }


@router.get("/customers")
async def get_customers(_: dict = Depends(get_current_admin)):
    return [
        {
            "id":         u["id"],
            "email":      u["email"],
            "full_name":  u["full_name"],
            "created_at": u["created_at"],
        }
        for u in db["users"]
        if u["role"] == "customer"
    ]
