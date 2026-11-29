# LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT

<p>
  <img src="https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%206-111111?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19 + Vite 6" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-111111?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-111111?style=for-the-badge&logo=fastapi&logoColor=009688" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Storage-In--Memory%20Dict%20%2F%20JSON-FF5500?style=for-the-badge" alt="In-Memory Dict Storage" />
</p>

Aplikasi web terpisah (*decoupled client-server architecture*) untuk mengelola katalog inventaris perangkat keras praktikum & IoT laboratorium (ESP32, Raspberry Pi, Sensor Ultrasonik, Multimeter, Arduino) serta transaksi peminjaman dan pengembalian alat secara *real-time*.

Dibangun untuk memenuhi tugas mata kuliah **CAK3EAB3 — Komputasi Awan dan Terdistribusi**, Program Studi S1 Informatika, **Universitas Telkom**.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur & Tech Stack](#arsitektur--tech-stack)
- [Struktur Proyek](#struktur-proyek)
- [Dokumentasi Perancangan](#dokumentasi-perancangan)
- [Panduan Menjalankan Secara Lokal](#panduan-menjalankan-secara-lokal)
- [Ringkasan Endpoint REST API](#ringkasan-endpoint-rest-api)
- [Catatan Deployment Cloud (AWS EC2 & ALB)](#catatan-deployment-cloud-aws-ec2--alb)
- [Tim Pengembang](#tim-pengembang)

---

## Fitur Utama

- **3 Entitas CRUD Penuh (`Users`, `Equipments`, `Loans`):** Pengelolaan pengguna, inventaris alat laboratorium, serta log transaksi peminjaman dan pengembalian.
- **Sinkronisasi Stok Lintas Entitas:** Pengajuan peminjaman (`Loans`) otomatis mengikat ID peminjam (`Users`) dan mengurangi `available_stock` pada `Equipments`; pengembalian atau pembatalan transaksi aktif otomatis memulihkan stok.
- **Penyimpanan Tanpa Database:** Seluruh state dikelola menggunakan struktur data **`dict` Python & JSON seed** *in-memory* pada [`backend/app/store.py`](./backend/app/store.py), dilengkapi fitur *reset data demo*.
- **Role Switcher Ringan:** Mendukung perpindahan peran cepat antara **Mahasiswa** dan **Asisten Lab** melalui header aplikasi (`POST /api/auth/switch`).
- **Telemetri & Health Check:** Endpoint `GET /api/health` mengekspos `instance_id` (hostname / variabel lingkungan `INSTANCE_NAME`) untuk kebutuhan *health check* maupun pengujian *load balancing*.
- **Antarmuka Neo-Brutalist Industrial Lab:** Desain kontras tinggi berorientasi *hardware bench* dengan filter kategori, pencarian instan, indikator rasio stok `tabular-nums`, dan notifikasi *toast*.

---

## Arsitektur & Tech Stack

Komunikasi antara **Frontend** dan **Backend** menggunakan protokol **HTTP REST (`/api/*`)**. Pada mode pengembangan lokal, Vite *dev server* meneruskan seluruh permintaan `/api` ke server FastAPI melalui proxy di [`frontend/vite.config.js`](./frontend/vite.config.js).

| Lapisan | Teknologi | Peran |
|---|---|---|
| **Frontend (SPA)** | React 19, Vite 6, Tailwind CSS v4, Lucide React | Antarmuka pengguna, katalog alat, manajemen CRUD, dan *role switcher* |
| **Backend (REST API)** | Python, FastAPI, Uvicorn, Pydantic v2 | Validasi skema, aturan bisnis lintas entitas, dan penyajian REST API |
| **Data Store** | Python `dict` + JSON Seed | Penyimpanan *in-memory* tanpa database eksternal |
| **Testing** | Pytest, HTTPX | Pengujian otomatis endpoint REST API dan konsistensi stok |

---

## Struktur Proyek

```text
.
├── backend/
│   ├── app/
│   │   ├── routers/            # Router endpoint (system, users, equipments, loans)
│   │   ├── dependencies.py     # Resolusi konteks peran aktif
│   │   ├── main.py             # Entrypoint aplikasi FastAPI & konfigurasi CORS
│   │   ├── schemas.py          # Skema request/response Pydantic
│   │   └── store.py            # In-memory dict store, JSON seed, & business logic
│   ├── tests/
│   │   └── test_api.py         # Suite pengujian otomatis Pytest
│   └── requirements.txt        # Dependensi Python backend
├── frontend/
│   ├── src/
│   │   ├── components/         # Komponen UI reusable (Modal, Card, Table, Navbar)
│   │   ├── context/            # State global aplikasi & peran aktif
│   │   ├── pages/              # Halaman utama (Katalog, Log Pinjam, Inventaris, Users)
│   │   ├── services/           # Klien HTTP API ke backend
│   │   ├── App.jsx             # Root komponen aplikasi
│   │   └── index.css           # Konfigurasi gaya & token Neo-Brutalist
│   ├── package.json            # Dependensi & skrip build/dev frontend
│   └── vite.config.js          # Konfigurasi Vite & proxy /api -> :8000
├── docs/                       # 6 dokumen perancangan sistem (PRD s.d. IPD)
├── wireframe/                  # Artefak wireframe HTML & catatan perancangan UI
├── UseCaseLabGear.drawio.png   # Diagram Use Case sistem LabGear
└── README.md
```

---

## Dokumentasi Perancangan

Seluruh dokumen perancangan sistem tersedia di folder [`docs/`](./docs):

| Dokumen | Deskripsi |
|---|---|
| [01-PRD.md](./docs/01-PRD.md) | *Product Requirement Documentation* — lingkup produk, peran pengguna, dan kebutuhan fungsional |
| [02-TRD.md](./docs/02-TRD.md) | *Technical Requirement Documentation* — arsitektur *decoupled* SPA + REST API dan spesifikasi teknis |
| [03-AFD.md](./docs/03-AFD.md) | *App Flow Documentation* — peta situs, struktur navigasi, dan alur setiap *use case* |
| [04-DBD.md](./docs/04-DBD.md) | *Design Brief Documentation* — palet warna, tipografi, dan pedoman visual *Neo-Brutalism Industrial Lab* |
| [05-BSD.md](./docs/05-BSD.md) | *Backend Schema Documentation* — struktur *in-memory dict store*, skema entitas, dan kontrak API |
| [06-IPD.md](./docs/06-IPD.md) | *Implementation Plan Documentation* — tahapan implementasi dan verifikasi sistem |

---

## Panduan Menjalankan Secara Lokal

### Prasyarat

- **Python** `3.10+`
- **Node.js** `18+` dan **npm**

### 1. Menjalankan Backend (FastAPI — Port `8000`)

Masuk ke direktori `backend/`, siapkan *virtual environment* (jika belum ada), lalu jalankan server Uvicorn:

```powershell
cd backend

# Opsional: buat venv dan pasang dependensi jika belum tersedia
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt

# Jalankan server API
.\.venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
```

<details>
<summary>Perintah untuk macOS / Linux</summary>

```bash
cd backend
python3 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
./.venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
```

</details>

### 2. Menjalankan Frontend (Vite + React — Port `5173`)

Buka terminal baru, masuk ke direktori `frontend/`, pasang dependensi (jika belum), lalu jalankan *dev server*:

```powershell
cd frontend
npm install   # Jalankan jika node_modules belum ada
npm run dev
```

### 3. Akses Layanan Lokal

| Layanan | URL |
|---|---|
| **Aplikasi Web (Frontend)** | http://localhost:5173 |
| **Swagger UI (API Docs)** | http://localhost:8000/docs |
| **Health Check API** | http://localhost:8000/api/health |

### 4. Menjalankan Automated Tests (Backend)

```powershell
cd backend
.\.venv\Scripts\python -m pytest -v
```

---

## Ringkasan Endpoint REST API

Dokumentasi skema interaktif lengkap tersedia di `/docs` (Swagger UI) saat backend berjalan.

| Grup | Endpoint Utama | Keterangan |
|---|---|---|
| **System & Dashboard** | `GET /api/health`, `GET /api/dashboard/summary`, `POST /api/system/reset` | Status instans, ringkasan KPI, dan reset data demo |
| **Users & Auth** | `POST /api/auth/switch`, `GET/POST/PUT/DELETE /api/users` | Manajemen pengguna dan perpindahan peran aktif |
| **Equipments** | `GET/POST/PUT/DELETE /api/equipments` | Manajemen katalog inventaris alat dan stok |
| **Loans** | `GET/POST/PUT/DELETE /api/loans`, `POST /api/loans/{loan_id}/return` | Transaksi peminjaman, pengembalian, dan sinkronisasi stok |

---

## Catatan Deployment Cloud (AWS EC2 & ALB)

1. **Build Frontend Statis:**
   ```bash
   cd frontend && npm run build
   ```
   Hasil build statis berada di `frontend/dist/`.
2. **Jalankan Backend Single-Worker:**
   Gunakan `--workers 1` agar data *in-memory `dict`* tetap konsisten dalam satu proses:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
   ```
3. **Reverse Proxy (Nginx):**
   Sajikan file statis `frontend/dist/` pada path `/` dan teruskan seluruh permintaan `/api/*` ke `http://127.0.0.1:8000`.
4. **Load Balancer Health Check:**
   Arahkan *Target Group Health Check* (misalnya AWS Application Load Balancer) ke endpoint `GET /api/health`, yang mengembalikan status instans beserta `instance_id` (mendukung demo *Round-Robin*, *Least Connections*, maupun *Least Response Time*).

---

## Tim Pengembang

**Kelompok 2 — Kelas IF-48-06**  
Program Studi S1 Informatika, Fakultas Informatika, Universitas Telkom

| Nama | NIM |
|---|---|
| Ryan Maulana Bagus Putra | `103012430029` |
| Rionaldo Triandaka | `103012430001` |
| Nurul Mukrima Amir | `103012400047` |
| Diwan Rizan Janadifa | `103012400315` |
