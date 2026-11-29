# 03 — App Flow Documentation (AFD)
**Nama Produk:** LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT  
**Versi Dokumen:** 1.0  
**Referensi Terkait:** [01-PRD.md](./01-PRD.md), [04-DBD.md](./04-DBD.md), [05-BSD.md](./05-BSD.md)

---

## 1. Peta Situs & Struktur Navigasi

Aplikasi memiliki 4 tampilan halaman utama yang dibungkus dalam satu **Application Shell** (Topbar + Sidebar Navigasi):

| Rute Frontend | Nama Halaman | Akses Role | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| `/` | **Dashboard & Katalog Alat** | Mahasiswa & Asisten Lab | KPI ringkasan lab, pencarian & filter alat IoT/praktikum, kartu status stok real-time, serta tombol cepat **Pinjam Alat**. |
| `/loans` | **Transaksi Peminjaman** | Mahasiswa & Asisten Lab | Daftar pinjaman aktif & riwayat pengembalian, filter status (`Semua`, `BORROWED`, `RETURNED`), ajukan pinjam baru, proses **Kembalikan**, edit jumlah/tenggat, dan hapus transaksi. |
| `/equipments` | **Kelola Inventaris** | Asisten Lab *(Read-only / tersembunyi untuk Mahasiswa)* | Tabel CRUD lengkap entitas `Equipments`: tambah alat baru, edit stok total/kondisi/lokasi, dan hapus alat. |
| `/users` | **Kelola Pengguna** | Asisten Lab *(Read-only / tersembunyi untuk Mahasiswa)* | Tabel CRUD lengkap entitas `Users`: tambah mahasiswa/asisten baru, edit profil & peran, serta hapus pengguna. |

Selain 4 rute di atas, terdapat interaksi berbasis **Modal** agar alur pengguna tetap cepat tanpa berpindah terlalu banyak halaman:
- **Modal Role Switcher / Quick Login:** Mengganti pengguna aktif (misal dari *Mahasiswa* ke *Asisten Lab* atau sebaliknya).
- **Modal Ajukan Peminjaman (`BorrowModal`):** Dipicu langsung dari tombol `Pinjam` pada kartu alat di Katalog maupun tombol `+ Ajukan Pinjaman` di halaman Loans.

---

## 2. Alur Utama Aplikasi (End-to-End Flows)

### Flow 1: Memilih / Mengganti Peran Pengguna (Role Switcher)
1. Saat aplikasi pertama kali dibuka, frontend memanggil `GET /api/users` untuk memuat daftar pengguna dari backend.
2. Jika belum ada `activeUserId` di `localStorage`, frontend otomatis memilih akun default pertama (misalnya Mahasiswa default) dan menampilkannya di badge **Active User** pada Topbar.
3. Pengguna dapat mengklik badge tersebut untuk membuka **Modal Role Switcher**, lalu memilih salah satu akun Mahasiswa atau Asisten Lab (atau memasukkan NIM/NIP untuk quick switch).
4. Frontend memanggil `POST /api/auth/switch`, menyimpan akun terpilih ke `AuthContext` dan `localStorage`, lalu menyertakan header `X-User-Id` pada seluruh request API berikutnya.
5. Menu sidebar menyesuaikan visibilitas fitur Asisten Lab (`/equipments` dan `/users`).

---

### Flow 2: Mengajukan Peminjaman Alat (Create Loan — Multi-Entity Flow)

Alur ini merupakan logika inti lintas 3 entitas (`Users`, `Equipments`, `Loans`):

```mermaid
sequenceDiagram
    actor M as Mahasiswa / Asisten
    participant UI as Frontend React
    participant API as FastAPI Backend
    participant Store as In-Memory Dict Store

    M->>UI: Klik "Pinjam" pada kartu ESP32 DevKit V1
    UI->>M: Tampilkan BorrowModal (tampilkan available_stock)
    M->>UI: Isi quantity=2, due_date, purpose -> Klik "Konfirmasi Pinjam"
    UI->>API: POST /api/loans (user_id, equipment_id, quantity=2, ...)
    API->>Store: Acquire threading.Lock
    API->>Store: Cek users[user_id] ada?
    API->>Store: Cek equipments[equipment_id] ada?
    alt available_stock < quantity
        API-->>UI: 400/409 Error ("Stok tidak mencukupi")
        UI-->>M: Tampilkan pesan error inline & toast merah
    else available_stock >= quantity
        API->>Store: equipments[id]["available_stock"] -= 2
        API->>Store: Simpan record baru ke loans[new_id] (status="BORROWED")
        API->>Store: Release Lock
        API-->>UI: 201 Created (Loan detail + updated available_stock)
        UI-->>M: Tutup modal, refresh katalog & KPI, tampilkan toast sukses
    end
```

**Catatan UX:**
- Jika `activeUser` adalah `Mahasiswa`, field peminjam otomatis terkunci ke akun dirinya sendiri (`user_id = activeUser.id`).
- Jika `activeUser` adalah `Asisten Lab`, Asisten dapat memilih meminjam atas nama dirinya sendiri atau memilih Mahasiswa tertentu dari dropdown `Users`.

---

### Flow 3: Mengembalikan Alat (Return Loan — Multi-Entity Flow)

```mermaid
flowchart TD
    A["Pengguna membuka halaman /loans"] --> B["Filter atau temukan transaksi berstatus BORROWED"]
    B --> C["Klik tombol Kembalikan Alat"]
    C --> D["Konfirmasi kondisi kembali (Baik / Perlu Kalibrasi / Rusak Ringan)"]
    D --> E["Frontend kirim POST /api/loans/{loan_id}/return"]
    E --> F{"Backend cek status == BORROWED?"}
    F -- "Sudah RETURNED" --> G["Return 409 Conflict -> Toast Info/Error"]
    F -- "Ya, BORROWED" --> H["Ubah status Loan menjadi RETURNED & isi returned_at"]
    H --> I["Tambah available_stock pada Equipments (+quantity, max total_stock)"]
    I --> J["Update kondisi equipment jika dilaporkan rusak/perlu kalibrasi"]
    J --> K["Return 200 OK -> Refresh tabel Loans & Katalog"]
```

---

### Flow 4: Edit & Hapus Transaksi Peminjaman (Update & Delete Loan)
- **Edit Transaksi (`PUT /api/loans/{loan_id}`):**
  - Pengguna/Asisten membuka modal Edit untuk mengubah `due_date`, `purpose`, `notes`, atau `quantity`.
  - **Jika status masih `BORROWED` dan `quantity` berubah:**
    - Bila `new_qty > old_qty`: backend menghitung `delta = new_qty - old_qty`, memvalidasi `available_stock >= delta`, lalu mengurangi `available_stock -= delta`.
    - Bila `new_qty < old_qty`: backend menghitung `delta = old_qty - new_qty`, lalu memulihkan `available_stock += delta`.
  - **Jika status sudah `RETURNED`:** Perubahan `quantity` ditolak (`400 Bad Request`) agar riwayat stok tetap konsisten; hanya `notes` atau `purpose` yang boleh diperbarui.
- **Hapus Transaksi (`DELETE /api/loans/{loan_id}`):**
  - Pengguna/Asisten mengklik tombol Hapus dan mengonfirmasi dialog.
  - **Jika status masih `BORROWED`:** Backend otomatis memulihkan `available_stock += loan.quantity` sebelum menghapus record dari `loans` dict!
  - **Jika status sudah `RETURNED`:** Stok sudah pernah kembali sebelumnya, sehingga backend langsung menghapus record dari `loans` dict tanpa menambah stok dua kali.

---

### Flow 5: Manajemen Inventaris Alat (`Equipments` CRUD — Asisten Lab)
1. Asisten Lab membuka halaman `/equipments`.
2. **Create:** Klik `+ Tambah Alat`, isi kode alat (`EQ-008`), nama, kategori, `total_stock`, kondisi, dan lokasi rak → submit `POST /api/equipments` → alat muncul di tabel & katalog dengan `available_stock = total_stock`.
3. **Update:** Klik `Edit` pada baris alat → ubah nama, lokasi, kondisi, atau `total_stock` → submit `PUT /api/equipments/{id}`.
   - Jika `total_stock` dinaikkan (+3), `available_stock` ikut naik (+3).
   - Jika `total_stock` diturunkan di bawah jumlah alat yang sedang dipinjam (`borrowed_count`), backend mengembalikan `409 Conflict` beserta keterangan jumlah yang sedang dipinjam.
4. **Delete:** Klik `Hapus` → konfirmasi → submit `DELETE /api/equipments/{id}`.
   - Jika alat sedang terikat pada transaksi `BORROWED`, backend menolak dengan `409 Conflict`.

---

### Flow 6: Manajemen Pengguna (`Users` CRUD — Asisten Lab)
1. Asisten Lab membuka halaman `/users`.
2. **Create:** Klik `+ Tambah Pengguna`, isi NIM/NIP, Nama, Email, Role (`mahasiswa` / `asisten`), Prodi/Unit, No HP → submit `POST /api/users`. Backend memastikan `nim_nip` dan `email` unik.
3. **Update:** Klik `Edit` pada baris pengguna → ubah data profil atau peran → submit `PUT /api/users/{id}`.
4. **Delete:** Klik `Hapus` → submit `DELETE /api/users/{id}`.
   - Jika pengguna masih memiliki pinjaman aktif (`BORROWED`), backend menolak (`409 Conflict`).
   - Jika pengguna yang dihapus kebetulan adalah `activeUser` di frontend, frontend otomatis mengalihkan sesi aktif ke pengguna lain yang masih tersedia.

---

### Flow 7: Reset Demo Data (In-Memory State Reset)
1. Asisten Lab mengklik tombol `Reset Data Demo` di halaman Dashboard atau Topbar (dengan konfirmasi singkat).
2. Frontend memanggil `POST /api/system/reset`.
3. Backend menyalin ulang `SEED_DATA` ke in-memory `dict`, mengembalikan seluruh user, alat, dan transaksi pinjaman ke kondisi awal yang bersih.
4. Frontend memuat ulang data Dashboard, Katalog, Loans, dan `activeUser`.

---

## 3. Matriks Validasi & Penanganan Edge Case

| Skenario Edge Case | Perilaku Backend | Perilaku Frontend |
| :--- | :--- | :--- |
| Meminjam alat saat `available_stock == 0` | Return `409 Conflict` (`"Stok alat tidak mencukupi"`) | Tombol `Pinjam` di kartu alat disabled (`Stok Habis`); jika tetap tersubmit via form, tampilkan alert error. |
| Mengajukan `quantity <= 0` | Return `422 Unprocessable Entity` (Pydantic validation) | Input `min={1}` dan `max={available_stock}` di modal form. |
| Mengembalikan pinjaman yang sudah `RETURNED` | Return `409 Conflict` (`"Transaksi sudah dikembalikan"`) | Tombol `Kembalikan` disembunyikan untuk baris `RETURNED`, diganti badge tanggal kembali. |
| Menghapus `Equipment` yang sedang dipinjam (`BORROWED`) | Return `409 Conflict` (`"Alat masih sedang dipinjam"`) | Tampilkan toast peringatan agar pinjaman diselesaikan/dikembalikan dahulu. |
| Menghapus `User` yang masih memiliki pinjaman `BORROWED` | Return `409 Conflict` (`"Pengguna masih memiliki pinjaman aktif"`) | Tampilkan toast peringatan beserta petunjuk. |
| Mahasiswa mencoba memanggil endpoint admin (`POST/PUT/DELETE` Equipments/Users) | Return `403 Forbidden` jika header `X-User-Id` ber-role `mahasiswa` | Menu `/equipments` dan `/users` tidak tampil untuk Mahasiswa (atau tampil dalam mode info terproteksi). |
| Backend restart (RAM in-memory terhapus) | `LabGearStore` otomatis terinisialisasi ulang dengan `SEED_DATA` | Frontend tetap bekerja mulus setelah refresh karena data seed langsung tersedia. |
