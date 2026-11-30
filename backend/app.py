"""
Backend Flask Application - Sistem Peminjaman Barang Kampus.

CATATAN KEAMANAN:
Autentikasi pada aplikasi ini merupakan implementasi pembelajaran
dan belum ditujukan untuk lingkungan produksi. Untuk produksi,
gunakan JWT, OAuth2, atau mekanisme autentikasi yang lebih aman.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import date

from data import users, items, loans, get_next_id

app = Flask(__name__)
CORS(app)


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def find_by_id(collection, item_id):
    """Find an item in a collection by its ID."""
    for item in collection:
        if item["id"] == item_id:
            return item
    return None


def user_response(user):
    """Return user dict without password."""
    return {
        "id": user["id"],
        "nama": user["nama"],
        "email": user["email"],
        "role": user["role"]
    }


def validate_email(email):
    """Basic email validation."""
    return email and "@" in email and "." in email


def update_item_status(item):
    """Update item status based on stock."""
    if item["stok"] <= 0:
        item["stok"] = 0
        item["status"] = "Tidak Tersedia"
    else:
        item["status"] = "Tersedia"


# ============================================================
# AUTHENTICATION ENDPOINTS
# ============================================================

@app.route("/api/register", methods=["POST"])
def register():
    """Register a new user (default role: mahasiswa)."""
    data = request.get_json()

    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    nama = data.get("nama", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "").strip()

    # Validation
    if not nama:
        return jsonify({"error": "Nama tidak boleh kosong"}), 400
    if not email:
        return jsonify({"error": "Email tidak boleh kosong"}), 400
    if not validate_email(email):
        return jsonify({"error": "Format email tidak valid"}), 400
    if not password:
        return jsonify({"error": "Password tidak boleh kosong"}), 400
    if len(password) < 5:
        return jsonify({"error": "Password minimal 5 karakter"}), 400

    # Check duplicate email
    for user in users:
        if user["email"].lower() == email.lower():
            return jsonify({"error": "Email sudah terdaftar"}), 409

    new_user = {
        "id": get_next_id("users"),
        "nama": nama,
        "email": email,
        "password": generate_password_hash(password),
        "role": "mahasiswa"
    }
    users.append(new_user)

    return jsonify({
        "message": "Registrasi berhasil",
        "user": user_response(new_user)
    }), 201


@app.route("/api/login", methods=["POST"])
def login():
    """Login with email and password."""
    data = request.get_json()

    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    email = data.get("email", "").strip()
    password = data.get("password", "").strip()

    if not email or not password:
        return jsonify({"error": "Email dan password wajib diisi"}), 400

    for user in users:
        if user["email"].lower() == email.lower():
            if check_password_hash(user["password"], password):
                return jsonify({
                    "message": "Login berhasil",
                    "user": user_response(user)
                }), 200
            else:
                return jsonify({"error": "Password salah"}), 401

    return jsonify({"error": "Email tidak ditemukan"}), 404


# ============================================================
# USER ENDPOINTS
# ============================================================

@app.route("/api/users", methods=["GET"])
def get_users():
    """Get all users (admin only in frontend)."""
    return jsonify([user_response(u) for u in users]), 200


@app.route("/api/users", methods=["POST"])
def create_user():
    """Create a new user."""
    data = request.get_json()

    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    nama = data.get("nama", "").strip()
    email = data.get("email", "").strip()
    password = data.get("password", "").strip()
    role = data.get("role", "mahasiswa").strip()

    if not nama:
        return jsonify({"error": "Nama tidak boleh kosong"}), 400
    if not email:
        return jsonify({"error": "Email tidak boleh kosong"}), 400
    if not validate_email(email):
        return jsonify({"error": "Format email tidak valid"}), 400
    if not password:
        return jsonify({"error": "Password tidak boleh kosong"}), 400
    if role not in ["admin", "mahasiswa"]:
        return jsonify({"error": "Role harus 'admin' atau 'mahasiswa'"}), 400

    # Check duplicate email
    for user in users:
        if user["email"].lower() == email.lower():
            return jsonify({"error": "Email sudah terdaftar"}), 409

    new_user = {
        "id": get_next_id("users"),
        "nama": nama,
        "email": email,
        "password": generate_password_hash(password),
        "role": role
    }
    users.append(new_user)

    return jsonify({
        "message": "Pengguna berhasil ditambahkan",
        "user": user_response(new_user)
    }), 201


@app.route("/api/users/<int:user_id>", methods=["PUT"])
def update_user(user_id):
    """Update a user by ID."""
    user = find_by_id(users, user_id)
    if not user:
        return jsonify({"error": "Pengguna tidak ditemukan"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    if "nama" in data and data["nama"].strip():
        user["nama"] = data["nama"].strip()
    if "email" in data and data["email"].strip():
        new_email = data["email"].strip()
        if not validate_email(new_email):
            return jsonify({"error": "Format email tidak valid"}), 400
        # Check duplicate email (excluding current user)
        for u in users:
            if u["id"] != user_id and u["email"].lower() == new_email.lower():
                return jsonify({"error": "Email sudah digunakan pengguna lain"}), 409
        user["email"] = new_email
    if "password" in data and data["password"].strip():
        user["password"] = generate_password_hash(data["password"].strip())
    if "role" in data and data["role"].strip():
        if data["role"] not in ["admin", "mahasiswa"]:
            return jsonify({"error": "Role harus 'admin' atau 'mahasiswa'"}), 400
        user["role"] = data["role"]

    return jsonify({
        "message": "Pengguna berhasil diperbarui",
        "user": user_response(user)
    }), 200


@app.route("/api/users/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    """Delete a user by ID."""
    user = find_by_id(users, user_id)
    if not user:
        return jsonify({"error": "Pengguna tidak ditemukan"}), 404

    users.remove(user)
    return jsonify({"message": "Pengguna berhasil dihapus"}), 200


# ============================================================
# ITEM ENDPOINTS
# ============================================================

@app.route("/api/items", methods=["GET"])
def get_items():
    """Get all items."""
    return jsonify(items), 200


@app.route("/api/items", methods=["POST"])
def create_item():
    """Create a new item."""
    data = request.get_json()

    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    nama_barang = data.get("nama_barang", "").strip()
    kategori = data.get("kategori", "").strip()
    stok = data.get("stok", 0)

    if not nama_barang:
        return jsonify({"error": "Nama barang tidak boleh kosong"}), 400
    if not kategori:
        return jsonify({"error": "Kategori tidak boleh kosong"}), 400

    try:
        stok = int(stok)
    except (ValueError, TypeError):
        return jsonify({"error": "Stok harus berupa angka"}), 400

    if stok < 0:
        return jsonify({"error": "Stok tidak boleh negatif"}), 400

    new_item = {
        "id": get_next_id("items"),
        "nama_barang": nama_barang,
        "kategori": kategori,
        "stok": stok,
        "status": "Tersedia" if stok > 0 else "Tidak Tersedia"
    }
    items.append(new_item)

    return jsonify({
        "message": "Barang berhasil ditambahkan",
        "item": new_item
    }), 201


@app.route("/api/items/<int:item_id>", methods=["PUT"])
def update_item(item_id):
    """Update an item by ID."""
    item = find_by_id(items, item_id)
    if not item:
        return jsonify({"error": "Barang tidak ditemukan"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    if "nama_barang" in data and data["nama_barang"].strip():
        item["nama_barang"] = data["nama_barang"].strip()
    if "kategori" in data and data["kategori"].strip():
        item["kategori"] = data["kategori"].strip()
    if "stok" in data:
        try:
            stok = int(data["stok"])
        except (ValueError, TypeError):
            return jsonify({"error": "Stok harus berupa angka"}), 400
        if stok < 0:
            return jsonify({"error": "Stok tidak boleh negatif"}), 400
        item["stok"] = stok

    update_item_status(item)

    return jsonify({
        "message": "Barang berhasil diperbarui",
        "item": item
    }), 200


@app.route("/api/items/<int:item_id>", methods=["DELETE"])
def delete_item(item_id):
    """Delete an item by ID."""
    item = find_by_id(items, item_id)
    if not item:
        return jsonify({"error": "Barang tidak ditemukan"}), 404

    # Check if item has active loans
    for loan in loans:
        if loan["barang_id"] == item_id and loan["status"] in ["Menunggu", "Disetujui", "Dipinjam"]:
            return jsonify({"error": "Barang tidak dapat dihapus karena masih ada peminjaman aktif"}), 400

    items.remove(item)
    return jsonify({"message": "Barang berhasil dihapus"}), 200


# ============================================================
# LOAN ENDPOINTS
# ============================================================

@app.route("/api/loans", methods=["GET"])
def get_loans():
    """Get all loans with user and item details."""
    result = []
    for loan in loans:
        user = find_by_id(users, loan["pengguna_id"])
        item = find_by_id(items, loan["barang_id"])
        result.append({
            **loan,
            "nama_pengguna": user["nama"] if user else "Unknown",
            "nama_barang": item["nama_barang"] if item else "Unknown"
        })
    return jsonify(result), 200


@app.route("/api/loans", methods=["POST"])
def create_loan():
    """Create a new loan request."""
    data = request.get_json()

    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    pengguna_id = data.get("pengguna_id")
    barang_id = data.get("barang_id")
    tanggal_pinjam = data.get("tanggal_pinjam", str(date.today()))

    if not pengguna_id:
        return jsonify({"error": "ID pengguna wajib diisi"}), 400
    if not barang_id:
        return jsonify({"error": "ID barang wajib diisi"}), 400

    try:
        pengguna_id = int(pengguna_id)
        barang_id = int(barang_id)
    except (ValueError, TypeError):
        return jsonify({"error": "ID harus berupa angka"}), 400

    # Validate user exists
    user = find_by_id(users, pengguna_id)
    if not user:
        return jsonify({"error": "Pengguna tidak ditemukan"}), 404

    # Validate item exists
    item = find_by_id(items, barang_id)
    if not item:
        return jsonify({"error": "Barang tidak ditemukan"}), 404

    # Check stock
    if item["stok"] <= 0:
        return jsonify({"error": "Stok barang habis, tidak dapat mengajukan peminjaman"}), 400

    new_loan = {
        "id": get_next_id("loans"),
        "pengguna_id": pengguna_id,
        "barang_id": barang_id,
        "tanggal_pinjam": tanggal_pinjam,
        "tanggal_kembali": None,
        "status": "Menunggu"
    }
    loans.append(new_loan)

    return jsonify({
        "message": "Peminjaman berhasil diajukan",
        "loan": new_loan
    }), 201


@app.route("/api/loans/<int:loan_id>", methods=["PUT"])
def update_loan(loan_id):
    """Update loan status (admin approval/rejection)."""
    loan = find_by_id(loans, loan_id)
    if not loan:
        return jsonify({"error": "Peminjaman tidak ditemukan"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "Data tidak boleh kosong"}), 400

    new_status = data.get("status", "").strip()
    valid_statuses = ["Menunggu", "Disetujui", "Ditolak", "Dipinjam", "Dikembalikan"]

    if new_status not in valid_statuses:
        return jsonify({
            "error": f"Status tidak valid. Gunakan: {', '.join(valid_statuses)}"
        }), 400

    item = find_by_id(items, loan["barang_id"])

    # Handle status transitions
    old_status = loan["status"]

    # When approving: change to Disetujui
    if new_status == "Disetujui" and old_status == "Menunggu":
        if item and item["stok"] <= 0:
            return jsonify({"error": "Stok barang habis"}), 400

    # When marking as Dipinjam: decrease stock
    if new_status == "Dipinjam" and old_status in ["Menunggu", "Disetujui"]:
        if item:
            if item["stok"] <= 0:
                return jsonify({"error": "Stok barang habis"}), 400
            item["stok"] -= 1
            update_item_status(item)

    # Prevent returning already returned items
    if new_status == "Dikembalikan" and old_status == "Dikembalikan":
        return jsonify({"error": "Barang sudah dikembalikan sebelumnya"}), 400

    # When returning: increase stock
    if new_status == "Dikembalikan" and old_status == "Dipinjam":
        if item:
            item["stok"] += 1
            update_item_status(item)
        loan["tanggal_kembali"] = str(date.today())

    loan["status"] = new_status

    return jsonify({
        "message": f"Status peminjaman berhasil diubah menjadi '{new_status}'",
        "loan": loan
    }), 200


@app.route("/api/loans/<int:loan_id>/return", methods=["PUT"])
def return_loan(loan_id):
    """Return a borrowed item."""
    loan = find_by_id(loans, loan_id)
    if not loan:
        return jsonify({"error": "Peminjaman tidak ditemukan"}), 404

    if loan["status"] == "Dikembalikan":
        return jsonify({"error": "Barang sudah dikembalikan sebelumnya"}), 400

    if loan["status"] != "Dipinjam":
        return jsonify({"error": "Hanya barang dengan status 'Dipinjam' yang dapat dikembalikan"}), 400

    item = find_by_id(items, loan["barang_id"])
    if item:
        item["stok"] += 1
        update_item_status(item)

    loan["status"] = "Dikembalikan"
    loan["tanggal_kembali"] = str(date.today())

    return jsonify({
        "message": "Barang berhasil dikembalikan",
        "loan": loan
    }), 200


@app.route("/api/loans/user/<int:user_id>", methods=["GET"])
def get_user_loans(user_id):
    """Get all loans for a specific user."""
    user = find_by_id(users, user_id)
    if not user:
        return jsonify({"error": "Pengguna tidak ditemukan"}), 404

    user_loans = []
    for loan in loans:
        if loan["pengguna_id"] == user_id:
            item = find_by_id(items, loan["barang_id"])
            user_loans.append({
                **loan,
                "nama_pengguna": user["nama"],
                "nama_barang": item["nama_barang"] if item else "Unknown"
            })

    return jsonify(user_loans), 200


# ============================================================
# RUN SERVER
# ============================================================

if __name__ == "__main__":
    print("=" * 50)
    print("  Sistem Peminjaman Barang Kampus - Backend")
    print("  Server berjalan di http://127.0.0.1:5000")
    print("=" * 50)
    print("\nAkun Demo:")
    print("  Admin : admin@kampus.ac.id / admin123")
    print("  Mhs   : budi@mahasiswa.ac.id / budi123")
    print("=" * 50)
    app.run(debug=True, port=5000)
