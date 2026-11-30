/**
 * auth.js - Authentication Module
 * Handles login, register, session management, and navigation guards.
 */

// ============================================================
// SESSION MANAGEMENT
// ============================================================

function saveSession(user) {
    sessionStorage.setItem("user", JSON.stringify(user));
}

function getSession() {
    const data = sessionStorage.getItem("user");
    return data ? JSON.parse(data) : null;
}

function clearSession() {
    sessionStorage.removeItem("user");
}

function isLoggedIn() {
    return getSession() !== null;
}

function isAdmin() {
    const user = getSession();
    return user && user.role === "admin";
}

function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = "index.html";
        return false;
    }
    return true;
}

function logout() {
    clearSession();
    window.location.href = "index.html";
}

// ============================================================
// LOGIN HANDLER
// ============================================================

function initLoginPage() {
    const form = document.getElementById("loginForm");
    const errorMsg = document.getElementById("loginError");

    if (!form) return;

    // Redirect if already logged in
    if (isLoggedIn()) {
        window.location.href = "dashboard.html";
        return;
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        errorMsg.textContent = "";
        errorMsg.style.display = "none";

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!email || !password) {
            showError(errorMsg, "Email dan password wajib diisi");
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = "Memproses...";

        try {
            const result = await apiLogin(email, password);
            saveSession(result.user);
            window.location.href = "dashboard.html";
        } catch (error) {
            showError(errorMsg, error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Login";
        }
    });
}

// ============================================================
// REGISTER HANDLER
// ============================================================

function initRegisterPage() {
    const form = document.getElementById("registerForm");
    const errorMsg = document.getElementById("registerError");
    const successMsg = document.getElementById("registerSuccess");

    if (!form) return;

    // Redirect if already logged in
    if (isLoggedIn()) {
        window.location.href = "dashboard.html";
        return;
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        errorMsg.textContent = "";
        errorMsg.style.display = "none";
        successMsg.textContent = "";
        successMsg.style.display = "none";

        const nama = document.getElementById("nama").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!nama || !email || !password) {
            showError(errorMsg, "Semua field wajib diisi");
            return;
        }

        if (!email.includes("@") || !email.includes(".")) {
            showError(errorMsg, "Format email tidak valid");
            return;
        }

        if (password.length < 5) {
            showError(errorMsg, "Password minimal 5 karakter");
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = "Memproses...";

        try {
            const result = await apiRegister(nama, email, password);
            successMsg.textContent = "Registrasi berhasil! Silakan login.";
            successMsg.style.display = "flex";
            form.reset();
        } catch (error) {
            showError(errorMsg, error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Register";
        }
    });
}

// ============================================================
// HELPERS
// ============================================================

function showError(element, message) {
    element.textContent = message;
    element.style.display = "flex";
}

function showAlert(message, type = "success") {
    const alertContainer = document.getElementById("alertContainer");
    if (!alertContainer) return;

    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `<span>${type === "success" ? "✅" : type === "danger" ? "❌" : "⚠️"}</span> ${message}`;
    alertContainer.appendChild(alert);

    setTimeout(() => {
        alert.remove();
    }, 4000);
}

// ============================================================
// SIDEBAR & LAYOUT SETUP
// ============================================================

function setupSidebar() {
    const user = getSession();
    if (!user) return;

    // Set user info in sidebar
    const userName = document.getElementById("sidebarUserName");
    const userRole = document.getElementById("sidebarUserRole");
    const userAvatar = document.getElementById("sidebarUserAvatar");
    const headerTitle = document.getElementById("headerUserName");

    if (userName) userName.textContent = user.nama;
    if (userRole) userRole.textContent = user.role === "admin" ? "Administrator" : "Mahasiswa";
    if (userAvatar) userAvatar.textContent = user.nama.charAt(0).toUpperCase();
    if (headerTitle) headerTitle.textContent = `Halo, ${user.nama.split(" ")[0]}!`;

    // Show/hide admin-only elements
    const adminElements = document.querySelectorAll(".admin-only");
    const mahasiswaElements = document.querySelectorAll(".mahasiswa-only");

    if (user.role === "admin") {
        adminElements.forEach(el => el.style.display = "");
        mahasiswaElements.forEach(el => el.style.display = "none");
    } else {
        adminElements.forEach(el => el.style.display = "none");
        mahasiswaElements.forEach(el => el.style.display = "");
    }

    // Set active nav link
    const currentPage = window.location.pathname.split("/").pop();
    document.querySelectorAll(".nav-link").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
        }
    });

    // Hamburger menu toggle
    const hamburger = document.getElementById("hamburgerBtn");
    const sidebar = document.querySelector(".sidebar");
    const overlay = document.querySelector(".sidebar-overlay");

    if (hamburger) {
        hamburger.addEventListener("click", () => {
            sidebar.classList.toggle("open");
            overlay.classList.toggle("active");
        });
    }

    if (overlay) {
        overlay.addEventListener("click", () => {
            sidebar.classList.remove("open");
            overlay.classList.remove("active");
        });
    }

    // Logout button
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            logout();
        });
    }
}

// ============================================================
// PROFILE PAGE
// ============================================================

function initProfilePage() {
    if (!requireAuth()) return;

    const user = getSession();

    document.getElementById("profileAvatar").textContent = user.nama.charAt(0).toUpperCase();
    document.getElementById("profileName").textContent = user.nama;
    document.getElementById("profileRole").textContent = user.role === "admin" ? "Administrator" : "Mahasiswa";
    document.getElementById("profileId").textContent = user.id;
    document.getElementById("profileNama").textContent = user.nama;
    document.getElementById("profileEmail").textContent = user.email;
    document.getElementById("profileRoleDetail").textContent = user.role === "admin" ? "Administrator" : "Mahasiswa";
}
