"""Request dependencies for lightweight Role Switcher authorization."""

from typing import Any, Optional

from fastapi import Header

from .schemas import UserRole
from .store import LabGearError, store


def get_optional_active_user(
    x_user_id: Optional[str] = Header(default=None, alias="X-User-Id"),
) -> Optional[dict[str, Any]]:
    """Resolve active user when X-User-Id header is provided."""
    if not x_user_id:
        return None
    return store.get_user(x_user_id.strip())


def require_asisten_if_identified(
    x_user_id: Optional[str] = Header(default=None, alias="X-User-Id"),
) -> Optional[dict[str, Any]]:
    """Enforce Asisten Lab role when X-User-Id header is sent by frontend."""
    if not x_user_id:
        return None
    user = store.get_user(x_user_id.strip())
    if user["role"] != UserRole.ASISTEN.value:
        raise LabGearError(
            403,
            "Aksi ini hanya dapat dilakukan oleh Asisten Lab.",
            "FORBIDDEN_ROLE",
        )
    return user
