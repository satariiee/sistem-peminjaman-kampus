/**
 * api.js - API Communication Module
 * Handles all HTTP requests to the backend server.
 */

const BASE_URL = "http://127.0.0.1:5000/api";

/**
 * Generic API request function
 */
async function apiRequest(endpoint, method = "GET", data = null) {
    const options = {
        method: method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data && method !== "GET") {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        const result = await response.json();

        if (!response.ok) {
            throw { status: response.status, message: result.error || "Terjadi kesalahan" };
        }

        return result;
    } catch (error) {
        if (error.status) {
            throw error;
        }
        throw { status: 0, message: "Tidak dapat terhubung ke server. Pastikan backend sudah berjalan." };
    }
}

// ============================================================
// AUTH API
// ============================================================

async function apiLogin(email, password) {
    return await apiRequest("/login", "POST", { email, password });
}

async function apiRegister(nama, email, password) {
    return await apiRequest("/register", "POST", { nama, email, password });
}

// ============================================================
// USERS API
// ============================================================

async function apiGetUsers() {
    return await apiRequest("/users");
}

async function apiCreateUser(data) {
    return await apiRequest("/users", "POST", data);
}

async function apiUpdateUser(id, data) {
    return await apiRequest(`/users/${id}`, "PUT", data);
}

async function apiDeleteUser(id) {
    return await apiRequest(`/users/${id}`, "DELETE");
}

// ============================================================
// ITEMS API
// ============================================================

async function apiGetItems() {
    return await apiRequest("/items");
}

async function apiCreateItem(data) {
    return await apiRequest("/items", "POST", data);
}

async function apiUpdateItem(id, data) {
    return await apiRequest(`/items/${id}`, "PUT", data);
}

async function apiDeleteItem(id) {
    return await apiRequest(`/items/${id}`, "DELETE");
}

// ============================================================
// LOANS API
// ============================================================

async function apiGetLoans() {
    return await apiRequest("/loans");
}

async function apiGetUserLoans(userId) {
    return await apiRequest(`/loans/user/${userId}`);
}

async function apiCreateLoan(data) {
    return await apiRequest("/loans", "POST", data);
}

async function apiUpdateLoan(id, data) {
    return await apiRequest(`/loans/${id}`, "PUT", data);
}

async function apiReturnLoan(id) {
    return await apiRequest(`/loans/${id}/return`, "PUT");
}
