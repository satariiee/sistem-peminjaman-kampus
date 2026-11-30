# Sistem Peminjaman Barang Kampus

Aplikasi web untuk mengelola peminjaman barang di lingkungan kampus. Aplikasi memiliki dua jenis pengguna: **Mahasiswa** dan **Admin**.

> **Catatan Keamanan:** Autentikasi pada aplikasi ini merupakan implementasi pembelajaran dan belum ditujukan untuk lingkungan produksi.

---

## 📋 Deskripsi

Sistem Peminjaman Barang Kampus adalah aplikasi web sederhana yang memungkinkan:
- **Mahasiswa**: Melihat daftar barang, mengajukan peminjaman, melihat status peminjaman, dan mengembalikan barang.
- **Admin**: Mengelola data pengguna, barang, dan peminjaman (CRUD lengkap).

Aplikasi menggunakan arsitektur **frontend-backend terpisah** yang berkomunikasi melalui **REST API** menggunakan HTTP Protocol.

---

## 🛠️ Teknologi yang Digunakan

| Komponen | Teknologi |
|----------|-----------|
| Frontend | HTML5, CSS3, JavaScript Vanilla, Fetch API |
| Backend | Python, Flask, Flask-CORS |
| Data | Python Dictionary (in-memory) |
| Komunikasi | HTTP REST API (JSON) |
| Password | Werkzeug password hashing |

---

## 📁 Struktur Folder

```
sistem-peminjaman-kampus/
│
├── frontend/
│   ├── index.html          # Halaman Login
│   ├── register.html       # Halaman Register
│   ├── dashboard.html      # Dashboard
│   ├── items.html          # Daftar Barang
│   ├── loans.html          # Peminjaman & Pengelolaan Pengguna
│   ├── profile.html        # Profil Pengguna
│   │
│   ├── css/
│   │   └── style.css       # Stylesheet utama
│   │
│   └── js/
│       ├── api.js           # Konfigurasi API & fungsi request
│       ├── auth.js          # Autentikasi & session management
│       ├── dashboard.js     # Logika dashboard
│       ├── items.js         # Logika CRUD barang
│       └── loans.js         # Logika peminjaman & pengguna
│
├── backend/
│   ├── app.py              # Aplikasi Flask (REST API)
│   ├── data.py             # Data dummy (in-memory)
│   └── requirements.txt    # Dependency Python
│
├── README.md
└── .gitignore
```

---

## 🚀 Cara Instalasi & Menjalankan

### Prasyarat
- Python 3.8 atau lebih baru
- pip (Python package manager)
- Web browser modern (Chrome, Firefox, Edge)

### 1. Clone atau Ekstrak Proyek

```bash
cd sistem-peminjaman-kampus
```

### 2. Install Dependency Backend

```bash
cd backend
pip install -r requirements.txt
```

### 3. Jalankan Backend Server

```bash
python app.py
```

Server akan berjalan di `http://127.0.0.1:5000`

### 4. Jalankan Frontend

Buka file `frontend/index.html` di browser, atau gunakan local development server:

```bash
cd frontend
python -m http.server 8080
```

Kemudian buka `http://127.0.0.1:8080` di browser.

> **Penting:** Pastikan backend sudah berjalan sebelum menggunakan frontend.

---

## 🔑 Akun Demo

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@kampus.ac.id | admin123 |
| Mahasiswa | budi@mahasiswa.ac.id | budi123 |
| Mahasiswa | siti@mahasiswa.ac.id | siti123 |
| Mahasiswa | andi@mahasiswa.ac.id | andi123 |

---

## 📡 Daftar Endpoint API

### Authentication

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/register` | Register pengguna baru |
| POST | `/api/login` | Login pengguna |

### Pengguna

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/users` | Mendapatkan semua pengguna |
| POST | `/api/users` | Menambahkan pengguna baru |
| PUT | `/api/users/<id>` | Memperbarui pengguna |
| DELETE | `/api/users/<id>` | Menghapus pengguna |

### Barang

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/items` | Mendapatkan semua barang |
| POST | `/api/items` | Menambahkan barang baru |
| PUT | `/api/items/<id>` | Memperbarui barang |
| DELETE | `/api/items/<id>` | Menghapus barang |

### Peminjaman

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/loans` | Mendapatkan semua peminjaman |
| POST | `/api/loans` | Membuat peminjaman baru |
| PUT | `/api/loans/<id>` | Memperbarui status peminjaman |
| PUT | `/api/loans/<id>/return` | Mengembalikan barang |
| GET | `/api/loans/user/<user_id>` | Peminjaman berdasarkan pengguna |

---

## ✨ Fitur Utama

- ✅ Login & Register
- ✅ Dashboard dengan statistik
- ✅ CRUD Barang (Admin)
- ✅ CRUD Pengguna (Admin)
- ✅ Pengajuan Peminjaman (Mahasiswa)
- ✅ Persetujuan/Penolakan Peminjaman (Admin)
- ✅ Pengembalian Barang
- ✅ Pencarian Barang & Peminjaman
- ✅ Validasi input & error handling
- ✅ Manajemen stok otomatis
- ✅ Responsive design (desktop & mobile)
- ✅ Password hashing

---

## 📝 Catatan

- Data disimpan dalam memori (Python dictionary) dan akan **reset** saat server di-restart.
- Tidak menggunakan database SQL maupun NoSQL.
- Autentikasi menggunakan session storage browser (implementasi pembelajaran).
- Password di-hash menggunakan Werkzeug sebelum disimpan.
