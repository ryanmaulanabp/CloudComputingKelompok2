# 01 — Product Requirement Documentation (PRD)
**Nama Produk:** LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT  
**Versi Dokumen:** 1.0  
**Konteks Akademik:** CAK3EAB3 — Komputasi Awan dan Terdistribusi (Tugas 9 — Universitas Telkom)  
**Target Stack:** FastAPI (Python `dict`/JSON) + React + Vite + Tailwind CSS  

---

## 1. Ringkasan Eksekutif

**LabGear** adalah aplikasi web terpisah (*decoupled frontend & backend*) yang dirancang untuk mengelola inventaris perangkat keras praktikum dan IoT di laboratorium kampus (seperti ESP32, Raspberry Pi, Sensor Ultrasonik HC-SR04, Multimeter Digital, dan Arduino) serta mencatat transaksi peminjaman dan pengembalian alat oleh mahasiswa secara real-time.

Aplikasi ini dirancang secara khusus untuk memenuhi seluruh kebutuhan fungsional **Tugas 9 Komputasi Awan dan Terdistribusi**:
1. Memiliki minimal **3 entitas** (`Users`, `Equipments`, `Loans`) dengan operasi **CRUD lengkap** pada setiap entitas.
2. **Tanpa database** — seluruh data persisten disimpan dan dikelola menggunakan struktur data **`dict` Python / JSON** (*in-memory store* dengan *hardcoded seed data*).
3. Terdiri dari **Frontend** dan **Backend** terpisah yang siap di-deploy ke lingkungan **AWS Cloud**.
4. Memiliki fitur backend yang melibatkan **2 atau lebih entitas sekaligus** secara transaksional.

---

## 2. Problem Statement (Sesuai Format Tugas 9)

### Versi Bahasa Indonesia
Laboratorium perangkat keras dan Internet of Things (IoT) di perguruan tinggi kerap mengandalkan pencatatan manual menggunakan buku log kertas atau spreadsheet terpisah untuk melacak peminjaman alat praktikum seperti ESP32, Raspberry Pi, sensor, dan multimeter oleh mahasiswa. Cara konvensional ini sering menimbulkan ketidaksinkronan data stok antara alat yang tersedia di rak dengan yang sedang dipinjam, menyulitkan asisten laboratorium dalam melacak siapa peminjam yang belum mengembalikan alat, serta memperlambat proses verifikasi ketika praktikum berlangsung serentak. Permasalahan ini penting untuk segera ditangani karena keterbatasan jumlah perangkat keras praktikum menuntut transparansi ketersediaan alat agar kegiatan belajar-mengajar tidak terhambat akibat alat hilang, salah catat, atau bentrok jadwal peminjaman. Untuk mengatasinya, **LabGear** menghadirkan aplikasi web berbasis arsitektur frontend-backend terpisah yang mendigitalisasi manajemen pengguna, inventaris alat, dan transaksi peminjaman secara terintegrasi, di mana setiap pengajuan peminjaman otomatis mengikat ID peminjam dan mengurangi stok tersedia secara real-time serta mengembalikannya secara otomatis ketika alat selesai dipinjam.

### Ready-to-Paste English Version (Untuk Lembar Jawaban Tugas 9)
> University hardware and Internet of Things (IoT) laboratories frequently rely on manual paper logbooks or disconnected spreadsheets to track student borrowings of laboratory equipment such as ESP32 boards, Raspberry Pi units, ultrasonic sensors, and digital multimeters. This conventional approach leads to inaccurate stock tracking between physically available items and borrowed units, makes it difficult for laboratory assistants to trace who holds unreturned hardware, and slows down borrowing verification during peak practicum sessions. Addressing this problem is important because laboratory hardware resources are limited and expensive, so real-time inventory visibility and accountable borrowing records are essential to prevent equipment loss, double-booking, and disruptions to student learning activities. To solve this issue, we propose **LabGear**, a decoupled frontend-backend web application that unifies user records, equipment inventory, and loan transactions using structured JSON/dict persistence, where submitting a loan automatically binds the borrower's user ID and deducts available equipment stock in real time, while returning the item automatically restores stock availability.

---

## 3. Tujuan Produk & Batasan Ruang Lingkup

### 3.1 Tujuan Produk
1. Memberikan visibilitas stok alat praktikum secara instan kepada Mahasiswa dan Asisten Lab.
2. Menjamin integritas angka stok (`available_stock`) melalui pembaruan otomatis di backend ketika terjadi peminjaman, perubahan jumlah, pembatalan, atau pengembalian alat.
3. Menyediakan operasi CRUD lengkap pada ketiga entitas (`Users`, `Equipments`, `Loans`) dalam antarmuka yang cepat, modern, dan mudah didemonstrasikan.
4. Menjadi fondasi aplikasi yang bersih dan siap di-deploy ke infrastruktur AWS (serta siap untuk eksperimen *Vertical/Horizontal Scaling* dan *Load Balancing* pada tugas lanjutan).

### 3.2 Batasan Teknis (Constraints)
- **No Database:** Tidak menggunakan RDBMS/NoSQL eksternal maupun lokal (tanpa PostgreSQL, MySQL, MongoDB, SQLite). Seluruh data menggunakan tipe data `dict` Python dan struktur JSON (*hardcoded seed* + *in-memory state*).
- **Role Switcher / Login Ringan:** Mendukung pemilihan/login peran aktif (`Mahasiswa` dan `Asisten Lab`) berbasis data `Users` di JSON/dict tanpa kompleksitas OAuth2 atau JWT server eksternal.

---

## 4. Aktor & Persona Pengguna

| Aktor | Peran | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Mahasiswa** | Peminjam alat praktikum | Melihat katalog alat & stok tersedia, mengajukan peminjaman alat, melihat daftar pinjaman miliknya, dan mengajukan/melakukan pengembalian alat. |
| **Asisten Lab** | Pengelola laboratorium & inventaris | Melakukan seluruh fungsi manajemen inventaris alat (`Equipments` CRUD), manajemen data pengguna (`Users` CRUD), memantau seluruh transaksi peminjaman (`Loans`), memproses pengembalian & kondisi alat, serta mereset data demo jika diperlukan. |

---

## 5. Use Case Diagram (Sesuai Kebutuhan Tugas 9)

### 5.1 Identifikasi Aktor & Main Use Cases
- **Aktor:**
  1. `Mahasiswa`
  2. `Asisten Lab`
- **Main Use Cases:**
  1. **UC-01: Switch / Login Akun Pengguna** (`Mahasiswa`, `Asisten Lab`)
  2. **UC-02: Melihat Dashboard & Katalog Alat** (`Mahasiswa`, `Asisten Lab`)
  3. **UC-03: Mengajukan Peminjaman Alat (Create Loan)** (`Mahasiswa`, `Asisten Lab`) — *otomatis mengurangi `available_stock` alat*
  4. **UC-04: Mengembalikan Alat (Return Loan)** (`Mahasiswa`, `Asisten Lab`) — *otomatis memulihkan `available_stock` alat*
  5. **UC-05: Melihat & Mengelola Transaksi Peminjaman (Read/Update/Delete Loans)** (`Mahasiswa` [lihat/edit terbatas], `Asisten Lab` [full CRUD])
  6. **UC-06: Mengelola Inventaris Alat (CRUD Equipments)** (`Asisten Lab`)
  7. **UC-07: Mengelola Data Pengguna (CRUD Users)** (`Asisten Lab`)
  8. **UC-08: Reset Data Seed JSON/Dict** (`Asisten Lab`)

### 5.2 Visualisasi Use Case Diagram

```mermaid
flowchart LR
    M["Actor: Mahasiswa"]
    A["Actor: Asisten Lab"]

    subgraph LabGear["LabGear Web Application"]
        UC1(["UC-01: Switch / Login Akun Pengguna"])
        UC2(["UC-02: Lihat Dashboard & Katalog Alat"])
        UC3(["UC-03: Ajukan Peminjaman Alat / Create Loan"])
        UC4(["UC-04: Kembalikan Alat / Return Loan"])
        UC5(["UC-05: Kelola Transaksi Peminjaman / CRUD Loans"])
        UC6(["UC-06: Kelola Inventaris Alat / CRUD Equipments"])
        UC7(["UC-07: Kelola Data Pengguna / CRUD Users"])
        UC8(["UC-08: Reset Data Seed JSON/Dict"])
    end

    M --- UC1
    M --- UC2
    M --- UC3
    M --- UC4
    M --- UC5

    A --- UC1
    A --- UC2
    A --- UC3
    A --- UC4
    A --- UC5
    A --- UC6
    A --- UC7
    A --- UC8
```

---

## 6. Tabel Fitur Utama (Format Wajib Tugas 9)

| Feature | Description | Entity involved |
| :--- | :--- | :--- |
| **Role Switcher & Quick Login** | Memungkinkan pengguna masuk atau berganti peran aktif sebagai Mahasiswa maupun Asisten Lab berdasarkan daftar akun yang tersimpan di JSON/dict. | `Users` |
| **User Management (CRUD)** | Menampilkan daftar mahasiswa/asisten, menambah pengguna baru, memperbarui profil/role, dan menghapus pengguna (dengan validasi tidak sedang memiliki pinjaman aktif). | `Users`, `Loans` |
| **Equipment Inventory Management (CRUD)** | Menampilkan katalog alat praktikum beserta status stok real-time, menambah alat baru, mengubah stok total/kondisi/lokasi rak, serta menghapus alat yang tidak sedang dipinjam. | `Equipments`, `Loans` |
| **Borrow Equipment (Create Loan & Auto Stock Deduction)** | Mahasiswa atau Asisten mengajukan peminjaman alat dengan jumlah tertentu; backend memvalidasi keberadaan user dan kecukupan `available_stock`, mengikat `user_id` & `equipment_id`, lalu otomatis mengurangi stok alat. | `Loans`, `Equipments`, `Users` |
| **Return Equipment (Auto Stock Restoration)** | Memproses pengembalian alat yang berstatus `BORROWED` menjadi `RETURNED`, mencatat waktu pengembalian dan kondisi akhir, lalu otomatis menambahkan kembali `available_stock` pada entitas `Equipments`. | `Loans`, `Equipments`, `Users` |
| **Loan Transaction Management (Read, Update, Delete Loans)** | Melihat riwayat/daftar pinjaman lengkap dengan info peminjam & alat, mengubah jumlah/catatan/tenggat pinjaman (dengan rekalkulasi selisih stok otomatis), atau membatalkan/menghapus transaksi sambil memulihkan stok jika belum dikembalikan. | `Loans`, `Equipments`, `Users` |
| **Dashboard Summary & Search/Filter** | Menampilkan ringkasan KPI laboratorium (total unit alat, unit tersedia, pinjaman aktif, jumlah pengguna) serta pencarian dan filter alat/transaksi secara real-time. | `Users`, `Equipments`, `Loans` |
| **Demo Data Reset** | Mengembalikan seluruh data in-memory `dict` ke kondisi *hardcoded seed* awal untuk memudahkan pengujian ulang dan demonstrasi tugas. | `Users`, `Equipments`, `Loans` |

---

## 7. Functional Requirements (FR)

### Entitas 1: `Users`
- **FR-01:** Sistem menyediakan daftar seluruh pengguna (`Users`) dengan filter berdasarkan `role` (`mahasiswa` / `asisten`) dan pencarian nama/NIM.
- **FR-02:** Asisten Lab dapat menambahkan pengguna baru dengan validasi keunikan `nim_nip` dan `email`.
- **FR-03:** Asisten Lab dapat memperbarui data pengguna (`name`, `email`, `role`, `department`, `phone`).
- **FR-04:** Sistem melarang penghapusan pengguna yang masih memiliki transaksi `Loans` berstatus `BORROWED` (HTTP `409 Conflict`).

### Entitas 2: `Equipments`
- **FR-05:** Seluruh pengguna dapat melihat daftar inventaris alat beserta `total_stock`, `available_stock`, kategori, kondisi, dan lokasi penyimpanan.
- **FR-06:** Asisten Lab dapat menambahkan item alat baru dengan `total_stock >= 0` (saat dibuat, `available_stock = total_stock`).
- **FR-07:** Asisten Lab dapat memperbarui data alat. Jika `total_stock` diubah, backend menghitung selisih terhadap jumlah yang sedang dipinjam (`borrowed_count = old_total - old_available`); sistem menolak jika `new_total_stock < borrowed_count`.
- **FR-08:** Sistem melarang penghapusan alat yang masih memiliki pinjaman berstatus `BORROWED` (HTTP `409 Conflict`).

### Entitas 3: `Loans` (Logika Lintas Entitas)
- **FR-09:** Pengguna dapat membuat transaksi peminjaman (`POST /api/loans`) dengan memilih `equipment_id`, `quantity >= 1`, `due_date`, dan `purpose`. `user_id` diikat ke pengguna yang meminjam.
- **FR-10:** Saat transaksi dibuat, backend wajib memvalidasi bahwa `Users` ada, `Equipments` ada, dan `available_stock >= quantity`, lalu mengurangi `available_stock` secara atomik sebelum menyimpan record `Loan` berstatus `BORROWED`.
- **FR-11:** Pengguna atau Asisten dapat memproses pengembalian (`POST /api/loans/{id}/return`), yang mengubah status `BORROWED` → `RETURNED`, mengisi `returned_at`, dan menambah `available_stock += quantity`. Pengembalian ganda pada pinjaman yang sudah `RETURNED` ditolak (`409 Conflict`).
- **FR-12:** Mengubah `quantity` pada pinjaman berstatus `BORROWED` (`PUT /api/loans/{id}`) wajib memvalidasi ketersediaan stok tambahan (jika naik) atau memulihkan selisih stok (jika turun).
- **FR-13:** Menghapus pinjaman (`DELETE /api/loans/{id}`) yang masih berstatus `BORROWED` wajib mengembalikan stok (`available_stock += quantity`) terlebih dahulu sebelum data pinjaman dihapus.

---

## 8. Non-Functional Requirements (NFR)

- **NFR-01 (No Database Compliance):** Penyimpanan data menggunakan Python `dict` di memori dengan *hardcoded seed JSON/dict* dan tanpa dependensi database eksternal.
- **NFR-02 (Thread-Safety / Atomicity):** Mutasi stok lintas entitas dilindungi dengan mekanisme lock (`threading.Lock`) agar tidak terjadi stok negatif pada request bersamaan.
- **NFR-03 (Decoupled Architecture & CORS):** Frontend dan Backend berjalan pada origin/port terpisah saat pengembangan dan mendukung konfigurasi CORS yang bersih.
- **NFR-04 (Cloud & Load Balancer Readiness):** Backend menyediakan endpoint `/api/health` yang mengembalikan identitas instance/hostname untuk verifikasi deployment AWS serta demo Load Balancing.
- **NFR-05 (API Documentation):** Backend memanfaatkan Swagger UI bawaan FastAPI (`/docs`) untuk inspeksi dan pengujian endpoint secara langsung.

---

## 9. Out of Scope (v1.0)
- Autentikasi password berbasis enkripsi kompleks / OAuth2 / SSO kampus.
- Denda keterlambatan berbasis payment gateway.
- Notifikasi email/WhatsApp eksternal.
- Database SQL/NoSQL persisten lintas restart container (sengaja tidak diimplementasikan sesuai aturan mata kuliah).
