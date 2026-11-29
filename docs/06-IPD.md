# 06 — Implementation Plan Documentation (IPD)
**Nama Produk:** LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT  
**Versi Dokumen:** 1.0  
**Referensi Terkait:** [01-PRD.md](./01-PRD.md), [02-TRD.md](./02-TRD.md), [03-AFD.md](./03-AFD.md), [04-DBD.md](./04-DBD.md), [05-BSD.md](./05-BSD.md)

---

## 1. Strategi Eksekusi (Vibe Coding Roadmap)

Implementasi dibagi ke dalam **6 fase berurutan** agar setiap lapisan dapat diuji secara independen sebelum lanjut ke fase berikutnya.

### Fase 0: Persiapan Workspace & Lingkungan
- **Tujuan:** Menyiapkan struktur folder `backend/` dan `frontend/`, dependensi Python, serta project Vite + React + Tailwind CSS.
- **Langkah:**
  1. Verifikasi versi `python` (3.11+) dan `node` / `npm`.
  2. Buat virtual environment `backend/.venv` dan `backend/requirements.txt` (`fastapi`, `uvicorn[standard]`, `pydantic[email]`, `pytest`, `httpx`).
  3. Inisialisasi `frontend/` dengan Vite template React (`npm create vite@latest`), pasang `tailwindcss`, `@tailwindcss/vite` (atau config Tailwind), dan `lucide-react`.
- **Kriteria Selesai:** `uvicorn --version` dan `npm run dev` dapat berjalan tanpa error.

---

### Fase 1: Backend Core & Hardcoded JSON/DICT Store
- **Tujuan:** Membangun fondasi data tanpa database sesuai syarat Tugas 9.
- **File Target:**
  - `backend/app/schemas.py` — Seluruh Pydantic models & Enums (`UserRole`, `EquipmentCategory`, `EquipmentCondition`, `LoanStatus`, Create/Update/Response schemas).
  - `backend/app/store.py` — `SEED_DATA` (hardcoded Python `dict`/JSON) dan kelas `LabGearStore` dengan `threading.Lock()`, lookup $O(1)$, `reset()`, dan helper validasi relasi.
  - `backend/app/dependencies.py` — Helper membaca header `X-User-Id` dan validasi peran `asisten` untuk endpoint admin.
  - `backend/app/routers/system.py` — `GET /api/health`, `GET /api/dashboard/summary`, `POST /api/system/reset`.
  - `backend/app/main.py` — Setup FastAPI, CORS middleware, custom exception handler untuk `LabGearError` (`{ detail, error_code }`), dan registrasi router.
- **Kriteria Selesai:** Server FastAPI menyala di `http://localhost:8000`, `/docs` menampilkan Swagger UI, dan `GET /api/health` mengembalikan `status: "ok"`.

---

### Fase 2: Backend CRUD Routers, Logika Stok, & Automated Tests
- **Tujuan:** Mengimplementasikan penuh CRUD untuk `Users`, `Equipments`, `Loans`, serta seluruh aturan konsistensi stok lintas entitas.
- **File Target:**
  - `backend/app/routers/users.py` — CRUD `/api/users` + `POST /api/auth/switch`.
  - `backend/app/routers/equipments.py` — CRUD `/api/equipments` + kalkulasi delta stok saat `PUT`.
  - `backend/app/routers/loans.py` — CRUD `/api/loans` + `POST /api/loans/{id}/return` + enrichment info user & alat.
  - `backend/tests/test_api.py` — Suite uji otomatis mencakup:
    1. CRUD penuh `Users`, `Equipments`, `Loans`.
    2. Peminjaman mengurangi `available_stock` sesuai `quantity` dan menolak bila melebihi stok.
    3. Pengembalian menambah kembali `available_stock` dan menolak return ganda.
    4. Edit `quantity` loan menyesuaikan selisih stok secara akurat.
    5. Hapus loan berstatus `BORROWED` memulihkan stok; hapus loan `RETURNED` tidak menggandakan stok.
    6. Proteksi hapus `User` / `Equipment` yang masih memiliki pinjaman `BORROWED` (`409 Conflict`).
    7. Proteksi role `mahasiswa` vs `asisten` saat header `X-User-Id` dikirim.
    8. Endpoint `POST /api/system/reset` memulihkan kondisi awal.
- **Kriteria Selesai:** `pytest -v` lulus 100% tanpa skip.

---

### Fase 3: Frontend Foundation, Design System, & App Shell
- **Tujuan:** Menyiapkan koneksi API, state pengguna aktif, dan kerangka layout sesuai [04-DBD.md](./04-DBD.md).
- **File Target:**
  - `frontend/vite.config.js` — Proxy `/api` → `http://localhost:8000`.
  - `frontend/index.html` & `frontend/src/index.css` — Font `Plus Jakarta Sans` & `JetBrains Mono`, utilitas Tailwind.
  - `frontend/src/services/api.js` — Wrapper `fetch` yang otomatis menyertakan `X-User-Id` dan melempar pesan error backend yang jelas.
  - `frontend/src/context/AuthContext.jsx` — Menyimpan daftar users, `activeUser`, fungsi `switchUser`, dan `isAsisten`.
  - `frontend/src/components/Layout.jsx`, `RoleSwitcherModal.jsx`, `StatusBadge.jsx`, `Toast.jsx`.
- **Kriteria Selesai:** Aplikasi terbuka di `http://localhost:5173`, Topbar menampilkan Active User, dan Role Switcher berhasil mengganti peran antara Mahasiswa dan Asisten Lab.

---

### Fase 4: Frontend Pages & Interaksi Lengkap
- **Tujuan:** Membangun seluruh 4 halaman utama dan modal transaksi.
- **File Target:**
  - `frontend/src/pages/DashboardCatalogPage.jsx` — 4 KPI cards, search bar, filter kategori/ketersediaan, grid kartu alat IoT, tombol cepat `Pinjam Alat`.
  - `frontend/src/components/BorrowModal.jsx` — Modal pengajuan pinjam dengan validasi stok max dan preview peminjam.
  - `frontend/src/pages/LoansPage.jsx` + `LoanEditModal.jsx` — Tab status (`Semua`, `BORROWED`, `RETURNED`), tabel transaksi enriched, tombol `Kembalikan` (dengan pilihan kondisi), `Edit`, dan `Hapus`.
  - `frontend/src/pages/EquipmentsAdminPage.jsx` + `EquipmentFormModal.jsx` — Tabel CRUD inventaris alat untuk Asisten Lab.
  - `frontend/src/pages/UsersAdminPage.jsx` + `UserFormModal.jsx` — Tabel CRUD pengguna untuk Asisten Lab.
- **Kriteria Selesai:** Seluruh alur pada [03-AFD.md](./03-AFD.md) berjalan mulus dari UI dan angka stok di UI selalu sinkron dengan backend.

---

### Fase 5: Verifikasi End-to-End & Kualitas Produksi
- **Tujuan:** Memastikan aplikasi bebas error konsol, responsif di desktop maupun mobile, dan lolos build produksi.
- **Langkah Verifikasi:**
  1. Jalankan ulang `pytest` di backend.
  2. Jalankan `npm run build` di `frontend/` untuk memverifikasi zero build/syntax error.
  3. Uji skenario end-to-end langsung di browser (atau preview):
     - Switch ke Mahasiswa → pinjam ESP32 qty 2 → pastikan stok turun dari 8 menjadi 6.
     - Kembalikan pinjaman → pastikan stok naik kembali ke 8.
     - Switch ke Asisten → tambah alat baru → pinjam alat tersebut → coba hapus alat (terblokir `409`) → kembalikan → hapus alat (berhasil).
     - Klik `Reset Demo` → pastikan seluruh data kembali ke seed awal.

---

### Fase 6: Panduan Kesiapan Cloud Deployment (AWS)
- **Tujuan:** Menyiapkan aplikasi agar siap dijalankan di server **AWS EC2** pada lanjutan Tugas Komputasi Awan.
- **Checklist Kesiapan:**
  1. Build statis `frontend/dist` siap disajikan oleh Nginx atau FastAPI static mount (opsional saat produksi) sambil tetap menjaga pemisahan Frontend–Backend di pengembangan.
  2. Perintah start produksi backend:
     ```bash
     uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 1
     ```
     *(Wajib `--workers 1` agar in-memory `dict` tetap konsisten dalam satu proses).*
  3. Health check endpoint `GET /api/health` siap didaftarkan sebagai Target Group Health Check pada **AWS Application Load Balancer (ALB)**.
  4. Environment variable `INSTANCE_NAME` (opsional) dapat diset berbeda di tiap EC2 (`ec2-web-1`, `ec2-web-2`) untuk mengamati distribusi algoritma **Round-Robin**, **Least Connection**, dan **Least Response Time**.

---

## 2. Matriks Kepatuhan Terhadap Tugas 9

| Persyaratan Soal Tugas 9 | Implementasi di LabGear | Dokumen Rujukan |
| :--- | :--- | :--- |
| Paragraf masalah (intro, urgensi, solusi) | Tersedia versi Indonesia & English siap salin | [01-PRD.md](./01-PRD.md) Bagian 2 |
| Minimum 3 entitas | `Users`, `Equipments`, `Loans` | [01-PRD.md](./01-PRD.md), [05-BSD.md](./05-BSD.md) |
| Operasi CRUD pada tiap entitas | Penuh (`GET`, `POST`, `PUT`, `DELETE`) untuk ke-3 entitas | [05-BSD.md](./05-BSD.md) Bagian 4 |
| Tanpa database (JSON/DICT data type) | Python `dict` in-memory + `SEED_DATA` JSON/dict | [02-TRD.md](./02-TRD.md), [05-BSD.md](./05-BSD.md) |
| Terdiri dari Frontend & Backend | React + Vite + Tailwind (FE) & FastAPI (BE) | [02-TRD.md](./02-TRD.md) |
| Tabel fitur `(Feature, Description, Entity involved)` dengan `>= 1` fitur multi-entitas | 8 fitur lengkap, 6 di antaranya melibatkan 2–3 entitas | [01-PRD.md](./01-PRD.md) Bagian 6 |
| Sketch of frontend | Wireframe lengkap untuk seluruh halaman & modal | [04-DBD.md](./04-DBD.md) Bagian 3 |
| Use case diagram (aktor, use cases, koneksi) | Diagram Mermaid + daftar aktor & koneksi | [01-PRD.md](./01-PRD.md) Bagian 5 |

---

## 3. Risiko Teknis & Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| **Multi-worker Uvicorn memisahkan RAM** | Request A dan B melihat stok `dict` yang berbeda | Gunakan `--workers 1` pada single node; beri `threading.Lock()` di dalam proses. |
| **Stok tidak sinkron saat Edit/Delete Loan** | Stok bocor atau mengganda | Terapkan kalkulasi delta stok saat `PUT` dan restore stok kondisional (`status == BORROWED`) saat `DELETE`. |
| **CORS blocked saat dev/deploy** | Frontend gagal memanggil backend API | Konfigurasi `CORSMiddleware` FastAPI + Vite proxy `/api`. |
| **Data reset saat server restart** | Perubahan selama demo hilang jika container restart | Normal sesuai aturan *no-database*; sediakan `SEED_DATA` lengkap agar aplikasi langsung siap demo kapan saja. |
