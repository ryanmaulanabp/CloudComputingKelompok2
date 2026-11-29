# LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT

Aplikasi web terpisah (*decoupled frontend & backend*) untuk mengelola inventaris perangkat keras praktikum & IoT di laboratorium kampus (ESP32, Raspberry Pi, Sensor Ultrasonik, Multimeter, Arduino) serta transaksi peminjaman dan pengembalian alat secara real-time.

Dibangun untuk memenuhi **Tugas 9 — CAK3EAB3 Komputasi Awan dan Terdistribusi (Universitas Telkom)**:
- **3 Entitas dengan CRUD Penuh:** `Users`, `Equipments`, `Loans`
- **Tanpa Database:** Seluruh data dikelola menggunakan struktur data **`dict` Python & JSON seed** in-memory (`backend/app/store.py`)
- **Logika Lintas Entitas:** Peminjaman (`Loans`) otomatis mengikat ID `Users` dan mengurangi `available_stock` pada `Equipments`, sementara pengembalian (`Return`) atau pembatalan transaksi aktif otomatis memulihkan stok.
- **Role Switcher Ringan:** Mendukung peran `Mahasiswa` dan `Asisten Lab`.

---

## Struktur Proyek

- `docs/` — 6 Dokumen Perancangan ([PRD](./docs/01-PRD.md), [TRD](./docs/02-TRD.md), [AFD](./docs/03-AFD.md), [DBD](./docs/04-DBD.md), [BSD](./docs/05-BSD.md), [IPD](./docs/06-IPD.md))
- `backend/` — FastAPI REST API + In-Memory `dict` Store + Pytest
- `frontend/` — React + Vite + Tailwind CSS SPA

---

## Menjalankan Secara Lokal

### 1. Backend (FastAPI — Port `8000`)
```powershell
cd backend
.\.venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
```
- Swagger UI: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/api/health`

### 2. Frontend (Vite + React — Port `5173`)
```powershell
cd frontend
npm run dev
```
- Aplikasi Web: `http://localhost:5173`

### 3. Menjalankan Automated Tests (Backend)
```powershell
cd backend
.\.venv\Scripts\python -m pytest -v
```

---

## Catatan Deployment AWS Cloud (EC2 / Load Balancer)
1. Build frontend statis via `cd frontend && npm run build` (output di `frontend/dist/`).
2. Jalankan backend FastAPI dengan `--workers 1` agar data in-memory `dict` tetap konsisten dalam satu proses:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
   ```
3. Gunakan Nginx sebagai reverse proxy untuk menyajikan `frontend/dist/` di `/` dan meneruskan `/api/*` ke `http://127.0.0.1:8000`.
4. Endpoint `GET /api/health` mengembalikan `instance_id` (hostname / env `INSTANCE_NAME`) yang siap dipakai sebagai Health Check AWS ALB maupun demo algoritma Load Balancing (*Round-Robin*, *Least Connection*, *Least Response Time*).
