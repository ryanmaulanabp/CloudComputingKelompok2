"""FastAPI application entrypoint for LabGear."""

import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .routers import equipments, loans, system, users
from .store import LabGearError

app = FastAPI(
    title="LabGear API — Sistem Peminjaman Inventaris Alat Praktikum & IoT",
    description=(
        "Backend REST API menggunakan penyimpanan in-memory Python dict & JSON seed "
        "(tanpa database) untuk Tugas 9 Komputasi Awan dan Terdistribusi."
    ),
    version="1.0.0",
)

cors_origins_raw = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,*"
)
cors_origins = [origin.strip() for origin in cors_origins_raw.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(LabGearError)
async def labgear_error_handler(_: Request, exc: LabGearError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "error_code": exc.error_code},
    )


app.include_router(system.router)
app.include_router(users.router)
app.include_router(equipments.router)
app.include_router(loans.router)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "app": "LabGear API",
        "docs": "/docs",
        "health": "/api/health",
    }
