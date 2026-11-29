"""Equipments CRUD endpoints."""

from typing import Optional

from fastapi import APIRouter, Depends, Query, status

from ..dependencies import require_asisten_if_identified
from ..schemas import (
    EquipmentCategory,
    EquipmentCondition,
    EquipmentCreate,
    EquipmentResponse,
    EquipmentUpdate,
)
from ..store import store

router = APIRouter(prefix="/api/equipments", tags=["Equipments"])


@router.get("", response_model=list[EquipmentResponse])
def list_equipments(
    category: Optional[EquipmentCategory] = Query(default=None),
    available_only: bool = Query(default=False),
    condition: Optional[EquipmentCondition] = Query(default=None),
    search: Optional[str] = Query(default=None),
) -> list[dict]:
    return store.list_equipments(
        category=category.value if category else None,
        available_only=available_only,
        condition=condition.value if condition else None,
        search=search,
    )


@router.get("/{equipment_id}", response_model=EquipmentResponse)
def get_equipment(equipment_id: str) -> dict:
    return store.get_equipment(equipment_id)


@router.post("", response_model=EquipmentResponse, status_code=status.HTTP_201_CREATED)
def create_equipment(
    payload: EquipmentCreate,
    _: dict | None = Depends(require_asisten_if_identified),
) -> dict:
    return store.create_equipment(payload)


@router.put("/{equipment_id}", response_model=EquipmentResponse)
def update_equipment(
    equipment_id: str,
    payload: EquipmentUpdate,
    _: dict | None = Depends(require_asisten_if_identified),
) -> dict:
    return store.update_equipment(equipment_id, payload)


@router.delete("/{equipment_id}")
def delete_equipment(
    equipment_id: str,
    _: dict | None = Depends(require_asisten_if_identified),
) -> dict:
    return store.delete_equipment(equipment_id)
