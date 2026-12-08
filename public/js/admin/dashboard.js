import {
    KATEGORI_LABEL,
    rupiah,
    api,
    el,
    $,
    $$,
    showAlert,
    initLogout,
    initDeleteDialog,
} from "./common.js";

initLogout();
const openDelete = initDeleteDialog();

const rows = $("#rows");
const q = $("#q"),
    fk = $("#f-kategori"),
    fs = $("#f-status"),
    empty = $("#empty");
const pageAlert = $("#page-alert");

const apply = () => {
    const term = q.value.trim().toLowerCase();
    let shown = 0;
    $$("tr", rows).forEach((tr) => {
        const ok =
            (!term || tr.dataset.nama.toLowerCase().includes(term)) &&
            (!fk.value || tr.dataset.kategori === fk.value) &&
            (!fs.value || tr.dataset.status === fs.value);
        tr.style.display = ok ? "" : "none";
        if (ok) shown++;
    });
    empty.style.display = shown ? "none" : "block";
};
[q, fk, fs].forEach((node) => node.addEventListener("input", apply));

const buildRow = (s) => {
    const aktif = s.status_aktif;
    const prices = s.harga_layanan.map((h) => Number(h.harga));
    const hargaText = prices.length
        ? (prices.length > 1 ? "Mulai " : "") + rupiah(Math.min(...prices))
        : "-";

    const thumb = el(
        "div",
        { class: "thumb" },
        s.foto_path
            ? [
                  el("img", {
                      src: s.foto_path,
                      alt: s.alt_text || s.nama_layanan,
                      loading: "lazy",
                  }),
              ]
            : ["foto"],
    );

    const status = el("label", { class: "status" }, [
        el("span", { class: "switch" }, [
            el("input", {
                type: "checkbox",
                class: "toggle",
                checked: aktif,
                "aria-label": `Aktifkan ${s.nama_layanan}`,
            }),
            el("span", { class: "track" }),
        ]),
        el("span", {
            class: "status-text",
            text: aktif ? "Aktif" : "Nonaktif",
        }),
    ]);

    return el(
        "tr",
        {
            "data-id": s.id,
            "data-nama": s.nama_layanan,
            "data-kategori": s.kategori,
            "data-status": aktif ? "aktif" : "nonaktif",
        },
        [
            el("td", {}, [thumb]),
            el("td", { class: "name", text: s.nama_layanan }),
            el("td", {}, [
                el("span", {
                    class: "pill",
                    text: KATEGORI_LABEL[s.kategori] || s.kategori,
                }),
            ]),
            el("td", { text: hargaText }),
            el("td", {}, [status]),
            el("td", {}, [
                el("div", { class: "actions" }, [
                    el("a", {
                        class: "btn btn-outline btn-sm",
                        href: `/admin/form?id=${s.id}`,
                        text: "Ubah",
                    }),
                    el("button", {
                        class: "btn btn-danger btn-sm btn-delete",
                        type: "button",
                        text: "Hapus",
                    }),
                ]),
            ]),
        ],
    );
};

const load = async () => {
    empty.textContent = "Memuat data layanan...";
    empty.style.display = "block";
    const r = await api("/api/layanan?all=1");
    if (!r.ok) {
        empty.textContent = "Gagal memuat data layanan. Muat ulang halaman.";
        showAlert(pageAlert, r.body.message || "Gagal memuat data layanan.");
        return;
    }
    rows.replaceChildren(...r.body.data.map(buildRow));
    empty.textContent = "Layanan tidak ditemukan.";
    apply();
};
load();

// Aktif / nonaktif -> PATCH
rows.addEventListener("change", async (e) => {
    if (!e.target.classList.contains("toggle")) return;
    const input = e.target;
    const tr = input.closest("tr");
    const on = input.checked;

    pageAlert.hidden = true;
    input.disabled = true;
    const r = await api(`/api/layanan?id=${tr.dataset.id}`, {
        method: "PATCH",
        json: { status_aktif: on },
    });
    input.disabled = false;

    if (!r.ok) {
        input.checked = !on;
        showAlert(
            pageAlert,
            r.body.message || "Gagal mengubah status layanan.",
        );
        return;
    }
    tr.dataset.status = on ? "aktif" : "nonaktif";
    $(".status-text", tr).textContent = on ? "Aktif" : "Nonaktif";
    apply();
});

// Hapus -> DELETE
rows.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-delete");
    if (!btn) return;
    const tr = btn.closest("tr");
    openDelete(tr.dataset.nama, async () => {
        pageAlert.hidden = true;
        const r = await api(`/api/layanan?id=${tr.dataset.id}`, {
            method: "DELETE",
        });
        if (!r.ok) {
            showAlert(pageAlert, r.body.message || "Gagal menghapus layanan.");
            return;
        }
        tr.remove();
        apply();
    });
});
