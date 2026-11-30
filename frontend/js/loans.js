/**
 * loans.js - Loans Management Module
 * Handles loan operations for both students and admins.
 */

let allLoans = [];
let allUsers = [];

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAuth()) return;
    setupSidebar();
    loadLoans();
    setupLoanEvents();
});

// ============================================================
// LOAD & RENDER
// ============================================================

async function loadLoans() {
    try {
        const user = getSession();

        if (user.role === "admin") {
            allLoans = await apiGetLoans();
            allUsers = await apiGetUsers();
            renderAdminLoans(allLoans);
            renderUsersTable(allUsers);
        } else {
            allLoans = await apiGetUserLoans(user.id);
            renderStudentLoans(allLoans);
        }
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// STUDENT LOANS VIEW
// ============================================================

function renderStudentLoans(loans) {
    const tbody = document.getElementById("loansTableBody");
    if (!tbody) return;

    if (loans.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="padding:30px;">Belum ada peminjaman</td></tr>`;
        return;
    }

    tbody.innerHTML = loans.map(loan => `
        <tr>
            <td>${loan.id}</td>
            <td>${escapeHtml(loan.nama_barang || '-')}</td>
            <td>${loan.tanggal_pinjam}</td>
            <td>${loan.tanggal_kembali || '-'}</td>
            <td><span class="badge ${getLoanBadgeClass(loan.status)}">${loan.status}</span></td>
            <td>
                ${loan.status === "Dipinjam" ?
                    `<button class="btn btn-sm btn-success" onclick="confirmReturn(${loan.id})">↩️ Kembalikan</button>` :
                    `<span class="text-muted">-</span>`
                }
            </td>
        </tr>
    `).join("");
}

// ============================================================
// ADMIN LOANS VIEW
// ============================================================

function renderAdminLoans(loans) {
    const tbody = document.getElementById("loansTableBody");
    if (!tbody) return;

    if (loans.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted" style="padding:30px;">Belum ada peminjaman</td></tr>`;
        return;
    }

    tbody.innerHTML = loans.map(loan => `
        <tr>
            <td>${loan.id}</td>
            <td>${escapeHtml(loan.nama_pengguna || '-')}</td>
            <td>${escapeHtml(loan.nama_barang || '-')}</td>
            <td>${loan.tanggal_pinjam}</td>
            <td>${loan.tanggal_kembali || '-'}</td>
            <td><span class="badge ${getLoanBadgeClass(loan.status)}">${loan.status}</span></td>
            <td>
                <div class="action-buttons">
                    ${getAdminLoanActions(loan)}
                </div>
            </td>
        </tr>
    `).join("");
}

function getAdminLoanActions(loan) {
    switch (loan.status) {
        case "Menunggu":
            return `
                <button class="btn btn-sm btn-success" onclick="updateLoanStatus(${loan.id}, 'Disetujui')">✅ Setujui</button>
                <button class="btn btn-sm btn-danger" onclick="updateLoanStatus(${loan.id}, 'Ditolak')">❌ Tolak</button>
            `;
        case "Disetujui":
            return `
                <button class="btn btn-sm btn-primary" onclick="updateLoanStatus(${loan.id}, 'Dipinjam')">📦 Serahkan</button>
            `;
        case "Dipinjam":
            return `
                <button class="btn btn-sm btn-success" onclick="confirmReturn(${loan.id})">↩️ Kembalikan</button>
            `;
        case "Ditolak":
        case "Dikembalikan":
            return `<span class="text-muted">Selesai</span>`;
        default:
            return `-`;
    }
}

// ============================================================
// LOAN STATUS UPDATE
// ============================================================

async function updateLoanStatus(id, status) {
    try {
        await apiUpdateLoan(id, { status });
        showAlert(`Status peminjaman berhasil diubah menjadi "${status}"`);
        loadLoans();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// RETURN LOAN
// ============================================================

function confirmReturn(id) {
    document.getElementById("confirmReturnBtn").onclick = () => returnLoan(id);
    document.getElementById("returnModal").classList.add("active");
}

function closeReturnModal() {
    document.getElementById("returnModal").classList.remove("active");
}

async function returnLoan(id) {
    try {
        await apiReturnLoan(id);
        showAlert("Barang berhasil dikembalikan");
        closeReturnModal();
        loadLoans();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// USER MANAGEMENT (Admin only)
// ============================================================

function renderUsersTable(users) {
    const tbody = document.getElementById("usersTableBody");
    if (!tbody) return;

    if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted" style="padding:30px;">Tidak ada pengguna</td></tr>`;
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${escapeHtml(user.nama)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td><span class="badge ${user.role === 'admin' ? 'badge-info' : 'badge-success'}">${user.role === 'admin' ? 'Admin' : 'Mahasiswa'}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-warning" onclick="editUser(${user.id})">✏️ Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="confirmDeleteUser(${user.id})">🗑️ Hapus</button>
                </div>
            </td>
        </tr>
    `).join("");
}

// Add User
function showAddUserModal() {
    document.getElementById("addUserModal").classList.add("active");
    document.getElementById("addUserForm").reset();
}

function closeAddUserModal() {
    document.getElementById("addUserModal").classList.remove("active");
}

async function handleAddUser(e) {
    e.preventDefault();

    const data = {
        nama: document.getElementById("addUserNama").value.trim(),
        email: document.getElementById("addUserEmail").value.trim(),
        password: document.getElementById("addUserPassword").value.trim(),
        role: document.getElementById("addUserRole").value
    };

    if (!data.nama || !data.email || !data.password) {
        showAlert("Semua field wajib diisi", "danger");
        return;
    }

    try {
        await apiCreateUser(data);
        showAlert("Pengguna berhasil ditambahkan");
        closeAddUserModal();
        loadLoans();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// Edit User
function editUser(id) {
    const user = allUsers.find(u => u.id === id);
    if (!user) return;

    document.getElementById("editUserId").value = user.id;
    document.getElementById("editUserNama").value = user.nama;
    document.getElementById("editUserEmail").value = user.email;
    document.getElementById("editUserRole").value = user.role;
    document.getElementById("editUserPassword").value = "";
    document.getElementById("editUserModal").classList.add("active");
}

function closeEditUserModal() {
    document.getElementById("editUserModal").classList.remove("active");
}

async function handleEditUser(e) {
    e.preventDefault();

    const id = document.getElementById("editUserId").value;
    const data = {
        nama: document.getElementById("editUserNama").value.trim(),
        email: document.getElementById("editUserEmail").value.trim(),
        role: document.getElementById("editUserRole").value
    };

    const password = document.getElementById("editUserPassword").value.trim();
    if (password) {
        data.password = password;
    }

    try {
        await apiUpdateUser(id, data);
        showAlert("Pengguna berhasil diperbarui");
        closeEditUserModal();
        loadLoans();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// Delete User
function confirmDeleteUser(id) {
    const user = allUsers.find(u => u.id === id);
    if (!user) return;

    document.getElementById("deleteUserName").textContent = user.nama;
    document.getElementById("confirmDeleteUserBtn").onclick = () => deleteUser(id);
    document.getElementById("deleteUserModal").classList.add("active");
}

function closeDeleteUserModal() {
    document.getElementById("deleteUserModal").classList.remove("active");
}

async function deleteUser(id) {
    try {
        await apiDeleteUser(id);
        showAlert("Pengguna berhasil dihapus");
        closeDeleteUserModal();
        loadLoans();
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

// ============================================================
// SEARCH & EVENTS
// ============================================================

function setupLoanEvents() {
    const searchInput = document.getElementById("searchLoans");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = allLoans.filter(loan =>
                (loan.nama_barang && loan.nama_barang.toLowerCase().includes(query)) ||
                (loan.nama_pengguna && loan.nama_pengguna.toLowerCase().includes(query)) ||
                loan.status.toLowerCase().includes(query)
            );
            if (isAdmin()) {
                renderAdminLoans(filtered);
            } else {
                renderStudentLoans(filtered);
            }
        });
    }

    const searchUsers = document.getElementById("searchUsers");
    if (searchUsers) {
        searchUsers.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = allUsers.filter(user =>
                user.nama.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                user.role.toLowerCase().includes(query)
            );
            renderUsersTable(filtered);
        });
    }

    // Form submissions
    const addUserForm = document.getElementById("addUserForm");
    if (addUserForm) addUserForm.addEventListener("submit", handleAddUser);

    const editUserForm = document.getElementById("editUserForm");
    if (editUserForm) editUserForm.addEventListener("submit", handleEditUser);
}

// ============================================================
// HELPERS
// ============================================================

function getLoanBadgeClass(status) {
    switch (status) {
        case "Menunggu": return "badge-warning";
        case "Disetujui": return "badge-info";
        case "Dipinjam": return "badge-info";
        case "Ditolak": return "badge-danger";
        case "Dikembalikan": return "badge-success";
        default: return "badge-secondary";
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
