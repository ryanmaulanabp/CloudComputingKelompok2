# Frontend Wireframe — LabGear (Tugas Terpisah)

Dokumen ini berisi tabel komitmen fitur dari sketsa (*Feature from sketches*) dan wireframe sederhana (*low-fidelity*) untuk aplikasi **LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT**, terpisah dari kode aplikasi utama (`frontend/` & `backend/`).

---

## 1. Tabel Komitmen Fitur (Siap Salin ke Lembar Tugas)

| Feature from sketches | To be committed |
| :--- | :--- |
| Dashboard & Katalog Alat (`Equipments` Read & Filter) | YES |
| Role Switcher / Quick Login (`Users` Auth Ringan) | YES |
| Register / Tambah Pengguna (`Users` CRUD) | YES |
| Ajukan Peminjaman Alat (`Loans` Create + Auto Deduct Stock) | YES |
| Transaksi Peminjaman & Pengembalian (`Loans` Read, Update, Return, Delete) | YES |
| Kelola Inventaris Alat (`Equipments` Create, Update, Delete) | YES |
| Reset Data Demo (`System` JSON/Dict Seed Reset) | YES |

---

## 2. Daftar Layar pada Wireframe (`wireframe/index.html`)

Buka file `wireframe/index.html` langsung di browser (Chrome / Edge) untuk melihat tampilan wireframe sederhana siap *screenshot*:

1. **WF-01 — Dashboard & Katalog Alat:** Header navigasi, 4 kotak KPI ringkasan, bar pencarian/filter, dan grid kartu alat praktikum dengan indikator stok serta tombol `Pinjam Alat`.
2. **WF-02 — Modal Ajukan Peminjaman (`Borrow`):** Form pengajuan jumlah unit, tanggal kembali, dan keperluan praktikum.
3. **WF-03 — Transaksi Peminjaman (`Loans`):** Filter status (`Semua`, `Dipinjam`, `Dikembalikan`) dan tabel transaksi dengan tombol `Kembalikan`, `Edit`, dan `Hapus`.
4. **WF-04 — Kelola Inventaris Alat (`Equipments CRUD`):** Tabel manajemen alat praktikum untuk Asisten Lab (`+ Tambah Alat`, `Edit`, `Hapus`).
5. **WF-05 — Kelola Pengguna & Register (`Users CRUD`):** Tabel daftar Mahasiswa/Asisten Lab serta form tambah/register pengguna baru.
6. **WF-06 — Role Switcher / Quick Login:** Pilihan cepat masuk sebagai Mahasiswa atau Asisten Lab menggunakan NIM/NIP atau daftar akun.
