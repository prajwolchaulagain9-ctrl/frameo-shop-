"""
app/routers/orders.py — Order management
  - POST /api/orders              → authenticated customers / admin
  - GET  /api/orders              → admin sees all; customer sees own
  - PATCH /api/orders/{id}/status → admin only
"""

import uuid
from datetime import datetime
from typing import List

from fastapi import APIRouter, HTTPException, Depends

from app.database import db
from app.models import Order, OrderCreate
from app.auth.utils import get_current_user, get_current_admin, get_current_customer

router = APIRouter(prefix="/api/orders", tags=["Orders"])

VALID_STATUSES = {"Pending", "Confirmed", "Processing", "Completed", "Delivered", "Cancelled"}


@router.post("", response_model=Order)
async def create_order(
    payload: OrderCreate,
    current_user: dict = Depends(get_current_customer),
):
    new_order = {
        **payload.dict(),
        "id": str(uuid.uuid4()),
        "status": "Pending",
        "created_at": datetime.utcnow().isoformat(),
        "customer_id": current_user["id"],
    }
    db["orders"].append(new_order)
    return new_order


@router.get("", response_model=List[Order])
async def get_orders(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        return db["orders"]
    return [o for o in db["orders"] if o.get("customer_id") == current_user["id"]]


@router.patch("/{order_id}/status")
async def update_order_status(
    order_id: str,
    status: str,
    _: dict = Depends(get_current_admin),
):
    if status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Allowed values: {VALID_STATUSES}",
        )
    for order in db["orders"]:
        if order["id"] == order_id:
            order["status"] = status
            return order
    raise HTTPException(status_code=404, detail="Order not found")
