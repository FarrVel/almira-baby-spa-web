export const MAX_FOTO_BYTES = 2 * 1024 * 1024;
export const MAX_HARGA_ROWS = 10;
export const KATEGORI_LABEL = {
    pijat: "Pijat",
    spa: "Spa",
    terapi: "Terapi",
    lainnya: "Lainnya",
};

export const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export async function api(url, { method = "GET", json, formData } = {}) {
    const init = { method, credentials: "same-origin", headers: {} };
    if (json !== undefined) {
        init.headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(json);
    }
    if (formData) init.body = formData;

    let res;
    try {
        res = await fetch(url, init);
    } catch {
        return {
            ok: false,
            status: 0,
            body: {
                message: "Tidak dapat terhubung ke server. Silakan coba lagi.",
            },
        };
    }

    let body = null;
    try {
        body = await res.json();
    } catch {
        /* balasan bukan JSON */
    }

    if (res.status === 401 && !url.startsWith("/api/auth")) {
        location.replace("/admin");
        return new Promise(() => {});
    }
    if (!body) {
        body = {
            message:
                res.status === 413
                    ? "Ukuran file terlalu besar."
                    : "Terjadi kesalahan pada server.",
        };
    }
    return { ok: res.ok, status: res.status, body };
}

export function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (value === false || value == null) continue;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...[].concat(children));
    return node;
}

export const showAlert = (box, message) => {
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
};

export const setError = (fieldId, on, message) => {
    const f = document.getElementById(fieldId);
    if (!f) return;
    f.classList.toggle("has-error", on);
    const msg = $(".field-error", f);
    if (!msg) return;
    if (msg.dataset.default === undefined)
        msg.dataset.default = msg.textContent;
    msg.textContent = on && message ? message : msg.dataset.default;
    msg.hidden = !on;
};

export function initLogout() {
    const logout = $("#btn-logout");
    if (!logout) return;
    logout.addEventListener("click", async (e) => {
        e.preventDefault();
        await api("/api/auth", { method: "DELETE" });
        location.replace("/admin/login");
    });
}

export function initDeleteDialog() {
    const dlg = $("#dlg-delete");
    let onConfirm = null;

    if (dlg) {
        $("#dlg-cancel").addEventListener("click", () => dlg.close());
        $("#dlg-confirm").addEventListener("click", () => {
            dlg.close();
            onConfirm && onConfirm();
        });
        dlg.addEventListener("click", (e) => {
            if (e.target === dlg) dlg.close();
        });
    }

    return (nama, cb) => {
        $("#dlg-name").textContent = nama;
        onConfirm = cb;
        dlg.showModal();
    };
}
