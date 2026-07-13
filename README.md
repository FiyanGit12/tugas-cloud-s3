# GameLib — Tugas Cloud S3

<p>
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Flask-Python%203.11-000000?style=flat-square&logo=flask&logoColor=white" alt="Flask"/>
  <img src="https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/AWS%20S3-LocalStack-FF9900?style=flat-square&logo=amazons3&logoColor=white" alt="S3 / LocalStack"/>
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose"/>
  <img src="https://img.shields.io/badge/License-MIT-brightgreen?style=flat-square" alt="MIT License"/>
</p>

Aplikasi perpustakaan game berbasis web dengan penyimpanan file menggunakan **AWS S3 (LocalStack)**. Dibangun dengan React + Flask + PostgreSQL, di-deploy menggunakan Docker Compose.

> Cukup install **Docker Desktop**, lalu jalankan satu perintah — semua service (database, storage, backend, frontend) akan berjalan otomatis.

---

## Daftar Isi

- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Fitur Utama](#fitur-utama)
- [Cara Menjalankan](#cara-menjalankan)
- [Struktur Proyek](#struktur-proyek)
- [Arsitektur Sistem](#arsitektur-sistem)
- [Penggunaan LocalStack S3](#penjelasan-penggunaan-localstack-s3)
- [Troubleshooting](#troubleshooting)
- [Kredensial Development](#kredensial-development)
- [Anggota Kelompok](#anggota-kelompok)
- [Lisensi](#lisensi)

---

## Teknologi yang Digunakan

| Layer      | Teknologi                                   |
|------------|----------------------------------------------|
| Frontend   | React 19 + TypeScript + Tailwind CSS v3       |
| Backend    | Python 3.11 + Flask + SQLAlchemy              |
| Database   | PostgreSQL 15                                 |
| Storage    | AWS S3 via **LocalStack** (S3 lokal, tanpa biaya AWS) |
| Deployment | Docker Compose + Nginx                        |

---

## Fitur Utama

- Browse dan search game library
- Filter berdasarkan genre (Action, RPG, Strategy, dll)
- Admin panel dengan login modal (popup)
- Upload cover image dan file game ke S3 (LocalStack)
- Download game via presigned URL (expire 5 menit)
- Hapus game + otomatis hapus file di S3

---

## Cara Menjalankan

### Prasyarat

Pastikan sudah terinstall:

| Tools | Link | Cek Instalasi |
|-------|------|----------------|
| Docker Desktop | [Download](https://www.docker.com/products/docker-desktop/) | `docker --version` |
| Git | [Download](https://git-scm.com/downloads) | `git --version` |

---

### 1. Clone Repository

```bash
git clone https://github.com/FiyanGit12/tugas-cloud-s3.git
cd tugas-cloud-s3
```

> Jika mengalami error autentikasi saat `push` (bukan `clone`), GitHub tidak lagi mendukung login dengan password biasa. Gunakan **Personal Access Token** sebagai pengganti password — lihat [panduan resmi GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens).

---

### 2. Buat File Konfigurasi

Copy file `.env.example` menjadi `.env`:

**Windows (Command Prompt):**
```cmd
copy .env.example .env
```

**Mac / Linux:**
```bash
cp .env.example .env
```

> File `.env` sudah berisi nilai default untuk development/testing dan bisa langsung dipakai tanpa diubah.

---

### 3. Jalankan Aplikasi

```bash
docker compose up --build
```

Perintah ini akan:
1. Download image yang dibutuhkan (pertama kali ±3–5 menit)
2. Build frontend dan backend
3. Menjalankan semua service (database, storage, backend, frontend)

Tunggu hingga muncul output seperti ini:
```
game-library-frontend    | /docker-entrypoint.sh: Configuration complete; ready for start up
game-library-backend     | [INFO] Booting worker with pid: ...
```

---

### 4. Buka Aplikasi

| Service | URL |
|---------|-----|
| Aplikasi | http://localhost |
| Backend API | http://localhost:5000/api/health |
| LocalStack S3 | http://localhost:4566 |

---

### 5. Login sebagai Admin

1. Buka http://localhost
2. Klik tombol **Login** di pojok kanan atas navbar
3. Masukkan username dan password (lihat [Kredensial Development](#kredensial-development))
4. Klik **Sign In** → akan diarahkan ke halaman Admin Dashboard

---

### 6. Menambah Game (Uji Fitur S3)

1. Di Admin Dashboard, klik **+ Add Game**
2. Isi form: **Title**, **Developer**, **Genre**, **File Size**, **Description**
3. Upload **Cover Art** (JPG/PNG)
4. Upload **Game File** (ZIP/RAR/EXE) → file ini disimpan ke S3
5. Klik **Create Game**

File akan tersimpan di **LocalStack S3** (bucket: `game-library-bucket`).

---

### 7. Uji Download dari S3

1. Kembali ke halaman utama (http://localhost)
2. Klik game yang baru ditambahkan
3. Klik tombol **Download Game**
4. Browser akan membuka **presigned URL** dari S3 yang expire dalam 5 menit

---

### 8. Verifikasi File di S3 (Opsional)

```bash
docker compose exec localstack awslocal s3 ls s3://game-library-bucket --recursive
```

---

### Menghentikan Aplikasi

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
┌──────────────────┐
│  Nginx (port 80)  │  ← Serve React frontend
│  + API Proxy      │  ← Forward /api/* ke backend
└─────────┬────────┘
          │
          ▼
┌──────────────────┐        ┌───────────────────┐
│  Flask Backend   │◄──────►│  PostgreSQL DB     │
│  (port 5000)     │        │  (game metadata)   │
└─────────┬────────┘        └───────────────────┘
          │
          ▼
┌──────────────────┐
│  LocalStack S3   │  ← Menyimpan file game & cover
│  (port 4566)     │
└──────────────────┘
```

---

## Penjelasan Penggunaan LocalStack S3

**LocalStack** adalah emulator AWS yang berjalan secara lokal di Docker. Proyek ini menggunakannya untuk mensimulasikan layanan AWS S3 tanpa membutuhkan akun AWS atau biaya apapun.

| Fitur S3 yang Diimplementasikan | Keterangan |
|----------------------------------|------------|
| `PutObject` | Upload file game & cover art |
| `DeleteObject` | Hapus file saat game dihapus |
| `generate_presigned_url` | URL download sementara (expire 5 menit) |
| `list_objects_v2` | Audit file orphan di bucket |

---

## Troubleshooting

<details>
<summary><strong>Port 80 sudah dipakai</strong></summary>

```yaml
# Ganti port frontend di docker-compose.yml
ports:
  - "8080:80"   # ganti 80 ke 8080
# Lalu akses via http://localhost:8080
```
</details>

<details>
<summary><strong>Container backend terus restart</strong></summary>

```bash
docker compose logs backend
```
</details>

<details>
<summary><strong>Upload file gagal</strong></summary>

- Pastikan LocalStack sudah healthy: `docker compose ps`
- Cek log: `docker compose logs localstack`
</details>

<details>
<summary><strong>Ingin reset semua data</strong></summary>

```bash
docker compose down -v
docker compose up --build
```
</details>

---

## Kredensial Development

> **Khusus untuk environment lokal/testing.** Kredensial ini didefinisikan di `.env.example` dan **wajib diganti** sebelum deploy ke production atau environment publik mana pun.

| | |
|-|-|
| Admin Username | `admin` |
| Admin Password | `admin123` |
| Database Name | `gamelibrary` |
| DB User | `admin` |
| DB Password | `admin123` |

---

## Anggota Kelompok

| Nama | NIM |
|------|-----|
| Alfiyan Arif Maulana Ahmad | 32602400034 |

**Mata Kuliah:** Cloud Computing
**Kelas:** B

---

## Lisensi

MIT — Tugas Mata Kuliah Cloud Computing
