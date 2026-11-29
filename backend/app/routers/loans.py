"""Loans CRUD and multi-entity stock transaction endpoints."""

from typing import Optional

from fastapi import APIRouter, Body, Depends, Query, status

from ..dependencies import get_optional_active_user
from ..schemas import (
    LoanCreate,
    LoanResponse,
    LoanReturnRequest,
    LoanStatus,
    LoanUpdate,
    UserRole,
)
from ..store import LabGearError, store

router = APIRouter(prefix="/api/loans", tags=["Loans"])


def _ensure_loan_owner_or_asisten(
    caller: Optional[dict], target_user_id: str, action_label: str
) -> None:
    if (
        caller
        and caller["role"] == UserRole.MAHASISWA.value
        and caller["id"] != target_user_id
    ):
        raise LabGearError(
            403,
            f"Mahasiswa hanya dapat {action_label} atas nama akunnya sendiri.",
            "FORBIDDEN_ROLE",
        )


@router.get("", response_model=list[LoanResponse])
def list_loans(
    status_filter: Optional[LoanStatus] = Query(default=None, alias="status"),
    user_id: Optional[str] = Query(default=None),
    equipment_id: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
) -> list[dict]:
    return store.list_loans(
        status=status_filter.value if status_filter else None,
        user_id=user_id,
        equipment_id=equipment_id,
        search=search,
    )


@router.get("/{loan_id}", response_model=LoanResponse)
def get_loan(loan_id: str) -> dict:
    return store.get_loan(loan_id)


@router.post("", response_model=LoanResponse, status_code=status.HTTP_201_CREATED)
def create_loan(
    payload: LoanCreate,
    caller: Optional[dict] = Depends(get_optional_active_user),
) -> dict:
    _ensure_loan_owner_or_asisten(caller, payload.user_id, "mengajukan peminjaman")
    return store.create_loan(payload)


@router.put("/{loan_id}", response_model=LoanResponse)
def update_loan(
    loan_id: str,
    payload: LoanUpdate,
    caller: Optional[dict] = Depends(get_optional_active_user),
) -> dict:
    existing = store.get_loan(loan_id)
    _ensure_loan_owner_or_asisten(caller, existing["user_id"], "mengubah peminjaman")
    return store.update_loan(loan_id, payload)


@router.post("/{loan_id}/return", response_model=LoanResponse)
def return_loan(
    loan_id: str,
    payload: Optional[LoanReturnRequest] = Body(default=None),
    caller: Optional[dict] = Depends(get_optional_active_user),
) -> dict:
    existing = store.get_loan(loan_id)
    _ensure_loan_owner_or_asisten(caller, existing["user_id"], "mengembalikan alat")
    return store.return_loan(loan_id, payload)


@router.delete("/{loan_id}")
def delete_loan(
    loan_id: str,
    caller: Optional[dict] = Depends(get_optional_active_user),
) -> dict:
    existing = store.get_loan(loan_id)
    _ensure_loan_owner_or_asisten(caller, existing["user_id"], "menghapus peminjaman")
    return store.delete_loan(loan_id)
