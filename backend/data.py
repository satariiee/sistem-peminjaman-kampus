"""
Data module for Sistem Peminjaman Barang Kampus.
All data is stored in-memory using Python dictionaries.
Data will reset when the server restarts.
"""

from werkzeug.security import generate_password_hash

# ============================================================
# ENTITY: Pengguna (Users)
# ============================================================
users = [
    {
        "id": 1,
        "nama": "Admin Kampus",
        "email": "admin@kampus.ac.id",
        "password": generate_password_hash("admin123"),
        "role": "admin"
    },
    {
        "id": 2,
        "nama": "Budi Santoso",
        "email": "budi@mahasiswa.ac.id",
        "password": generate_password_hash("budi123"),
        "role": "mahasiswa"
    },
    {
        "id": 3,
        "nama": "Siti Nurhaliza",
        "email": "siti@mahasiswa.ac.id",
        "password": generate_password_hash("siti123"),
        "role": "mahasiswa"
    },
    {
        "id": 4,
        "nama": "Andi Pratama",
        "email": "andi@mahasiswa.ac.id",
        "password": generate_password_hash("andi123"),
        "role": "mahasiswa"
    }
]

# ============================================================
# ENTITY: Barang (Items)
# ============================================================
items = [
    {
        "id": 1,
        "nama_barang": "Proyektor Epson EB-X51",
        "kategori": "Elektronik",
        "stok": 5,
        "status": "Tersedia"
    },
    {
        "id": 2,
        "nama_barang": "Laptop ASUS VivoBook",
        "kategori": "Elektronik",
        "stok": 3,
        "status": "Tersedia"
    },
    {
        "id": 3,
        "nama_barang": "Kamera Canon EOS 3000D",
        "kategori": "Elektronik",
        "stok": 2,
        "status": "Tersedia"
    },
    {
        "id": 4,
        "nama_barang": "Microphone Wireless",
        "kategori": "Audio",
        "stok": 4,
        "status": "Tersedia"
    },
    {
        "id": 5,
        "nama_barang": "Speaker Portable JBL",
        "kategori": "Audio",
        "stok": 3,
        "status": "Tersedia"
    },
    {
        "id": 6,
        "nama_barang": "Papan Tulis Portable",
        "kategori": "Alat Tulis",
        "stok": 6,
        "status": "Tersedia"
    },
    {
        "id": 7,
        "nama_barang": "Tripod Kamera",
        "kategori": "Aksesoris",
        "stok": 4,
        "status": "Tersedia"
    },
    {
        "id": 8,
        "nama_barang": "Extension Cable 10m",
        "kategori": "Elektronik",
        "stok": 8,
        "status": "Tersedia"
    },
    {
        "id": 9,
        "nama_barang": "Toolkit Set",
        "kategori": "Peralatan",
        "stok": 0,
        "status": "Tidak Tersedia"
    },
    {
        "id": 10,
        "nama_barang": "Printer HP LaserJet",
        "kategori": "Elektronik",
        "stok": 1,
        "status": "Tersedia"
    }
]

# ============================================================
# ENTITY: Peminjaman (Loans)
# ============================================================
loans = [
    {
        "id": 1,
        "pengguna_id": 2,
        "barang_id": 1,
        "tanggal_pinjam": "2026-11-25",
        "tanggal_kembali": None,
        "status": "Dipinjam"
    },
    {
        "id": 2,
        "pengguna_id": 3,
        "barang_id": 3,
        "tanggal_pinjam": "2026-11-20",
        "tanggal_kembali": "2026-11-28",
        "status": "Dikembalikan"
    },
    {
        "id": 3,
        "pengguna_id": 2,
        "barang_id": 5,
        "tanggal_pinjam": "2026-11-28",
        "tanggal_kembali": None,
        "status": "Menunggu"
    },
    {
        "id": 4,
        "pengguna_id": 4,
        "barang_id": 2,
        "tanggal_pinjam": "2026-11-29",
        "tanggal_kembali": None,
        "status": "Disetujui"
    }
]

# ============================================================
# AUTO-INCREMENT COUNTERS
# ============================================================
counters = {
    "users": 5,
    "items": 11,
    "loans": 5
}


def get_next_id(entity):
    """Get the next auto-increment ID for an entity."""
    current = counters[entity]
    counters[entity] = current + 1
    return current
