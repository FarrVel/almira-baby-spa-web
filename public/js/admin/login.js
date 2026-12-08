import { api, $, showAlert, setError } from "./common.js";

const loginForm = $("#login-form");
const alertBox = $("#login-alert");

// Sudah login? Langsung ke dashboard.
api("/api/auth").then((r) => {
    if (r.ok) location.replace("/admin/dashboard");
});

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const u = $("#username").value.trim();
    const p = $("#password").value;

    setError("f-username", !u);
    setError("f-password", !p);
    if (!u || !p) return;

    alertBox.hidden = true;
    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    const r = await api("/api/auth", {
        method: "POST",
        json: { username: u, password: p },
    });
    submitButton.disabled = false;

    if (!r.ok) {
        const errs = r.body.errors || {};
        if (errs.username) setError("f-username", true, errs.username);
        if (errs.password) setError("f-password", true, errs.password);
        showAlert(
            alertBox,
            r.body.message || "Login gagal. Periksa username dan password.",
        );
        return;
    }
    location.replace("/admin/dashboard");
});
