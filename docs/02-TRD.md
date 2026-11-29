# 02 — Technical Requirement Documentation (TRD)
**Nama Produk:** LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT  
**Versi Dokumen:** 1.0  
**Referensi Terkait:** [01-PRD.md](./01-PRD.md), [05-BSD.md](./05-BSD.md)

---

## 1. Arsitektur Sistem High-Level

LabGear menggunakan arsitektur **Decoupled Client-Server (SPA + REST API)**:
- **Frontend Layer:** Single Page Application (SPA) berbasis **React + Vite + Tailwind CSS** yang bertugas merender UI, mengelola state peran pengguna aktif (*Role Switcher*), dan berkomunikasi dengan backend melalui HTTP JSON REST API.
- **Backend Layer:** **FastAPI (Python)** yang berjalan di atas **Uvicorn ASGI server**, bertugas memvalidasi payload (Pydantic v2), mengeksekusi aturan bisnis lintas entitas (`Users`, `Equipments`, `Loans`), dan menjaga konsistensi data.
- **Persistence Layer (No-Database Rule):** Tidak menggunakan DBMS. Seluruh data disimpan dalam struktur **`dict` Python di memori** (`InMemoryLabStore`) yang diinisialisasi dari **hardcoded JSON/dict seed** saat startup aplikasi.

```mermaid
flowchart LR
    Browser["User Browser / Client"]
    FE["Frontend SPA\nReact + Vite + Tailwind CSS\nPort 5173 (Dev) / Static Build"]
    BE["Backend REST API\nPython FastAPI + Uvicorn\nPort 8000"]
    Store[("In-Memory Store\nPython dict + JSON Seed\nNo External DB")]

    Browser -->|"HTTP / UI Interaction"| FE
    FE -->|"REST JSON API (/api/*)\n+ Header X-User-Id"| BE
    BE <-->|"Thread-Safe Read/Write\n(threading.Lock)"| Store
```

---

## 2. Tech Stack & Spesifikasi Lingkungan

### 2.1 Backend Stack
| Komponen | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Bahasa Pemrograman** | Python 3.11+ | Mendukung tipe data native `dict` dan modul `json` secara langsung sesuai instruksi Tugas 9 (*hardcoded using JSON/DICT data type*). |
| **Web Framework** | FastAPI | Validasi skema otomatis via Pydantic, performa tinggi, sintaks bersih untuk vibe coding, serta otomatis menghasilkan Swagger UI (`/docs`). |
| **ASGI Server** | Uvicorn | Ringan, standar industri untuk menjalankan FastAPI secara lokal maupun di AWS EC2. |
| **Testing** | Pytest + HTTPX (`TestClient`) | Menguji seluruh endpoint CRUD dan konsistensi pengurangan/pemulihan stok tanpa server terpisah. |

### 2.2 Frontend Stack
| Komponen | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **UI Library** | React 18+ | Komponen modular untuk Dashboard, Katalog, Modal Pinjam, dan Tabel CRUD. |
| **Build Tool** | Vite | Startup super cepat saat development dan menghasilkan bundle statis (`dist/`) yang ringan untuk AWS deployment. |
| **Styling** | Tailwind CSS v3/v4 | Mempercepat pembangunan UI yang rapi, responsif, dan konsisten dengan Design Brief ([04-DBD.md](./04-DBD.md)). |
| **Icons** | Lucide React | Ikon teknis modern (CPU, CircuitBoard, Gauge, Users, ArrowLeftRight, dll.). |

---

## 3. Strategi Penyimpanan Data Tanpa Database (JSON/DICT Architecture)

Sesuai syarat tugas: *"Please don't use a database for this course. All potential persistence data is hardcoded using JSON/DICT data type."*

### 3.1 Struktur Store (`backend/app/store.py`)
Data tidak disimpan dalam SQLite, MySQL, PostgreSQL, atau MongoDB. Sebagai gantinya, backend mendefinisikan:
1. **`SEED_DATA` (Hardcoded Python `dict`):** Berisi data awal untuk key `"users"`, `"equipments"`, dan `"loans"` yang merepresentasikan skenario laboratorium IoT & Elektronika kampus.
2. **`LabGearStore` (Class pembungkus `dict` in-memory):**
   - Menyimpan tiga dictionary terindeks ID untuk akses cepat $O(1)$:
     - `self.users: dict[str, dict]`
     - `self.equipments: dict[str, dict]`
     - `self.loans: dict[str, dict]`
   - Menggunakan `copy.deepcopy(SEED_DATA)` saat inisialisasi dan saat fungsi `reset()` dipanggil agar mutasi runtime tidak merusak template seed awal.
   - Menyediakan metode helper `to_json_snapshot()` menggunakan modul standar `json` jika sewaktu-waktu perlu inspeksi dump JSON dari state aktif.

### 3.2 Concurrency & Atomicity Guard
Karena FastAPI dapat menerima beberapa request secara bersamaan, seluruh operasi mutasi data (khususnya `create_loan`, `update_loan`, `return_loan`, `delete_loan`, `update_equipment`, `delete_equipment`, `delete_user`) wajib dibungkus di dalam `with self._lock:` (`threading.Lock()`).
Hal ini menjamin skenario **check-then-act** (`if available_stock >= qty: available_stock -= qty`) bersifat atomik dan mencegah *race condition* atau stok menjadi negatif.

---

## 4. Mekanisme Role Switcher & Otorisasi Ringan

- Aplikasi tidak memblokir pengguna dengan halaman login rumit saat demo, namun tetap memiliki konteks pengguna aktif (`Active User`):
  1. Frontend menyimpan `activeUserId` di `localStorage` dan React Context (`AuthContext`).
  2. Secara default, aplikasi memuat daftar akun dari `GET /api/users` dan mengizinkan user memilih akun melalui **Role Switcher** di Topbar (atau Quick Login modal berdasarkan NIM/NIP).
  3. Setiap request API dari frontend dapat menyertakan header opsional `X-User-Id: <user_id>`.
  4. Backend menentukan aturan role secara praktis:
     - **Aksi Mahasiswa & Asisten:** Lihat katalog alat, lihat transaksi, ajukan pinjaman (`POST /api/loans`), kembalikan pinjaman (`POST /api/loans/{id}/return`).
     - **Aksi Khusus Asisten Lab (Admin Lab):** Tambah/Edit/Hapus `Equipments`, Tambah/Edit/Hapus `Users`, Hapus/Override `Loans`, dan `Reset Demo Data`.
     - Pada backend, endpoint khusus admin memeriksa `X-User-Id` bila dikirim (atau menolak dengan `403 Forbidden` jika header berasal dari akun `mahasiswa`), sementara Swagger `/docs` tetap mudah diuji dengan memilih ID Asisten atau mengosongkan/mengisi header sesuai kebutuhan. *(Detail aturan header dijelaskan di [05-BSD.md](./05-BSD.md)).*

---

## 5. Konfigurasi Jaringan, CORS, & Proxy

- **Mode Development:**
  - Backend berjalan di `http://localhost:8000`.
  - Frontend berjalan di `http://localhost:5173`.
  - `vite.config.js` mengonfigurasi proxy `/api` → `http://localhost:8000` sehingga frontend memanggil endpoint relatif (`/api/equipments`, `/api/loans`, dll.).
  - Backend juga mengaktifkan `CORSMiddleware` dengan `allow_origins` dari environment variable `CORS_ORIGINS` (default `http://localhost:5173,http://127.0.0.1:5173,*` untuk kemudahan deployment demo).

---

## 6. Kesiapan Deployment AWS Cloud & Catatan Skalabilitas (Tugas Cloud Computing)

Karena aplikasi ini akan di-deploy ke **AWS** pada pertemuan-pertemuan lanjutan mata kuliah Komputasi Awan:

### 6.1 Model Deployment yang Direkomendasikan di AWS
1. **Single EC2 Instance (Tahap Awal):**
   - Nginx mendengarkan port `80`:
     - Menyajikan static build React (`frontend/dist`) pada `/`.
     - Melakukan `proxy_pass` request `/api/*` ke Uvicorn FastAPI pada `127.0.0.1:8000`.
   - **Penting untuk Uvicorn dengan in-memory `dict`:** Jalankan dengan **`--workers 1`** (`uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1`). Jika dijalankan dengan banyak worker proses, tiap proses Python akan memiliki `dict` memori terpisah sehingga stok tidak sinkron antar request!
2. **Health Check & Identifikasi Instance untuk Load Balancing:**
   - Endpoint `GET /api/health` mengembalikan:
     ```json
     {
       "status": "ok",
       "service": "labgear-api",
       "instance_id": "<socket.gethostname() atau env INSTANCE_NAME>",
       "timestamp": "..."
     }
     ```
   - Dengan field `instance_id`, ketika nanti aplikasi di-clone ke beberapa EC2 instance di belakang **AWS Application Load Balancer (ALB)** / Nginx Load Balancer untuk menguji algoritma *Round-Robin*, *Least Connection*, atau *Least Response Time*, kelompok dapat membuktikan instance mana yang melayani request secara visual di UI/response header!
3. **Catatan Akademis tentang Horizontal Scaling & Statelessness:**
   - Karena tugas mewajibkan *No Database* (memakai in-memory `dict`/JSON), setiap instance backend menyimpan salinan `dict` masing-masing di RAM. Hal ini menjadi bahan analisis penting dalam Cloud Computing: *Vertical Scaling* (menaikkan vCPU/RAM EC2) langsung menjaga konsistensi state tunggal di RAM, sedangkan *Horizontal Scaling* (Scale-Out ke banyak EC2) dengan arsitektur tanpa DB eksternal akan menyebabkan state per-node terisolasi kecuali jika nantinya state dipindahkan ke *shared datastore* (seperti RDS/DynamoDB/Redis di luar batasan Tugas 9).

---

## 7. Struktur Direktori Proyek Target

```text
Cloud Computing/
├── docs/
│   ├── 01-PRD.md
│   ├── 02-TRD.md
│   ├── 03-AFD.md
│   ├── 04-DBD.md
│   ├── 05-BSD.md
│   └── 06-IPD.md
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # FastAPI entrypoint, CORS, health, router registration
│   │   ├── store.py           # SEED_DATA (JSON/dict) & thread-safe LabGearStore
│   │   ├── schemas.py         # Pydantic request/response schemas & enums
│   │   ├── dependencies.py    # Active user & role check helpers
│   │   └── routers/
│   │       ├── __init__.py
│   │       ├── users.py       # CRUD /api/users + /api/auth/switch
│   │       ├── equipments.py  # CRUD /api/equipments
│   │       ├── loans.py       # CRUD /api/loans + /return (multi-entity logic)
│   │       └── system.py      # /api/health, /api/dashboard/summary, /api/system/reset
│   ├── tests/
│   │   └── test_api.py        # Pytest suite (CRUD & stock consistency)
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js     # (jika Tailwind v3) / postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   └── api.js         # Fetch wrapper + header X-User-Id
        ├── components/
        │   ├── Layout.jsx
        │   ├── RoleSwitcherModal.jsx
        │   ├── BorrowModal.jsx
        │   ├── EquipmentFormModal.jsx
        │   ├── UserFormModal.jsx
        │   ├── LoanEditModal.jsx
        │   ├── Toast.jsx
        │   └── StatusBadge.jsx
        └── pages/
            ├── DashboardCatalogPage.jsx
            ├── LoansPage.jsx
            ├── EquipmentsAdminPage.jsx
            └── UsersAdminPage.jsx
```
