"""System, health check, and dashboard summary endpoints."""

import os
import socket
from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from ..dependencies import require_asisten_if_identified
from ..schemas import DashboardSummaryResponse
from ..store import store

router = APIRouter(prefix="/api", tags=["System & Dashboard"])


@router.get("/health")
def health_check() -> dict:
    """Return service status and instance identifier (useful for AWS ALB demos)."""
    instance_id = os.getenv("INSTANCE_NAME") or socket.gethostname()
    return {
        "status": "ok",
        "service": "labgear-api",
        "storage_mode": "in-memory-dict-json",
        "instance_id": instance_id,
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "counts": store.get_counts(),
    }


@router.get("/dashboard/summary", response_model=DashboardSummaryResponse)
def dashboard_summary() -> dict:
    """Aggregate KPI summary across Users, Equipments, and Loans."""
    return store.get_dashboard_summary()


@router.post("/system/reset")
def reset_demo_data(_: dict | None = Depends(require_asisten_if_identified)) -> dict:
    """Reset in-memory dict store back to initial hardcoded SEED_DATA."""
    store.reset()
    return {
        "message": "Data demo berhasil direset ke kondisi awal.",
        "summary": store.get_dashboard_summary(),
    }
