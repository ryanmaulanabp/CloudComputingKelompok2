"""Users CRUD and lightweight Role Switcher endpoints."""

from typing import Optional

from fastapi import APIRouter, Depends, Query, status

from ..dependencies import require_asisten_if_identified
from ..schemas import AuthSwitchRequest, UserCreate, UserResponse, UserRole, UserUpdate
from ..store import store

router = APIRouter(prefix="/api", tags=["Users & Role Switcher"])


@router.post("/auth/switch", response_model=UserResponse)
def switch_active_user(payload: AuthSwitchRequest) -> dict:
    """Switch active role/user based on user_id or nim_nip."""
    return store.switch_user(user_id=payload.user_id, nim_nip=payload.nim_nip)


@router.get("/users", response_model=list[UserResponse])
def list_users(
    role: Optional[UserRole] = Query(default=None),
    search: Optional[str] = Query(default=None),
) -> list[dict]:
    return store.list_users(role=role.value if role else None, search=search)


@router.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: str) -> dict:
    return store.get_user(user_id)


@router.post("/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    _: dict | None = Depends(require_asisten_if_identified),
) -> dict:
    return store.create_user(payload)


@router.put("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: str,
    payload: UserUpdate,
    _: dict | None = Depends(require_asisten_if_identified),
) -> dict:
    return store.update_user(user_id, payload)


@router.delete("/users/{user_id}")
def delete_user(
    user_id: str,
    _: dict | None = Depends(require_asisten_if_identified),
) -> dict:
    return store.delete_user(user_id)
