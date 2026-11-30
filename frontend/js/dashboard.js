/**
 * dashboard.js - Dashboard Module
 * Loads and displays dashboard statistics and recent data.
 */

document.addEventListener("DOMContentLoaded", () => {
    if (!requireAuth()) return;
    setupSidebar();
    loadDashboard();
});

async function loadDashboard() {
    try {
        const [itemsData, loansData] = await Promise.all([
            apiGetItems(),
            isAdmin() ? apiGetLoans() : apiGetUserLoans(getSession().id)
        ]);

        renderStats(itemsData, loansData);
        renderRecentItems(itemsData);
        renderRecentLoans(loansData);
    } catch (error) {
        showAlert(error.message, "danger");
    }
}

function renderStats(items, loans) {
    const totalItems = items.length;
    const availableItems = items.filter(i => i.stok > 0).length;
    const totalLoans = loans.length;
    const activeLoans = loans.filter(l =>
        l.status === "Menunggu" || l.status === "Disetujui" || l.status === "Dipinjam"
    ).length;

    document.getElementById("totalItems").textContent = totalItems;
    document.getElementById("availableItems").textContent = availableItems;
    document.getElementById("totalLoans").textContent = totalLoans;
    document.getElementById("activeLoans").textContent = activeLoans;
}

function renderRecentItems(items) {
    const tbody = document.getElementById("recentItemsBody");
    if (!tbody) return;

    const recent = items.slice(-5).reverse();

    if (recent.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Belum ada data barang</td></tr>`;
        return;
    }

    tbody.innerHTML = recent.map(item => `
        <tr>
            <td>${escapeHtml(item.nama_barang)}</td>
            <td>${escapeHtml(item.kategori)}</td>
            <td>${item.stok}</td>
            <td><span class="badge ${item.stok > 0 ? 'badge-success' : 'badge-danger'}">${item.status}</span></td>
        </tr>
    `).join("");
}

function renderRecentLoans(loans) {
    const tbody = document.getElementById("recentLoansBody");
    if (!tbody) return;

    const recent = loans.slice(-5).reverse();

    if (recent.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Belum ada data peminjaman</td></tr>`;
        return;
    }

    tbody.innerHTML = recent.map(loan => `
        <tr>
            <td>${escapeHtml(loan.nama_barang || '-')}</td>
            <td>${loan.tanggal_pinjam}</td>
            <td>${loan.tanggal_kembali || '-'}</td>
            <td><span class="badge ${getLoanBadgeClass(loan.status)}">${loan.status}</span></td>
        </tr>
    `).join("");
}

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
