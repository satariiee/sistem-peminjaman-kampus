/**
 * items.js - Items Management Module
 * Handles CRUD operations and display for items (barang).
 */

let allItems = [];

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAuth()) return;
    setupSidebar();
    loadItems();
    setupItemEvents();
});

// ============================================================
// LOAD & RENDER
// ============================================================

async function loadItems() {
    try {
        allItems = await apiGetItems();
        renderItems(allItems);
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

function renderItems(items) {
    const tbody = document.getElementById("itemsTableBody");
    if (!tbody) return;

    if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding:30px;">Tidak ada data barang</td></tr>`;
        return;
    }

    const user = getSession();

    tbody.innerHTML = items.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${escapeHtml(item.nama_barang)}</td>
            <td>${escapeHtml(item.kategori)}</td>
            <td>${item.stok}</td>
            <td><span class="badge ${item.stok > 0 ? 'badge-success' : 'badge-danger'}">${item.status}</span></td>
            <td>
                <div class="action-buttons">
                    ${user.role === "admin" ? `
                        <button class="btn btn-sm btn-warning" onclick="editItem(${item.id})">✏️ Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="confirmDeleteItem(${item.id})">🗑️ Hapus</button>
                    ` : `
                        ${item.stok > 0 ? `<button class="btn btn-sm btn-primary" onclick="borrowItem(${item.id}, '${escapeHtml(item.nama_barang)}')">📋 Pinjam</button>` : `<span class="text-muted">Stok Habis</span>`}
                    `}
                </div>
            </td>
        </tr>
    `).join("");
}

// ============================================================
// SEARCH
// ============================================================

function setupItemEvents() {
    const searchInput = document.getElementById("searchItems");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = allItems.filter(item =>
                item.nama_barang.toLowerCase().includes(query) ||
                item.kategori.toLowerCase().includes(query)
            );
            renderItems(filtered);
        });
    }

    // Add item form
    const addForm = document.getElementById("addItemForm");
    if (addForm) {
        addForm.addEventListener("submit", handleAddItem);
    }

    // Edit item form
    const editForm = document.getElementById("editItemForm");
    if (editForm) {
        editForm.addEventListener("submit", handleEditItem);
    }
}

// ============================================================
// ADD ITEM (Admin)
// ============================================================

function showAddItemModal() {
    document.getElementById("addItemModal").classList.add("active");
    document.getElementById("addItemForm").reset();
}

function closeAddItemModal() {
    document.getElementById("addItemModal").classList.remove("active");
}

async function handleAddItem(e) {
    e.preventDefault();

    const data = {
        nama_barang: document.getElementById("addNamaBarang").value.trim(),
        kategori: document.getElementById("addKategori").value.trim(),
        stok: parseInt(document.getElementById("addStok").value)
    };

    if (!data.nama_barang || !data.kategori) {
        showAlert("Semua field wajib diisi", "danger");
        return;
    }

    try {
        await apiCreateItem(data);
        showAlert("Barang berhasil ditambahkan");
        closeAddItemModal();
        loadItems();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// EDIT ITEM (Admin)
// ============================================================

function editItem(id) {
    const item = allItems.find(i => i.id === id);
    if (!item) return;

    document.getElementById("editItemId").value = item.id;
    document.getElementById("editNamaBarang").value = item.nama_barang;
    document.getElementById("editKategori").value = item.kategori;
    document.getElementById("editStok").value = item.stok;
    document.getElementById("editItemModal").classList.add("active");
}

function closeEditItemModal() {
    document.getElementById("editItemModal").classList.remove("active");
}

async function handleEditItem(e) {
    e.preventDefault();

    const id = document.getElementById("editItemId").value;
    const data = {
        nama_barang: document.getElementById("editNamaBarang").value.trim(),
        kategori: document.getElementById("editKategori").value.trim(),
        stok: parseInt(document.getElementById("editStok").value)
    };

    try {
        await apiUpdateItem(id, data);
        showAlert("Barang berhasil diperbarui");
        closeEditItemModal();
        loadItems();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// DELETE ITEM (Admin)
// ============================================================

function confirmDeleteItem(id) {
    const item = allItems.find(i => i.id === id);
    if (!item) return;

    document.getElementById("deleteItemName").textContent = item.nama_barang;
    document.getElementById("confirmDeleteBtn").onclick = () => deleteItem(id);
    document.getElementById("deleteModal").classList.add("active");
}

function closeDeleteModal() {
    document.getElementById("deleteModal").classList.remove("active");
}

async function deleteItem(id) {
    try {
        await apiDeleteItem(id);
        showAlert("Barang berhasil dihapus");
        closeDeleteModal();
        loadItems();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// BORROW ITEM (Mahasiswa)
// ============================================================

function borrowItem(itemId, itemName) {
    document.getElementById("borrowItemName").textContent = itemName;
    document.getElementById("confirmBorrowBtn").onclick = () => submitBorrow(itemId);
    document.getElementById("borrowModal").classList.add("active");
}

function closeBorrowModal() {
    document.getElementById("borrowModal").classList.remove("active");
}

async function submitBorrow(itemId) {
    const user = getSession();
    try {
        await apiCreateLoan({
            pengguna_id: user.id,
            barang_id: itemId,
            tanggal_pinjam: new Date().toISOString().split("T")[0]
        });
        showAlert("Peminjaman berhasil diajukan! Menunggu persetujuan admin.");
        closeBorrowModal();
        loadItems();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// HELPER
// ============================================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
