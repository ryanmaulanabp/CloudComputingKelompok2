# 05 — Backend Schema Documentation (BSD)
**Nama Produk:** LabGear — Sistem Peminjaman Inventaris Alat Praktikum & IoT  
**Versi Dokumen:** 1.0  
**Referensi Terkait:** [01-PRD.md](./01-PRD.md), [02-TRD.md](./02-TRD.md), [03-AFD.md](./03-AFD.md)

---

## 1. Konvensi Penyimpanan Data (No-Database JSON/DICT Store)

Sesuai syarat mutlak Tugas 9: **tidak menggunakan database apapun**.  
Seluruh entitas disimpan di dalam object Python `dict` pada modul `backend/app/store.py`:

```python
# Struktur konseptual In-Memory Data Store (Python dict)
self.users: dict[str, dict] = {}       # Key: user["id"]
self.equipments: dict[str, dict] = {}  # Key: equipment["id"]
self.loans: dict[str, dict] = {}       # Key: loan["id"]
```

Setiap mutasi lintas entitas berjalan di dalam `threading.Lock()` sehingga pembaruan `equipments[eq_id]["available_stock"]` dan pembuatan/pembaruan `loans[loan_id]` terjadi secara atomik.

---

## 2. Skema Entitas & Aturan Validasi (Pydantic + JSON/Dict)

### 2.1 Entitas `Users`
| Field | Tipe | Wajib | Constraint / Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Auto | ID unik (mis. `"usr-001"`, atau UUID/short-id saat create). |
| `nim_nip` | `string` | Ya | Unik di antara seluruh users, panjang 5–30 karakter. |
| `name` | `string` | Ya | Nama lengkap, panjang 2–100 karakter. |
| `email` | `string` | Ya | Format email valid & unik di antara seluruh users. |
| `role` | `enum` | Ya | `"mahasiswa"` atau `"asisten"`. |
| `department` | `string` | Ya | Prodi atau nama laboratorium (mis. `"S1 Informatika"`). |
| `phone` | `string` | Tidak | Nomor HP kontak (opsional, default `""`). |
| `created_at` | `string` (ISO 8601) | Auto | Timestamp pembuatan record. |

### 2.2 Entitas `Equipments`
| Field | Tipe | Wajib | Constraint / Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Auto | ID unik (mis. `"eq-001"`). |
| `code` | `string` | Ya | Kode inventaris unik (mis. `"EQ-ESP32-01"`). |
| `name` | `string` | Ya | Nama perangkat (mis. `"ESP32 DevKit V1"`). |
| `category` | `enum` | Ya | `"Microcontroller"`, `"Single-Board Computer"`, `"Sensor"`, `"Alat Ukur"`, `"Komponen & Aksesori"`. |
| `description` | `string` | Tidak | Spesifikasi singkat perangkat. |
| `total_stock` | `integer` | Ya | Minimal `0`. |
| `available_stock` | `integer` | Auto/Calc | Minimal `0`, maksimal `total_stock`. Saat create, otomatis `= total_stock`. |
| `condition` | `enum` | Ya | `"Baik"`, `"Perlu Kalibrasi"`, `"Rusak Ringan"`. |
| `location` | `string` | Ya | Lokasi rak/lemari lab (mis. `"Rak A1 - Lab IoT"`). |
| `created_at` | `string` (ISO 8601) | Auto | Timestamp pembuatan record. |

### 2.3 Entitas `Loans` (Transaksi Peminjaman — Mengikat `Users` & `Equipments`)
| Field | Tipe | Wajib | Constraint / Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Auto | ID unik (mis. `"ln-001"`). |
| `loan_code` | `string` | Auto | Kode transaksi yang mudah dibaca (mis. `"LN-2026-001"`). |
| `user_id` | `string` | Ya | Foreign-reference ke `users[user_id]`. |
| `equipment_id` | `string` | Ya | Foreign-reference ke `equipments[equipment_id]`. |
| `quantity` | `integer` | Ya | Minimal `1`, maksimal `available_stock` saat pengajuan. |
| `purpose` | `string` | Ya | Keperluan praktikum/proyek (min 3 karakter). |
| `status` | `enum` | Auto | `"BORROWED"` (awal) atau `"RETURNED"`. |
| `borrowed_at` | `string` (ISO 8601) | Auto | Timestamp saat peminjaman dibuat. |
| `due_date` | `string` (`YYYY-MM-DD`) | Ya | Tanggal rencana pengembalian. |
| `returned_at` | `string \| null` | Auto | Diisi timestamp saat dikembalikan, `null` jika masih dipinjam. |
| `return_condition` | `string \| null` | Auto | Kondisi saat pengembalian (`"Baik"`, `"Perlu Kalibrasi"`, `"Rusak Ringan"`), `null` jika belum kembali. |
| `notes` | `string` | Tidak | Catatan tambahan opsional. |

---

## 3. Contoh Hardcoded Seed Data (`SEED_DATA`)

Data awal wajib konsisten secara matematis (`available_stock = total_stock - sum(quantity pinjaman BORROWED untuk alat tsb)`):

```json
{
  "users": [
    {
      "id": "usr-001",
      "nim_nip": "1301220001",
      "name": "Raka Pratama",
      "email": "raka.pratama@student.telkomuniversity.ac.id",
      "role": "mahasiswa",
      "department": "S1 Informatika",
      "phone": "081234567890",
      "created_at": "2026-11-01T08:00:00Z"
    },
    {
      "id": "usr-002",
      "nim_nip": "1301220045",
      "name": "Sinta Dewi",
      "email": "sinta.dewi@student.telkomuniversity.ac.id",
      "role": "mahasiswa",
      "department": "S1 Teknik Komputer",
      "phone": "081298765432",
      "created_at": "2026-11-01T08:05:00Z"
    },
    {
      "id": "usr-003",
      "nim_nip": "2100010012",
      "name": "Nadya Kusuma",
      "email": "nadya.kusuma@lab.telkomuniversity.ac.id",
      "role": "asisten",
      "department": "Lab Embedded & IoT",
      "phone": "085611223344",
      "created_at": "2026-11-01T07:30:00Z"
    }
  ],
  "equipments": [
    {
      "id": "eq-001",
      "code": "EQ-ESP32",
      "name": "ESP32 DevKit V1 (WiFi + BLE)",
      "category": "Microcontroller",
      "description": "Dual-core Tensilica LX6 240MHz, 30 pin GPIO, micro-USB.",
      "total_stock": 10,
      "available_stock": 8,
      "condition": "Baik",
      "location": "Rak A1 - Lab IoT",
      "created_at": "2026-11-01T07:00:00Z"
    },
    {
      "id": "eq-002",
      "code": "EQ-RPI4",
      "name": "Raspberry Pi 4 Model B (4GB)",
      "category": "Single-Board Computer",
      "description": "Quad-core Cortex-A72, 4GB RAM, Dual Micro-HDMI + adaptor.",
      "total_stock": 4,
      "available_stock": 3,
      "condition": "Baik",
      "location": "Rak A2 - Lemari SBC",
      "created_at": "2026-11-01T07:05:00Z"
    },
    {
      "id": "eq-003",
      "code": "EQ-HCSR04",
      "name": "Sensor Ultrasonik HC-SR04",
      "category": "Sensor",
      "description": "Sensor jarak ultrasonik 2cm - 400cm, 5V DC.",
      "total_stock": 15,
      "available_stock": 15,
      "condition": "Baik",
      "location": "Rak B1 - Laci Sensor",
      "created_at": "2026-11-01T07:10:00Z"
    },
    {
      "id": "eq-004",
      "code": "EQ-UT33D",
      "name": "Digital Multimeter UNI-T UT33D+",
      "category": "Alat Ukur",
      "description": "Pengukur tegangan AC/DC, arus, resistansi, dan kontinuitas.",
      "total_stock": 5,
      "available_stock": 5,
      "condition": "Baik",
      "location": "Rak C1 - Instrumen Ukur",
      "created_at": "2026-11-01T07:15:00Z"
    },
    {
      "id": "eq-005",
      "code": "EQ-UNO",
      "name": "Arduino Uno R3 + Kabel USB",
      "category": "Microcontroller",
      "description": "ATmega328P microcontroller board untuk praktikum dasar.",
      "total_stock": 8,
      "available_stock": 8,
      "condition": "Baik",
      "location": "Rak A1 - Lab IoT",
      "created_at": "2026-11-01T07:20:00Z"
    },
    {
      "id": "eq-006",
      "code": "EQ-DHT22",
      "name": "Sensor Suhu & Kelembaban DHT22",
      "category": "Sensor",
      "description": "Digital temperature & humidity sensor akurasi tinggi.",
      "total_stock": 12,
      "available_stock": 12,
      "condition": "Baik",
      "location": "Rak B1 - Laci Sensor",
      "created_at": "2026-11-01T07:25:00Z"
    },
    {
      "id": "eq-007",
      "code": "EQ-BBKIT",
      "name": "Breadboard 830 Point + Jumper Kit",
      "category": "Komponen & Aksesori",
      "description": "Paket prototipe solderless breadboard & 65 kabel jumper.",
      "total_stock": 12,
      "available_stock": 12,
      "condition": "Baik",
      "location": "Rak B3 - Komponen",
      "created_at": "2026-11-01T07:30:00Z"
    }
  ],
  "loans": [
    {
      "id": "ln-001",
      "loan_code": "LN-2026-001",
      "user_id": "usr-001",
      "equipment_id": "eq-001",
      "quantity": 2,
      "purpose": "Praktikum Modul 4 - MQTT Node ESP32",
      "status": "BORROWED",
      "borrowed_at": "2026-11-12T09:00:00Z",
      "due_date": "2026-11-19",
      "returned_at": null,
      "return_condition": null,
      "notes": "Dipakai berkelompok"
    },
    {
      "id": "ln-002",
      "loan_code": "LN-2026-002",
      "user_id": "usr-002",
      "equipment_id": "eq-002",
      "quantity": 1,
      "purpose": "Pengujian Edge Gateway IoT",
      "status": "BORROWED",
      "borrowed_at": "2026-11-13T13:30:00Z",
      "due_date": "2026-11-20",
      "returned_at": null,
      "return_condition": null,
      "notes": "Termasuk adaptor Type-C"
    },
    {
      "id": "ln-003",
      "loan_code": "LN-2026-003",
      "user_id": "usr-001",
      "equipment_id": "eq-004",
      "quantity": 1,
      "purpose": "Kalibrasi Rangkaian Sensor",
      "status": "RETURNED",
      "borrowed_at": "2026-11-08T10:00:00Z",
      "due_date": "2026-11-10",
      "returned_at": "2026-11-10T15:45:00Z",
      "return_condition": "Baik",
      "notes": "Dikembalikan lengkap dengan probe"
    }
  ]
}
```

---

## 4. Kontrak REST API Endpoint (`/api`)

### 4.1 System & Dashboard Endpoints
| Method | Endpoint | Deskripsi | Response Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Status server & `instance_id` (untuk verifikasi AWS & Load Balancer). | `200 OK`: `{ status, service, instance_id, counts }` |
| `GET` | `/api/dashboard/summary` | Statistik agregat lintas 3 entitas (`total_equipments`, `total_units`, `available_units`, `active_loans_count`, `borrowed_units`, `total_users`). | `200 OK`: JSON summary object |
| `POST` | `/api/system/reset` | Reset in-memory `dict` ke `SEED_DATA` awal. Memerlukan role `asisten` bila header `X-User-Id` dikirim. | `200 OK`: `{ message, summary }` |

### 4.2 Auth / Role Switcher Endpoint
| Method | Endpoint | Request Body / Params | Response & Aturan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/switch` | `{ "user_id": "usr-001" }` atau `{ "nim_nip": "1301220001" }` | `200 OK` mengembalikan object user aktif; `404` jika tidak ditemukan. |

### 4.3 `Users` CRUD Endpoints (`/api/users`)
| Method | Endpoint | Deskripsi & Query Params | Validasi & Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | List semua user. Optional query: `role`, `search`. | `200 OK` |
| `GET` | `/api/users/{user_id}` | Detail 1 user. | `200 OK` / `404 Not Found` |
| `POST` | `/api/users` | Tambah user baru. | `201 Created` / `409 Conflict` jika `nim_nip` atau `email` duplikat / `403` jika caller `mahasiswa`. |
| `PUT` | `/api/users/{user_id}` | Update data user (partial/full). | `200 OK` / `404` / `409` jika bentrok unik / `403` jika caller `mahasiswa`. |
| `DELETE` | `/api/users/{user_id}` | Hapus user. | `200 OK` / `404` / `409 Conflict` jika user masih memiliki loan `BORROWED` / `403` jika caller `mahasiswa`. |

### 4.4 `Equipments` CRUD Endpoints (`/api/equipments`)
| Method | Endpoint | Deskripsi & Query Params | Validasi & Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/equipments` | List alat. Optional query: `category`, `available_only` (`bool`), `search`. | `200 OK` |
| `GET` | `/api/equipments/{equipment_id}` | Detail 1 alat. | `200 OK` / `404 Not Found` |
| `POST` | `/api/equipments` | Tambah alat baru (`available_stock = total_stock`). | `201 Created` / `409 Conflict` jika `code` duplikat / `403` jika caller `mahasiswa`. |
| `PUT` | `/api/equipments/{equipment_id}` | Update alat. Menghitung ulang `available_stock` dari selisih `total_stock` baru. | `200 OK` / `404` / `409` jika `new_total_stock < borrowed_count` / `403` jika caller `mahasiswa`. |
| `DELETE` | `/api/equipments/{equipment_id}` | Hapus alat. | `200 OK` / `404` / `409` jika ada loan `BORROWED` untuk alat ini / `403` jika caller `mahasiswa`. |

### 4.5 `Loans` CRUD & Multi-Entity Endpoints (`/api/loans`)
| Method | Endpoint | Deskripsi & Logika Bisnis | Validasi & Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/loans` | List transaksi peminjaman **diperkaya (enriched)** dengan nested summary `user` (`id`, `name`, `nim_nip`, `role`) dan `equipment` (`id`, `code`, `name`, `category`). Query: `status`, `user_id`, `equipment_id`, `search`. | `200 OK` |
| `GET` | `/api/loans/{loan_id}` | Detail 1 transaksi beserta info user & alat. | `200 OK` / `404 Not Found` |
| `POST` | `/api/loans` | **Create Loan:** Cek `user_id` & `equipment_id`, cek `available_stock >= quantity`, **kurangi `available_stock -= quantity`**, simpan record `BORROWED`. | `201 Created` / `404` jika user/alat tidak ada / `409` jika stok kurang. |
| `PUT` | `/api/loans/{loan_id}` | **Update Loan:** Update `quantity`, `due_date`, `purpose`, `notes`. Jika masih `BORROWED` & `quantity` berubah, sesuaikan `available_stock` secara atomik. | `200 OK` / `400` jika ubah qty saat sudah `RETURNED` / `409` jika stok tambahan kurang. |
| `POST` | `/api/loans/{loan_id}/return` | **Return Loan:** Body opsional `{ "return_condition": "Baik", "notes": "..." }`. Ubah status ke `RETURNED`, isi `returned_at`, **tambah `available_stock += quantity`**. | `200 OK` / `404` / `409 Conflict` jika sudah berstatus `RETURNED`. |
| `DELETE` | `/api/loans/{loan_id}` | **Delete Loan:** Jika masih `BORROWED`, **pulihkan `available_stock += quantity` terlebih dahulu**, lalu hapus record loan. | `200 OK` / `404 Not Found` |

---

## 5. Standar Format Error Response

Seluruh error API mengembalikan format JSON yang konsisten agar mudah ditangani di `frontend/src/services/api.js`:

```json
{
  "detail": "Stok ESP32 DevKit V1 tidak mencukupi (tersedia: 2, diminta: 5).",
  "error_code": "INSUFFICIENT_STOCK"
}
```

Kode error standar (`error_code`):
- `NOT_FOUND` (`404`)
- `DUPLICATE_ENTRY` (`409`)
- `INSUFFICIENT_STOCK` (`409`)
- `ACTIVE_LOAN_DEPENDENCY` (`409`)
- `ALREADY_RETURNED` (`409`)
- `INVALID_STOCK_REDUCTION` (`409`)
- `INVALID_STATE_TRANSITION` (`400`)
- `FORBIDDEN_ROLE` (`403`)
