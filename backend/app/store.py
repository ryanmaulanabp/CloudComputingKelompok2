"""In-memory Python dict + hardcoded JSON seed store for LabGear (No Database)."""

from __future__ import annotations

import copy
import json
import threading
from datetime import datetime, timezone
from typing import Any, Optional

from .schemas import (
    EquipmentCreate,
    EquipmentUpdate,
    LoanCreate,
    LoanReturnRequest,
    LoanStatus,
    LoanUpdate,
    UserCreate,
    UserUpdate,
)


class LabGearError(Exception):
    """Domain error with explicit HTTP status code and machine-readable error_code."""

    def __init__(self, status_code: int, detail: str, error_code: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail
        self.error_code = error_code


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


SEED_DATA: dict[str, list[dict[str, Any]]] = {
    "users": [
        {
            "id": "usr-001",
            "nim_nip": "1301220001",
            "name": "Raka Pratama",
            "email": "raka.pratama@student.telkomuniversity.ac.id",
            "role": "mahasiswa",
            "department": "S1 Informatika",
            "phone": "081234567890",
            "created_at": "2026-11-01T08:00:00Z",
        },
        {
            "id": "usr-002",
            "nim_nip": "1301220045",
            "name": "Sinta Dewi",
            "email": "sinta.dewi@student.telkomuniversity.ac.id",
            "role": "mahasiswa",
            "department": "S1 Teknik Komputer",
            "phone": "081298765432",
            "created_at": "2026-11-01T08:05:00Z",
        },
        {
            "id": "usr-003",
            "nim_nip": "2100010012",
            "name": "Nadya Kusuma",
            "email": "nadya.kusuma@lab.telkomuniversity.ac.id",
            "role": "asisten",
            "department": "Lab Embedded & IoT",
            "phone": "085611223344",
            "created_at": "2026-11-01T07:30:00Z",
        },
    ],
    "equipments": [
        {
            "id": "eq-001",
            "code": "EQ-ESP32",
            "name": "ESP32 DevKit V1 (WiFi + BLE)",
            "category": "Microcontroller",
            "description": "Dual-core Tensilica LX6 240MHz, 30 pin GPIO, micro-USB.",
            "total_stock": 10,
            "available_stock": 8,
            "condition": "Baik",
            "location": "Rak A1 - Lab IoT",
            "created_at": "2026-11-01T07:00:00Z",
        },
        {
            "id": "eq-002",
            "code": "EQ-RPI4",
            "name": "Raspberry Pi 4 Model B (4GB)",
            "category": "Single-Board Computer",
            "description": "Quad-core Cortex-A72, 4GB RAM, Dual Micro-HDMI + adaptor.",
            "total_stock": 4,
            "available_stock": 3,
            "condition": "Baik",
            "location": "Rak A2 - Lemari SBC",
            "created_at": "2026-11-01T07:05:00Z",
        },
        {
            "id": "eq-003",
            "code": "EQ-HCSR04",
            "name": "Sensor Ultrasonik HC-SR04",
            "category": "Sensor",
            "description": "Sensor jarak ultrasonik 2cm - 400cm, 5V DC.",
            "total_stock": 15,
            "available_stock": 15,
            "condition": "Baik",
            "location": "Rak B1 - Laci Sensor",
            "created_at": "2026-11-01T07:10:00Z",
        },
        {
            "id": "eq-004",
            "code": "EQ-UT33D",
            "name": "Digital Multimeter UNI-T UT33D+",
            "category": "Alat Ukur",
            "description": "Pengukur tegangan AC/DC, arus, resistansi, dan kontinuitas.",
            "total_stock": 5,
            "available_stock": 5,
            "condition": "Baik",
            "location": "Rak C1 - Instrumen Ukur",
            "created_at": "2026-11-01T07:15:00Z",
        },
        {
            "id": "eq-005",
            "code": "EQ-UNO",
            "name": "Arduino Uno R3 + Kabel USB",
            "category": "Microcontroller",
            "description": "ATmega328P microcontroller board untuk praktikum dasar.",
            "total_stock": 8,
            "available_stock": 8,
            "condition": "Baik",
            "location": "Rak A1 - Lab IoT",
            "created_at": "2026-11-01T07:20:00Z",
        },
        {
            "id": "eq-006",
            "code": "EQ-DHT22",
            "name": "Sensor Suhu & Kelembaban DHT22",
            "category": "Sensor",
            "description": "Digital temperature & humidity sensor akurasi tinggi.",
            "total_stock": 12,
            "available_stock": 12,
            "condition": "Baik",
            "location": "Rak B1 - Laci Sensor",
            "created_at": "2026-11-01T07:25:00Z",
        },
        {
            "id": "eq-007",
            "code": "EQ-BBKIT",
            "name": "Breadboard 830 Point + Jumper Kit",
            "category": "Komponen & Aksesori",
            "description": "Paket prototipe solderless breadboard & 65 kabel jumper.",
            "total_stock": 12,
            "available_stock": 12,
            "condition": "Baik",
            "location": "Rak B3 - Komponen",
            "created_at": "2026-11-01T07:30:00Z",
        },
    ],
    "loans": [
        {
            "id": "ln-001",
            "loan_code": "LN-2026-001",
            "user_id": "usr-001",
            "equipment_id": "eq-001",
            "quantity": 2,
            "purpose": "Praktikum Modul 4 - MQTT Node ESP32",
            "status": "BORROWED",
            "borrowed_at": "2026-11-12T09:00:00Z",
            "due_date": "2026-11-19",
            "returned_at": None,
            "return_condition": None,
            "notes": "Dipakai berkelompok",
        },
        {
            "id": "ln-002",
            "loan_code": "LN-2026-002",
            "user_id": "usr-002",
            "equipment_id": "eq-002",
            "quantity": 1,
            "purpose": "Pengujian Edge Gateway IoT",
            "status": "BORROWED",
            "borrowed_at": "2026-11-13T13:30:00Z",
            "due_date": "2026-11-20",
            "returned_at": None,
            "return_condition": None,
            "notes": "Termasuk adaptor Type-C",
        },
        {
            "id": "ln-003",
            "loan_code": "LN-2026-003",
            "user_id": "usr-001",
            "equipment_id": "eq-004",
            "quantity": 1,
            "purpose": "Kalibrasi Rangkaian Sensor",
            "status": "RETURNED",
            "borrowed_at": "2026-11-08T10:00:00Z",
            "due_date": "2026-11-10",
            "returned_at": "2026-11-10T15:45:00Z",
            "return_condition": "Baik",
            "notes": "Dikembalikan lengkap dengan probe",
        },
    ],
}


class LabGearStore:
    """Thread-safe in-memory dict store initialized from hardcoded JSON/dict seed."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.users: dict[str, dict[str, Any]] = {}
        self.equipments: dict[str, dict[str, Any]] = {}
        self.loans: dict[str, dict[str, Any]] = {}
        self._user_seq = 0
        self._eq_seq = 0
        self._loan_seq = 0
        self.reset()

    def reset(self) -> None:
        """Reset all in-memory dicts to a fresh deep copy of SEED_DATA."""
        with self._lock:
            seed = copy.deepcopy(SEED_DATA)
            self.users = {item["id"]: item for item in seed["users"]}
            self.equipments = {item["id"]: item for item in seed["equipments"]}
            self.loans = {item["id"]: item for item in seed["loans"]}
            self._user_seq = len(self.users)
            self._eq_seq = len(self.equipments)
            self._loan_seq = len(self.loans)

    def to_json_snapshot(self) -> str:
        """Export current store state as formatted JSON string (no DB involved)."""
        with self._lock:
            payload = {
                "users": list(self.users.values()),
                "equipments": list(self.equipments.values()),
                "loans": list(self.loans.values()),
            }
            return json.dumps(payload, indent=2)

    # --- Internal Helpers ---

    def _has_active_loans_for_user(self, user_id: str) -> bool:
        return any(
            loan["user_id"] == user_id and loan["status"] == LoanStatus.BORROWED.value
            for loan in self.loans.values()
        )

    def _has_active_loans_for_equipment(self, equipment_id: str) -> bool:
        return any(
            loan["equipment_id"] == equipment_id
            and loan["status"] == LoanStatus.BORROWED.value
            for loan in self.loans.values()
        )

    def _enrich_loan(self, loan: dict[str, Any]) -> dict[str, Any]:
        """Join loan dict with User & Equipment summaries in O(1) dict lookup."""
        user = self.users.get(loan["user_id"])
        equipment = self.equipments.get(loan["equipment_id"])

        user_summary = (
            {
                "id": user["id"],
                "nim_nip": user["nim_nip"],
                "name": user["name"],
                "role": user["role"],
                "department": user["department"],
            }
            if user
            else loan.get("_user_snapshot")
            or {
                "id": loan["user_id"],
                "nim_nip": "-",
                "name": "[Pengguna Dihapus]",
                "role": "mahasiswa",
                "department": "-",
            }
        )

        equipment_summary = (
            {
                "id": equipment["id"],
                "code": equipment["code"],
                "name": equipment["name"],
                "category": equipment["category"],
                "location": equipment["location"],
                "available_stock": equipment["available_stock"],
                "total_stock": equipment["total_stock"],
            }
            if equipment
            else loan.get("_equipment_snapshot")
            or {
                "id": loan["equipment_id"],
                "code": "-",
                "name": "[Alat Dihapus]",
                "category": "-",
                "location": "-",
                "available_stock": 0,
                "total_stock": 0,
            }
        )

        clean_loan = {k: v for k, v in loan.items() if not k.startswith("_")}
        clean_loan["user"] = user_summary
        clean_loan["equipment"] = equipment_summary
        return clean_loan

    # --- System & Dashboard ---

    def get_counts(self) -> dict[str, int]:
        with self._lock:
            return {
                "users": len(self.users),
                "equipments": len(self.equipments),
                "loans": len(self.loans),
            }

    def get_dashboard_summary(self) -> dict[str, int]:
        with self._lock:
            total_units = sum(eq["total_stock"] for eq in self.equipments.values())
            available_units = sum(eq["available_stock"] for eq in self.equipments.values())
            active_loans = [
                ln for ln in self.loans.values() if ln["status"] == LoanStatus.BORROWED.value
            ]
            returned_loans = [
                ln for ln in self.loans.values() if ln["status"] == LoanStatus.RETURNED.value
            ]
            mahasiswa_count = sum(
                1 for u in self.users.values() if u["role"] == "mahasiswa"
            )
            asisten_count = sum(1 for u in self.users.values() if u["role"] == "asisten")
            return {
                "total_equipments": len(self.equipments),
                "total_units": total_units,
                "available_units": available_units,
                "borrowed_units": total_units - available_units,
                "active_loans_count": len(active_loans),
                "returned_loans_count": len(returned_loans),
                "total_users": len(self.users),
                "mahasiswa_count": mahasiswa_count,
                "asisten_count": asisten_count,
            }

    # --- Auth / Switch ---

    def switch_user(
        self, user_id: Optional[str] = None, nim_nip: Optional[str] = None
    ) -> dict[str, Any]:
        with self._lock:
            if user_id:
                user = self.users.get(user_id)
                if user:
                    return copy.deepcopy(user)
            if nim_nip:
                target = nim_nip.strip().lower()
                for user in self.users.values():
                    if user["nim_nip"].lower() == target:
                        return copy.deepcopy(user)
            raise LabGearError(
                404,
                "Pengguna dengan ID atau NIM/NIP tersebut tidak ditemukan.",
                "NOT_FOUND",
            )

    # --- Users CRUD ---

    def list_users(
        self, role: Optional[str] = None, search: Optional[str] = None
    ) -> list[dict[str, Any]]:
        with self._lock:
            items = list(self.users.values())
            if role:
                items = [u for u in items if u["role"] == role]
            if search:
                q = search.strip().lower()
                items = [
                    u
                    for u in items
                    if q in u["name"].lower()
                    or q in u["nim_nip"].lower()
                    or q in u["email"].lower()
                    or q in u["department"].lower()
                ]
            return copy.deepcopy(items)

    def get_user(self, user_id: str) -> dict[str, Any]:
        with self._lock:
            user = self.users.get(user_id)
            if not user:
                raise LabGearError(404, f"User '{user_id}' tidak ditemukan.", "NOT_FOUND")
            return copy.deepcopy(user)

    def create_user(self, payload: UserCreate) -> dict[str, Any]:
        with self._lock:
            for existing in self.users.values():
                if existing["nim_nip"].lower() == payload.nim_nip.lower():
                    raise LabGearError(
                        409,
                        f"NIM/NIP '{payload.nim_nip}' sudah terdaftar.",
                        "DUPLICATE_ENTRY",
                    )
                if existing["email"].lower() == str(payload.email).lower():
                    raise LabGearError(
                        409,
                        f"Email '{payload.email}' sudah terdaftar.",
                        "DUPLICATE_ENTRY",
                    )

            self._user_seq += 1
            new_id = f"usr-{self._user_seq:03d}"
            while new_id in self.users:
                self._user_seq += 1
                new_id = f"usr-{self._user_seq:03d}"

            record = {
                "id": new_id,
                "nim_nip": payload.nim_nip,
                "name": payload.name,
                "email": str(payload.email),
                "role": payload.role.value,
                "department": payload.department,
                "phone": payload.phone or "",
                "created_at": _utc_now_iso(),
            }
            self.users[new_id] = record
            return copy.deepcopy(record)

    def update_user(self, user_id: str, payload: UserUpdate) -> dict[str, Any]:
        with self._lock:
            user = self.users.get(user_id)
            if not user:
                raise LabGearError(404, f"User '{user_id}' tidak ditemukan.", "NOT_FOUND")

            updates = payload.model_dump(exclude_unset=True)
            if "nim_nip" in updates and updates["nim_nip"] is not None:
                for uid, existing in self.users.items():
                    if uid != user_id and existing["nim_nip"].lower() == updates["nim_nip"].lower():
                        raise LabGearError(
                            409,
                            f"NIM/NIP '{updates['nim_nip']}' sudah digunakan pengguna lain.",
                            "DUPLICATE_ENTRY",
                        )
            if "email" in updates and updates["email"] is not None:
                updates["email"] = str(updates["email"])
                for uid, existing in self.users.items():
                    if uid != user_id and existing["email"].lower() == updates["email"].lower():
                        raise LabGearError(
                            409,
                            f"Email '{updates['email']}' sudah digunakan pengguna lain.",
                            "DUPLICATE_ENTRY",
                        )
            if "role" in updates and updates["role"] is not None:
                updates["role"] = updates["role"].value

            for key, val in updates.items():
                if val is not None:
                    user[key] = val

            return copy.deepcopy(user)

    def delete_user(self, user_id: str) -> dict[str, str]:
        with self._lock:
            user = self.users.get(user_id)
            if not user:
                raise LabGearError(404, f"User '{user_id}' tidak ditemukan.", "NOT_FOUND")
            if self._has_active_loans_for_user(user_id):
                raise LabGearError(
                    409,
                    f"User '{user['name']}' tidak dapat dihapus karena masih memiliki peminjaman aktif (BORROWED).",
                    "ACTIVE_LOAN_DEPENDENCY",
                )
            # Snapshot deleted user summary onto historical RETURNED loans
            snapshot = {
                "id": user["id"],
                "nim_nip": user["nim_nip"],
                "name": f"{user['name']} (Dihapus)",
                "role": user["role"],
                "department": user["department"],
            }
            for loan in self.loans.values():
                if loan["user_id"] == user_id:
                    loan["_user_snapshot"] = snapshot

            del self.users[user_id]
            return {"message": f"User '{user['name']}' berhasil dihapus."}

    # --- Equipments CRUD ---

    def list_equipments(
        self,
        category: Optional[str] = None,
        available_only: bool = False,
        condition: Optional[str] = None,
        search: Optional[str] = None,
    ) -> list[dict[str, Any]]:
        with self._lock:
            items = list(self.equipments.values())
            if category:
                items = [eq for eq in items if eq["category"] == category]
            if available_only:
                items = [eq for eq in items if eq["available_stock"] > 0]
            if condition:
                items = [eq for eq in items if eq["condition"] == condition]
            if search:
                q = search.strip().lower()
                items = [
                    eq
                    for eq in items
                    if q in eq["name"].lower()
                    or q in eq["code"].lower()
                    or q in eq["category"].lower()
                    or q in eq["location"].lower()
                ]
            return copy.deepcopy(items)

    def get_equipment(self, equipment_id: str) -> dict[str, Any]:
        with self._lock:
            eq = self.equipments.get(equipment_id)
            if not eq:
                raise LabGearError(
                    404, f"Alat '{equipment_id}' tidak ditemukan.", "NOT_FOUND"
                )
            return copy.deepcopy(eq)

    def create_equipment(self, payload: EquipmentCreate) -> dict[str, Any]:
        with self._lock:
            for existing in self.equipments.values():
                if existing["code"].lower() == payload.code.lower():
                    raise LabGearError(
                        409,
                        f"Kode alat '{payload.code}' sudah terdaftar.",
                        "DUPLICATE_ENTRY",
                    )

            self._eq_seq += 1
            new_id = f"eq-{self._eq_seq:03d}"
            while new_id in self.equipments:
                self._eq_seq += 1
                new_id = f"eq-{self._eq_seq:03d}"

            record = {
                "id": new_id,
                "code": payload.code.upper(),
                "name": payload.name,
                "category": payload.category.value,
                "description": payload.description or "",
                "total_stock": payload.total_stock,
                "available_stock": payload.total_stock,
                "condition": payload.condition.value,
                "location": payload.location,
                "created_at": _utc_now_iso(),
            }
            self.equipments[new_id] = record
            return copy.deepcopy(record)

    def update_equipment(
        self, equipment_id: str, payload: EquipmentUpdate
    ) -> dict[str, Any]:
        with self._lock:
            eq = self.equipments.get(equipment_id)
            if not eq:
                raise LabGearError(
                    404, f"Alat '{equipment_id}' tidak ditemukan.", "NOT_FOUND"
                )

            updates = payload.model_dump(exclude_unset=True)
            if "code" in updates and updates["code"] is not None:
                updates["code"] = updates["code"].upper()
                for eid, existing in self.equipments.items():
                    if eid != equipment_id and existing["code"].lower() == updates["code"].lower():
                        raise LabGearError(
                            409,
                            f"Kode alat '{updates['code']}' sudah digunakan alat lain.",
                            "DUPLICATE_ENTRY",
                        )

            if "total_stock" in updates and updates["total_stock"] is not None:
                new_total = updates["total_stock"]
                borrowed_count = eq["total_stock"] - eq["available_stock"]
                if new_total < borrowed_count:
                    raise LabGearError(
                        409,
                        f"Total stok tidak boleh kurang dari jumlah yang sedang dipinjam ({borrowed_count} unit).",
                        "INVALID_STOCK_REDUCTION",
                    )
                eq["total_stock"] = new_total
                eq["available_stock"] = new_total - borrowed_count
                del updates["total_stock"]

            if "category" in updates and updates["category"] is not None:
                updates["category"] = updates["category"].value
            if "condition" in updates and updates["condition"] is not None:
                updates["condition"] = updates["condition"].value

            for key, val in updates.items():
                if val is not None:
                    eq[key] = val

            return copy.deepcopy(eq)

    def delete_equipment(self, equipment_id: str) -> dict[str, str]:
        with self._lock:
            eq = self.equipments.get(equipment_id)
            if not eq:
                raise LabGearError(
                    404, f"Alat '{equipment_id}' tidak ditemukan.", "NOT_FOUND"
                )
            if self._has_active_loans_for_equipment(equipment_id):
                raise LabGearError(
                    409,
                    f"Alat '{eq['name']}' tidak dapat dihapus karena masih ada unit yang sedang dipinjam (BORROWED).",
                    "ACTIVE_LOAN_DEPENDENCY",
                )
            snapshot = {
                "id": eq["id"],
                "code": eq["code"],
                "name": f"{eq['name']} (Dihapus)",
                "category": eq["category"],
                "location": eq["location"],
                "available_stock": 0,
                "total_stock": 0,
            }
            for loan in self.loans.values():
                if loan["equipment_id"] == equipment_id:
                    loan["_equipment_snapshot"] = snapshot

            del self.equipments[equipment_id]
            return {"message": f"Alat '{eq['name']}' berhasil dihapus."}

    # --- Loans CRUD & Multi-Entity Stock Logic ---

    def list_loans(
        self,
        status: Optional[str] = None,
        user_id: Optional[str] = None,
        equipment_id: Optional[str] = None,
        search: Optional[str] = None,
    ) -> list[dict[str, Any]]:
        with self._lock:
            enriched = [self._enrich_loan(ln) for ln in self.loans.values()]
            if status:
                enriched = [ln for ln in enriched if ln["status"] == status]
            if user_id:
                enriched = [ln for ln in enriched if ln["user_id"] == user_id]
            if equipment_id:
                enriched = [ln for ln in enriched if ln["equipment_id"] == equipment_id]
            if search:
                q = search.strip().lower()
                enriched = [
                    ln
                    for ln in enriched
                    if q in ln["loan_code"].lower()
                    or q in ln["purpose"].lower()
                    or q in ln["user"]["name"].lower()
                    or q in ln["user"]["nim_nip"].lower()
                    or q in ln["equipment"]["name"].lower()
                    or q in ln["equipment"]["code"].lower()
                ]
            # Sort newest borrowed_at first
            enriched.sort(key=lambda item: item["borrowed_at"], reverse=True)
            return enriched

    def get_loan(self, loan_id: str) -> dict[str, Any]:
        with self._lock:
            loan = self.loans.get(loan_id)
            if not loan:
                raise LabGearError(
                    404, f"Transaksi peminjaman '{loan_id}' tidak ditemukan.", "NOT_FOUND"
                )
            return self._enrich_loan(loan)

    def create_loan(self, payload: LoanCreate) -> dict[str, Any]:
        """Multi-entity transaction: binds User + deducts Equipment stock + creates Loan."""
        with self._lock:
            user = self.users.get(payload.user_id)
            if not user:
                raise LabGearError(
                    404, f"User '{payload.user_id}' tidak ditemukan.", "NOT_FOUND"
                )
            equipment = self.equipments.get(payload.equipment_id)
            if not equipment:
                raise LabGearError(
                    404,
                    f"Alat '{payload.equipment_id}' tidak ditemukan.",
                    "NOT_FOUND",
                )

            if equipment["available_stock"] < payload.quantity:
                raise LabGearError(
                    409,
                    f"Stok {equipment['name']} tidak mencukupi (tersedia: {equipment['available_stock']}, diminta: {payload.quantity}).",
                    "INSUFFICIENT_STOCK",
                )

            # Atomic stock deduction
            equipment["available_stock"] -= payload.quantity

            self._loan_seq += 1
            new_id = f"ln-{self._loan_seq:03d}"
            while new_id in self.loans:
                self._loan_seq += 1
                new_id = f"ln-{self._loan_seq:03d}"

            loan_code = f"LN-2026-{self._loan_seq:03d}"
            record = {
                "id": new_id,
                "loan_code": loan_code,
                "user_id": payload.user_id,
                "equipment_id": payload.equipment_id,
                "quantity": payload.quantity,
                "purpose": payload.purpose,
                "status": LoanStatus.BORROWED.value,
                "borrowed_at": _utc_now_iso(),
                "due_date": payload.due_date.isoformat(),
                "returned_at": None,
                "return_condition": None,
                "notes": payload.notes or "",
            }
            self.loans[new_id] = record
            return self._enrich_loan(record)

    def update_loan(self, loan_id: str, payload: LoanUpdate) -> dict[str, Any]:
        with self._lock:
            loan = self.loans.get(loan_id)
            if not loan:
                raise LabGearError(
                    404, f"Transaksi peminjaman '{loan_id}' tidak ditemukan.", "NOT_FOUND"
                )

            updates = payload.model_dump(exclude_unset=True)
            if "quantity" in updates and updates["quantity"] is not None:
                new_qty = updates["quantity"]
                if new_qty != loan["quantity"]:
                    if loan["status"] != LoanStatus.BORROWED.value:
                        raise LabGearError(
                            400,
                            "Jumlah unit tidak dapat diubah karena transaksi sudah dikembalikan.",
                            "INVALID_STATE_TRANSITION",
                        )
                    equipment = self.equipments.get(loan["equipment_id"])
                    if not equipment:
                        raise LabGearError(
                            404, "Alat terkait tidak ditemukan.", "NOT_FOUND"
                        )
                    delta = new_qty - loan["quantity"]
                    if delta > 0 and equipment["available_stock"] < delta:
                        raise LabGearError(
                            409,
                            f"Stok tambahan tidak mencukupi (tersedia: {equipment['available_stock']}, butuh tambahan: {delta}).",
                            "INSUFFICIENT_STOCK",
                        )
                    equipment["available_stock"] = min(
                        equipment["total_stock"], equipment["available_stock"] - delta
                    )
                    loan["quantity"] = new_qty
                del updates["quantity"]

            if "due_date" in updates and updates["due_date"] is not None:
                updates["due_date"] = updates["due_date"].isoformat()

            for key, val in updates.items():
                if val is not None:
                    loan[key] = val

            return self._enrich_loan(loan)

    def return_loan(
        self, loan_id: str, payload: Optional[LoanReturnRequest] = None
    ) -> dict[str, Any]:
        """Multi-entity transaction: marks Loan RETURNED + restores Equipment stock."""
        with self._lock:
            loan = self.loans.get(loan_id)
            if not loan:
                raise LabGearError(
                    404, f"Transaksi peminjaman '{loan_id}' tidak ditemukan.", "NOT_FOUND"
                )
            if loan["status"] == LoanStatus.RETURNED.value:
                raise LabGearError(
                    409,
                    f"Transaksi '{loan['loan_code']}' sudah berstatus RETURNED.",
                    "ALREADY_RETURNED",
                )

            equipment = self.equipments.get(loan["equipment_id"])
            if equipment:
                equipment["available_stock"] = min(
                    equipment["total_stock"],
                    equipment["available_stock"] + loan["quantity"],
                )
                if payload and payload.return_condition:
                    equipment["condition"] = payload.return_condition.value

            loan["status"] = LoanStatus.RETURNED.value
            loan["returned_at"] = _utc_now_iso()
            loan["return_condition"] = (
                payload.return_condition.value if payload else "Baik"
            )
            if payload and payload.notes is not None:
                loan["notes"] = payload.notes

            return self._enrich_loan(loan)

    def delete_loan(self, loan_id: str) -> dict[str, str]:
        with self._lock:
            loan = self.loans.get(loan_id)
            if not loan:
                raise LabGearError(
                    404, f"Transaksi peminjaman '{loan_id}' tidak ditemukan.", "NOT_FOUND"
                )
            # If still BORROWED, restore stock before deleting transaction
            if loan["status"] == LoanStatus.BORROWED.value:
                equipment = self.equipments.get(loan["equipment_id"])
                if equipment:
                    equipment["available_stock"] = min(
                        equipment["total_stock"],
                        equipment["available_stock"] + loan["quantity"],
                    )
            del self.loans[loan_id]
            return {"message": f"Transaksi '{loan['loan_code']}' berhasil dihapus."}


store = LabGearStore()
