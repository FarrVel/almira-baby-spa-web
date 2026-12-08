import {
    MAX_FOTO_BYTES,
    MAX_HARGA_ROWS,
    api,
    el,
    $,
    $$,
    showAlert,
    setError,
    initLogout,
    initDeleteDialog,
} from "./common.js";

initLogout();
const openDelete = initDeleteDialog();

const form = $("#service-form");
const idParam = new URLSearchParams(location.search).get("id");
const isEdit = idParam !== null;
const alertBox = $("#form-alert");
const desk = $("#deskripsi"),
    count = $("#count");
const file = $("#foto"),
    dz = $("#dropzone");
const saveBtn = form.querySelector('button[type="submit"]');
const hargaList = $("#harga-list"),
    hargaAdd = $("#harga-add"),
    hargaError = $("#harga-error");

let existingPhoto = null;
let selectedFile = null;
let uploaded = null;

const updateCount = () => {
    count.textContent = desk.value.length;
};
desk.addEventListener("input", updateCount);

/* ----- Daftar harga ----- */
const hargaRows = () => $$(".harga-row", hargaList);

const refreshHargaControls = () => {
    const n = hargaRows().length;
    $$(".harga-del", hargaList).forEach((b) => {
        b.disabled = n <= 1;
    });
    hargaAdd.hidden = n >= MAX_HARGA_ROWS;
};

const setRowError = (row, message) => {
    row.classList.toggle("has-error", Boolean(message));
    const p = $(".harga-row-error", row);
    p.textContent = message || "";
    p.hidden = !message;
};

const addHargaRow = (namaHarga = "", harga = "") => {
    if (hargaRows().length >= MAX_HARGA_ROWS) return;
    hargaList.append(
        el("div", { class: "harga-row" }, [
            el("input", {
                class: "input",
                type: "text",
                "data-role": "nama_harga",
                maxlength: 150,
                placeholder: "mis. 0–1 th atau Per sesi",
                "aria-label": "Nama harga",
                value: namaHarga,
            }),
            el("input", {
                class: "input",
                type: "text",
                inputmode: "numeric",
                "data-role": "harga",
                placeholder: "mis. 85000",
                "aria-label": "Nominal harga (Rp)",
                value: harga,
            }),
            el("button", {
                class: "btn btn-gray btn-sm harga-del",
                type: "button",
                "aria-label": "Hapus baris harga",
                text: "✕",
            }),
            el("p", { class: "field-error harga-row-error", hidden: true }),
        ]),
    );
    refreshHargaControls();
};

hargaAdd.addEventListener("click", () => addHargaRow());
hargaList.addEventListener("click", (e) => {
    const btn = e.target.closest(".harga-del");
    if (!btn || hargaRows().length <= 1) return;
    btn.closest(".harga-row").remove();
    refreshHargaControls();
});
hargaList.addEventListener("input", (e) => {
    const row = e.target.closest(".harga-row");
    if (row) setRowError(row, "");
    hargaError.hidden = true;
});

const collectHarga = () => {
    let valid = true;
    const tiers = hargaRows().map((row) => {
        const nama = $('[data-role="nama_harga"]', row).value.trim();
        const raw = $('[data-role="harga"]', row).value.replace(/[.\s]/g, "");
        const harga = /^\d+$/.test(raw) ? Number(raw) : NaN;
        let message = "";
        if (!nama) message = "Nama harga wajib diisi.";
        else if (!Number.isInteger(harga) || harga <= 0)
            message = "Harga harus berupa angka lebih dari 0.";
        setRowError(row, message);
        if (message) valid = false;
        return { nama_harga: nama, harga };
    });
    return { tiers, valid };
};

/* ----- Foto ----- */
const hasPhoto = () => Boolean(selectedFile || existingPhoto);

const showPreview = (src) => {
    const img = new Image();
    img.alt = "Pratinjau foto layanan";
    img.src = src;
    dz.replaceChildren(img);
};

const pickFile = (f) => {
    if (!f) return;
    const reject = (message) => {
        file.value = "";
        selectedFile = null;
        setError("f-foto", true, message);
    };
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
        return reject("Format foto harus JPG, PNG, atau WebP.");
    if (f.size > MAX_FOTO_BYTES) return reject("Ukuran foto maksimal 2 MB.");
    selectedFile = f;
    showPreview(URL.createObjectURL(f));
    setError("f-foto", false);
};

$("#pick").addEventListener("click", () => file.click());
file.addEventListener("change", () => pickFile(file.files[0]));
["dragenter", "dragover"].forEach((ev) =>
    dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add("drag");
    }),
);
["dragleave", "drop"].forEach((ev) =>
    dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove("drag");
    }),
);
dz.addEventListener("drop", (e) => {
    const f = e.dataTransfer.files[0];
    if (f) {
        const dt = new DataTransfer();
        dt.items.add(f);
        file.files = dt.files;
        pickFile(f);
    }
});

/* ----- Mode ubah ----- */
const loadForEdit = async () => {
    $("#form-title").textContent = "Ubah Layanan";
    saveBtn.disabled = true;

    const r = await api(`/api/layanan?id=${encodeURIComponent(idParam)}`);
    if (!r.ok) {
        showAlert(
            alertBox,
            r.status === 404
                ? "Layanan tidak ditemukan."
                : r.body.message || "Gagal memuat data layanan.",
        );
        return;
    }
    const s = r.body.data;

    $("#nama").value = s.nama_layanan;
    $("#kategori").value = s.kategori;
    desk.value = s.deskripsi;
    $("#alt").value = s.alt_text || "";
    $("#status").checked = s.status_aktif;
    updateCount();

    s.harga_layanan.forEach((h) => addHargaRow(h.nama_harga, String(h.harga)));
    if (hargaRows().length === 0) addHargaRow();

    if (s.foto_path) {
        existingPhoto = s.foto_path;
        showPreview(s.foto_path);
    }

    const del = $("#btn-delete");
    del.hidden = false;
    del.addEventListener("click", () =>
        openDelete(s.nama_layanan, async () => {
            const d = await api(`/api/layanan?id=${s.id}`, {
                method: "DELETE",
            });
            if (!d.ok)
                return showAlert(
                    alertBox,
                    d.body.message || "Gagal menghapus layanan.",
                );
            location.assign("/admin/dashboard");
        }),
    );

    saveBtn.disabled = false;
};

if (isEdit) loadForEdit();
else addHargaRow();

/* ----- Error dari server ----- */
const FIELD_MAP = {
    nama_layanan: "f-nama",
    kategori: "f-kategori",
    deskripsi: "f-deskripsi",
    foto_path: "f-foto",
    foto: "f-foto",
    alt_text: "f-alt",
};
const showServerErrors = (r) => {
    for (const [key, message] of Object.entries(r.body.errors || {})) {
        if (FIELD_MAP[key]) {
            setError(FIELD_MAP[key], true, message);
        } else if (key === "harga_layanan") {
            hargaError.textContent = message;
            hargaError.hidden = false;
        } else {
            const m = key.match(/^harga_layanan\.(\d+)\./);
            const row = m && hargaRows()[Number(m[1])];
            if (row) setRowError(row, message);
        }
    }
    showAlert(alertBox, r.body.message || "Gagal menyimpan layanan.");
    window.scrollTo({ top: 0, behavior: "smooth" });
};

/* ----- Simpan ----- */
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    alertBox.hidden = true;
    hargaError.hidden = true;

    const { tiers, valid: hargaValid } = collectHarga();
    const checks = {
        "f-nama": !!$("#nama").value.trim(),
        "f-deskripsi": !!desk.value.trim(),
        "f-foto": hasPhoto(),
        "f-alt": !!$("#alt").value.trim(),
    };
    let bad = hargaValid ? 0 : 1;
    Object.entries(checks).forEach(([fid, ok]) => {
        setError(fid, !ok);
        if (!ok) bad++;
    });

    if (bad) {
        showAlert(alertBox, `Periksa kembali: ${bad} kolom belum valid.`);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Menyimpan...";
    try {
        if (selectedFile && (!uploaded || uploaded.file !== selectedFile)) {
            const fd = new FormData();
            fd.append("foto", selectedFile);
            const up = await api("/api/upload", {
                method: "POST",
                formData: fd,
            });
            if (!up.ok) return showServerErrors(up);
            uploaded = { file: selectedFile, path: up.body.data.foto_path };
        }

        const payload = {
            nama_layanan: $("#nama").value.trim(),
            kategori: $("#kategori").value,
            deskripsi: desk.value.trim(),
            foto_path: selectedFile ? uploaded.path : existingPhoto,
            alt_text: $("#alt").value.trim(),
            status_aktif: $("#status").checked,
            harga_layanan: tiers,
        };
        const r = isEdit
            ? await api(`/api/layanan?id=${encodeURIComponent(idParam)}`, {
                  method: "PUT",
                  json: payload,
              })
            : await api("/api/layanan", { method: "POST", json: payload });
        if (!r.ok) return showServerErrors(r);

        location.assign("/admin/dashboard");
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Simpan";
    }
});

$$(".input, .textarea, .select", form).forEach((field) => {
    const wrapper = field.closest(".field");
    if (wrapper && wrapper.id !== "f-harga") {
        field.addEventListener("input", () => setError(wrapper.id, false));
    }
});
