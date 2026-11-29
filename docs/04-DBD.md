# 04 — Design Brief Documentation (DBD)
**Nama Produk:** LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT  
**Versi Dokumen:** 2.0 (Neo-Brutalism Industrial Lab Redesign)  
**Referensi Terkait:** [01-PRD.md](./01-PRD.md), [03-AFD.md](./03-AFD.md), [brutalist-ui-studio](../.agents/plugins/brutalist-ui-studio/SKILL.md)

---

## 1. Arah Visual & Prinsip Desain (Anti-AI-Slop)

**Tema Estetika:** *Neo-Brutalism Industrial Lab (High-Voltage Edition)* — terinspirasi dari *datasheet* perangkat keras, label peringatan bengkel elektronika, dan terminal inventaris laboratorium yang tajam, jujur secara struktural, kontras tinggi, dan bebas dari klise SaaS bulat (*rounded-xl* / *soft shadows* / sidebar generik).

**Prinsip Utama:**
1. **Structural Honesty:** Sudut `0px` tajam di seluruh kartu, tombol, input, badge, dan modal dengan garis border solid `#111111` (`2px–3px`) dan bayangan offset tanpa blur (`4px 4px 0 #111111` / `8px 8px 0 #111111`).
2. **Tactile Mechanical Feedback:** Setiap tombol bertindak seperti sakelar fisik lab yang menekan ke dalam bayangannya saat di-*hover* atau diklik.
3. **Command Masthead + Exposed Grid:** Menggantikan sidebar SaaS dengan *Full-Width Masthead*, *Telemetry Status Strip*, dan *Segmented Tab Strip* bernomor `[01]`–`[04]`.
4. **Hardware Spec-Sheet Clarity:** Setiap kartu alat tampil layaknya lembar spesifikasi alat dengan kode seri monospace, lokasi rak, dan **segmented discrete stock blocks** (*bukan* progress bar tipis membulat).

---

## 2. Design Tokens (High-Voltage Lab)

### 2.1 Palet Warna
| Token | Hex | Penggunaan |
| :--- | :--- | :--- |
| **Warm Lab Paper** | `#F4F1EA` | Latar belakang utama kanvas dengan grid teknik tipis. |
| **Concrete Panel** | `#ECE8DE` | Latar panel sekunder, tabel header strip, & area non-aktif. |
| **Raw White** | `#FFFFFF` | Permukaan kartu spec-sheet, sel data, & modal dialog. |
| **Ink Black** | `#111111` | Border utama (`2px/3px`), teks primer, dan hard offset shadow. |
| **Signal Orange** | `#FF5500` | Tombol CTA utama (`PINJAM ALAT`, `SIMPAN`, `AJUKAN`). |
| **Volt Yellow** | `#FFE600` | Tab navigasi aktif, badge peringatan stok menipis, label sorotan. |
| **Acid Mint** | `#B8FF65` | Status `TERSEDIA` / `RETURNED` / kondisi `BAIK`. |
| **Signal Red** | `#FF2E00` | Status `HABIS`, tombol hapus/destruktif, & alert validasi error. |
| **Industrial Cobalt** | `#0047FF` | Kode inventaris, tag peran `ASISTEN LAB`, & focus outline. |

### 2.2 Tipografi
- **Display & UI Font:** `Space Grotesk` (`600`–`800` untuk judul/heading tegas, `500`–`600` untuk isi).
- **Technical Monospace Font:** `JetBrains Mono` (`tabular-nums`) untuk kode alat (`EQ-ESP32`), kode pinjam (`LN-2026-001`), NIM/NIP, rasio stok (`08 / 10`), dan stempel waktu.

### 2.3 Geometri & Elevasi
- **Corner Radius:** `0px` mutlak di seluruh komponen.
- **Border:** `2px solid #111111` (standar) dan `3px solid #111111` (masthead & modal).
- **Hard Offset Shadows:** `shadow-[4px_4px_0_#111111]` (cards/CTA), `shadow-[8px_8px_0_#111111]` (modals).

---

## 3. Frontend Sketch / Wireframes (Neo-Brutalism Industrial Lab)

### 3.1 Sketsa Halaman 1: Command Masthead + Katalog Alat (`/`)

```text
+======================================================================================+
| [BLK: LABGEAR]  SISTEM INVENTARIS & PEMINJAMAN LAB IOT     NODE:LAPTOP | [USER: RAKA] |
+======================================================================================+
| [01] KATALOG ALAT* | [02] LOG PEMINJAMAN (2) | [03] INVENTARIS CRUD | [04] USERS     |
|--------------------------------------------------------------------------------------|
| +--------------------+--------------------+--------------------+-------------------+ |
| | 01 / JENIS ALAT    | 02 / UNIT TERSEDIA | 03 / PINJAMAN AKTIF| 04 / TOTAL USERS  | |
| |         07         |      63 / 66       |         02         |        03         | |
| +--------------------+--------------------+--------------------+-------------------+ |
|                                                                                      |
| [ CARI KODE / NAMA / RAK...             ] [ KATEGORI: SEMUA v ] [x HANYA TERSEDIA ]  |
|                                                                                      |
| +----------------------------------+  +----------------------------------+           |
| | [EQ-ESP32]        [TERSEDIA]     |  | [EQ-RPI4]         [STOK MENIPIS] |           |
| |==================================|  |==================================|           |
| | ESP32 DevKit V1 (WiFi + BLE)     |  | Raspberry Pi 4 Model B (4GB)     |           |
| | MICROCONTROLLER • RAK A1         |  | SBC • RAK A2                     |           |
| | STOK: [■][■][■][■][■][■][■][■][□][□] 08/10 | STOK: [■][■][■][□] 03/04     |           |
| | KONDISI: BAIK   [ PINJAM ALAT ->]|  | KONDISI: BAIK   [ PINJAM ALAT ->]|           |
| +----------------------------------+  +----------------------------------+           |
+======================================================================================+
```

### 3.2 Sketsa Halaman 2: Transaksi Peminjaman (`/loans`)

```text
+======================================================================================+
| LOG TRANSAKSI PEMINJAMAN                                    [ + AJUKAN PEMINJAMAN ]  |
| [ SEMUA (3) ] [ DIPINJAM (2) ] [ DIKEMBALIKAN (1) ]    [ ] HANYA TRANSAKSI SAYA      |
| [ CARI KODE PINJAM / NAMA PEMINJAM / NIM / ALAT...                                 ] |
+--------------------------------------------------------------------------------------+
| KODE        | PEMINJAM            | PERANGKAT         | QTY | STATUS    | AKSI       |
|=============|=====================|===================|=====|===========|============|
| LN-2026-001 | Raka Pratama [MHS]  | ESP32 DevKit V1   |  02 | [BORROWED]| [KEMBALIKAN]|
|             | 1301220001          | EQ-ESP32 • Rak A1 |     |           | [E] [DEL]  |
+--------------------------------------------------------------------------------------+
```

### 3.3 Sketsa Modal Command Dialog (`BorrowModal`)

```text
+==================================================+
| AJUKAN PEMINJAMAN ALAT                     [ X ] |
|==================================================|
| PERANGKAT: [EQ-ESP32] ESP32 DevKit V1  [STOK: 8] |
| PEMINJAM : Raka Pratama (1301220001)             |
| JUMLAH   : [ 02 ]    TGL KEMBALI : [ 2026-11-21 ]|
| KEPERLUAN: [ Praktikum Modul 4 - MQTT          ] |
|                   [ BATAL ]  [ KONFIRMASI -> ]   |
+==================================================+
  (Shadow offset keras: 8px 8px 0 #111111)
```

---

## 4. Daftar Komponen & Aksesibilitas

1. **`Layout.jsx`:** Masthead hitam-krem keras + Telemetry Strip + Segmented Tab Strip `[01]`–`[04]` yang berubah menjadi tab horizontal *scrollable* rapi di mobile (`390px`), plus Active User Pill & Reset Demo switch.
2. **`StockBlocks` (di `DashboardCatalogPage.jsx` & `EquipmentsAdminPage.jsx`):** Visualisasi stok unit dalam bentuk blok tersegmentasi tegas (`bg-[#B8FF65]` / `bg-[#FFE600]` / `bg-[#FF2E00]`) dengan pembatas `#111111`.
3. **`StatusBadge.jsx`:** Stempel status ber-border `2px solid #111111`, huruf kapital monospace tegas (`TERSEDIA`, `MENIPIS`, `HABIS`, `BORROWED`, `RETURNED`, `ASISTEN LAB`, `MAHASISWA`).
4. **Aksesibilitas Modern:** Dukungan tombol `Escape` pada seluruh dialog, `:focus-visible` outline tebal kontras tinggi (`#0047FF`), `aria-live="polite"` pada Toast, dan hormati `prefers-reduced-motion`.
