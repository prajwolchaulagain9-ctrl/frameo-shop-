"""
app/database.py — In-memory database (replace with PostgreSQL/Supabase in production)
"""

import uuid
from datetime import datetime
from app.auth.utils import hash_password

# ──────────────────────────────────────────────────────────────────────────────
# Single dict that acts as our in-memory store.
# Structure mirrors what a real DB would have as tables.
# ──────────────────────────────────────────────────────────────────────────────

db: dict = {
    # ── Frames ───────────────────────────────────────────────────────────────
    "frames": [
        {
            "id": "1",
            "name": "Classic Wooden Frame",
            "type": "Wooden",
            "description": "A timeless wooden frame crafted from natural oak, suitable for any decor style.",
            "price": 25.0,
            "sizes": ["8x10", "11x14", "16x20"],
            "image_url": "",
        },
        {
            "id": "2",
            "name": "Modern Metal Edge",
            "type": "Metal",
            "description": "Sleek brushed-metal edges for a minimalist, contemporary look.",
            "price": 30.0,
            "sizes": ["8x10", "16x20"],
            "image_url": "",
        },
        {
            "id": "3",
            "name": "Crystal Acrylic Frame",
            "type": "Acrylic",
            "description": "High-clarity acrylic frame for a museum-quality float effect.",
            "price": 40.0,
            "sizes": ["8x10", "11x14", "20x24"],
            "image_url": "",
        },
        {
            "id": "4",
            "name": "Gallery Canvas Wrap",
            "type": "Canvas",
            "description": "Gallery-wrapped canvas print stretched over a solid pine frame.",
            "price": 35.0,
            "sizes": ["12x16", "16x20", "24x36"],
            "image_url": "",
        },
    ],

    # ── Orders ────────────────────────────────────────────────────────────────
    "orders": [],

    # ── Users (admin pre-seeded) ──────────────────────────────────────────────
    "users": [
        {
            "id": "admin-static-id-001",
            "email": "admin@framestudio.com",
            "full_name": "Studio Admin",
            "hashed_password": hash_password("admin123"),
            "role": "admin",
            "created_at": datetime.utcnow().isoformat(),
        }
    ],
}
