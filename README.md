# 🎮 GameLib — Tugas Cloud S3

Aplikasi perpustakaan game berbasis web dengan penyimpanan file menggunakan **AWS S3 (LocalStack)**. Dibangun dengan React + Flask + PostgreSQL, di-deploy menggunakan Docker Compose.

> Cukup install **Docker Desktop**, lalu jalankan satu perintah — semua service (database, storage, backend, frontend) akan berjalan otomatis.

---

## Teknologi yang Digunakan

| Layer     | Teknologi |
|-----------|-----------|
| Frontend  | React 19 + TypeScript + Tailwind CSS v3 |
| Backend   | Python 3.11 + Flask + SQLAlchemy |
| Database  | PostgreSQL 15 |
| Storage   | AWS S3 via **LocalStack** (S3 lokal tanpa biaya AWS) |
| Deployment| Docker Compose + Nginx |

---

## Fitur Utama

- 📚 Browse dan search game library
- 🔍 Filter berdasarkan genre (Action, RPG, Strategy, dll)
- 🔐 Admin panel dengan login modal (popup)
- 📤 Upload cover image dan file game ke S3 (LocalStack)
- 📥 Download game via presigned URL (expire 5 menit)
- 🗑️ Hapus game + otomatis hapus file di S3

---

## Cara Menjalankan

### Prasyarat

Pastikan sudah terinstall:

- **Docker Desktop** → https://www.docker.com/products/docker-desktop/
  - Cek: buka terminal, ketik `docker --version`
- **Git** → https://git-scm.com/downloads
  - Cek: `git --version`

---

### Langkah 1 — Clone Repository

```bash
git clone https://github.com/FiyanGit12/tugas-cloud-s3.git
cd tugas-cloud-s3
```

---

### Langkah 2 — Buat File Konfigurasi

Copy file `.env.example` menjadi `.env`:

**Windows (Command Prompt):**
```cmd
copy .env.example .env
```

**Mac / Linux:**
```bash
cp .env.example .env
```

> File `.env` sudah berisi nilai default yang langsung bisa dipakai untuk development/testing. Tidak perlu diubah.

---

### Langkah 3 — Jalankan Aplikasi

```bash
docker compose up --build
```

Perintah ini akan:
1. Download image yang dibutuhkan (pertama kali ±3-5 menit)
2. Build frontend dan backend
3. Menjalankan semua service (database, storage, backend, frontend)

Tunggu hingga muncul output seperti ini:
```
game-library-frontend    | /docker-entrypoint.sh: Configuration complete; ready for start up
game-library-backend     | [INFO] Booting worker with pid: ...
```

---

### Langkah 4 — Buka Aplikasi

| Service | URL |
|---------|-----|
| 🌐 **Aplikasi** | http://localhost |
| 🔧 Backend API | http://localhost:5000/api/health |
| 🪣 LocalStack S3 | http://localhost:4566 |

---

### Langkah 5 — Login sebagai Admin

1. Buka http://localhost
2. Klik tombol **Login** di pojok kanan atas navbar
3. Masukkan username dan password (lihat tabel **Kredensial Default** di bagian bawah)
4. Klik **Sign In** → akan diarahkan ke halaman Admin Dashboard

---

### Langkah 6 — Menambah Game (Uji Fitur S3)

1. Di Admin Dashboard, klik **+ Add Game**
2. Isi form:
   - **Title** — nama game
   - **Developer** — nama developer
   - **Genre** — pilih satu atau lebih genre
   - **File Size** — ukuran file (contoh: 4.5 GB)
   - **Description** — deskripsi singkat
3. Upload **Cover Art** (gambar JPG/PNG)
4. Upload **Game File** (file ZIP/RAR/EXE) → ini yang disimpan ke S3
5. Klik **Create Game**

File akan tersimpan di **LocalStack S3** (bucket: `game-library-bucket`).

---

### Langkah 7 — Uji Download dari S3

1. Kembali ke halaman utama (http://localhost)
2. Klik game yang baru ditambahkan
3. Klik tombol **Download Game**
4. Browser akan membuka **presigned URL** dari S3 yang expire dalam 5 menit

---

### Langkah 8 — Verifikasi File di S3 (Opsional)

Cek isi bucket S3 via LocalStack:

```bash
docker compose exec localstack awslocal s3 ls s3://game-library-bucket --recursive
```

---

## Menghentikan Aplikasi

```bash
# Hentikan sementara (data tetap tersimpan)
docker compose stop

# Hentikan dan hapus container (data tetap tersimpan)
docker compose down

# Hentikan + hapus semua data (database dan S3 dikosongkan)
docker compose down -v
```

---

## Struktur Proyek

```
tugas-cloud-s3/
├── backend/
│   ├── app.py              # Flask entry point
│   ├── config.py           # Konfigurasi dari env vars
│   ├── models.py           # Model database (SQLAlchemy)
│   ├── init_db.py          # Inisialisasi database & S3 bucket
│   ├── s3_client.py        # Koneksi ke LocalStack S3
│   └── routes/
│       ├── auth.py         # Login / logout admin
│       ├── games.py        # CRUD game + presigned URL download
│       └── upload.py       # Upload file ke S3
├── frontend/
│   └── src/
│       ├── components/     # Navbar (login modal), GameCard, AdminGuard
│       ├── pages/          # HomePage, GameDetailPage, AdminDashboard, AdminGameForm
│       └── context/        # AuthContext (manajemen token)
├── scripts/
│   └── cleanup_orphaned_files.py  # Bersihkan file S3 yang tidak terpakai
├── docker-compose.yml      # Orkestrasi semua service
├── .env.example            # Template konfigurasi
└── README.md
```

---

## Arsitektur Sistem

```
Browser
  │
  ▼
┌─────────────────┐
│  Nginx (port 80) │  ← Serve React frontend
│  + API Proxy     │  ← Forward /api/* ke backend
└────────┬────────┘
         │
         ▼
┌─────────────────┐        ┌──────────────────┐
│  Flask Backend  │◄──────►│  PostgreSQL DB    │
│  (port 5000)    │        │  (game metadata)  │
└────────┬────────┘        └──────────────────┘
         │
         ▼
┌─────────────────┐
│  LocalStack S3  │  ← Menyimpan file game & cover
│  (port 4566)    │
└─────────────────┘
```

---

## Penjelasan Penggunaan LocalStack S3

**LocalStack** adalah emulator AWS yang berjalan secara lokal di Docker. Proyek ini menggunakannya untuk mensimulasikan layanan AWS S3 tanpa membutuhkan akun AWS atau biaya apapun.

| Fitur S3 yang diimplementasikan | Keterangan |
|---------------------------------|-----------|
| `PutObject` | Upload file game & cover art |
| `DeleteObject` | Hapus file saat game dihapus |
| `generate_presigned_url` | URL download sementara (expire 5 menit) |
| `list_objects_v2` | Audit file orphan di bucket |

---

## Troubleshooting

**Problem: Port 80 sudah dipakai**
```bash
# Ganti port frontend di docker-compose.yml
ports:
  - "8080:80"   # ganti 80 ke 8080
# Lalu akses via http://localhost:8080
```

**Problem: Container backend terus restart**
```bash
# Lihat log backend
docker compose logs backend
```

**Problem: Upload file gagal**
- Pastikan LocalStack sudah healthy: `docker compose ps`
- Cek log: `docker compose logs localstack`

**Problem: Ingin reset semua data**
```bash
docker compose down -v
docker compose up --build
```

---

## Kredensial Default

| | |
|-|-|
| Admin Username | `admin` |
| Admin Password | `admin123` |
| Database | `gamelibrary` |
| DB User | `admin` |
| DB Password | `admin123` |

> ⚠️ Ganti semua password di file `.env` sebelum deploy ke production.

---

## Lisensi

MIT — Tugas Mata Kuliah Cloud Computing
