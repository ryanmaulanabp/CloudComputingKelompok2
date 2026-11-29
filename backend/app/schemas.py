"""Pydantic schemas and enums for LabGear API."""

from datetime import date
from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator


class UserRole(str, Enum):
    MAHASISWA = "mahasiswa"
    ASISTEN = "asisten"


class EquipmentCategory(str, Enum):
    MICROCONTROLLER = "Microcontroller"
    SBC = "Single-Board Computer"
    SENSOR = "Sensor"
    ALAT_UKUR = "Alat Ukur"
    KOMPONEN = "Komponen & Aksesori"


class EquipmentCondition(str, Enum):
    BAIK = "Baik"
    PERLU_KALIBRASI = "Perlu Kalibrasi"
    RUSAK_RINGAN = "Rusak Ringan"


class LoanStatus(str, Enum):
    BORROWED = "BORROWED"
    RETURNED = "RETURNED"


def _strip_text(value: Optional[str]) -> Optional[str]:
    return value.strip() if isinstance(value, str) else value


# --- Users ---


class UserBase(BaseModel):
    nim_nip: str = Field(..., min_length=5, max_length=30)
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    role: UserRole
    department: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(default="", max_length=30)

    @field_validator("nim_nip", "name", "department", "phone", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class UserCreate(UserBase):
    pass


class UserUpdate(BaseModel):
    nim_nip: Optional[str] = Field(default=None, min_length=5, max_length=30)
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    email: Optional[EmailStr] = None
    role: Optional[UserRole] = None
    department: Optional[str] = Field(default=None, min_length=2, max_length=100)
    phone: Optional[str] = Field(default=None, max_length=30)

    @field_validator("nim_nip", "name", "department", "phone", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class UserResponse(UserBase):
    id: str
    created_at: str


class AuthSwitchRequest(BaseModel):
    user_id: Optional[str] = None
    nim_nip: Optional[str] = None


# --- Equipments ---


class EquipmentBase(BaseModel):
    code: str = Field(..., min_length=2, max_length=30)
    name: str = Field(..., min_length=2, max_length=120)
    category: EquipmentCategory
    description: str = Field(default="", max_length=500)
    total_stock: int = Field(..., ge=0, le=10000)
    condition: EquipmentCondition = EquipmentCondition.BAIK
    location: str = Field(..., min_length=2, max_length=100)

    @field_validator("code", "name", "description", "location", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class EquipmentCreate(EquipmentBase):
    pass


class EquipmentUpdate(BaseModel):
    code: Optional[str] = Field(default=None, min_length=2, max_length=30)
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    category: Optional[EquipmentCategory] = None
    description: Optional[str] = Field(default=None, max_length=500)
    total_stock: Optional[int] = Field(default=None, ge=0, le=10000)
    condition: Optional[EquipmentCondition] = None
    location: Optional[str] = Field(default=None, min_length=2, max_length=100)

    @field_validator("code", "name", "description", "location", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class EquipmentResponse(EquipmentBase):
    id: str
    available_stock: int
    created_at: str


# --- Loans ---


class LoanCreate(BaseModel):
    user_id: str = Field(..., min_length=1)
    equipment_id: str = Field(..., min_length=1)
    quantity: int = Field(..., ge=1, le=1000)
    purpose: str = Field(..., min_length=3, max_length=250)
    due_date: date
    notes: str = Field(default="", max_length=300)

    @field_validator("user_id", "equipment_id", "purpose", "notes", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class LoanUpdate(BaseModel):
    quantity: Optional[int] = Field(default=None, ge=1, le=1000)
    purpose: Optional[str] = Field(default=None, min_length=3, max_length=250)
    due_date: Optional[date] = None
    notes: Optional[str] = Field(default=None, max_length=300)

    @field_validator("purpose", "notes", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class LoanReturnRequest(BaseModel):
    return_condition: EquipmentCondition = EquipmentCondition.BAIK
    notes: Optional[str] = Field(default=None, max_length=300)

    @field_validator("notes", mode="before")
    @classmethod
    def clean_strings(cls, v: Optional[str]) -> Optional[str]:
        return _strip_text(v)


class LoanUserSummary(BaseModel):
    id: str
    nim_nip: str
    name: str
    role: str
    department: str


class LoanEquipmentSummary(BaseModel):
    id: str
    code: str
    name: str
    category: str
    location: str
    available_stock: int
    total_stock: int


class LoanResponse(BaseModel):
    id: str
    loan_code: str
    user_id: str
    equipment_id: str
    quantity: int
    purpose: str
    status: LoanStatus
    borrowed_at: str
    due_date: str
    returned_at: Optional[str] = None
    return_condition: Optional[str] = None
    notes: str = ""
    user: LoanUserSummary
    equipment: LoanEquipmentSummary


# --- System & Dashboard ---


class DashboardSummaryResponse(BaseModel):
    total_equipments: int
    total_units: int
    available_units: int
    borrowed_units: int
    active_loans_count: int
    returned_loans_count: int
    total_users: int
    mahasiswa_count: int
    asisten_count: int
