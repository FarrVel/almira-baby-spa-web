import {
    WA_NUMBER,
    KATEGORI_LABEL,
    el,
    norm,
    rupiah,
    fetchServices,
} from "./common.js";

const RESERVASI_NAMA = "baby spa";

/* ================= KATALOG LAYANAN ================= */
const catalog = document.querySelector(".catalog");

if (catalog) {
    const reserveBox = document.querySelector(".reserve");
    const chips = [...document.querySelectorAll(".chip[data-filter]")];
    const searchInput = document.getElementById("search");
    const noResult = document.querySelector(".no-result");
    let activeFilter = "semua";
    let cards = [];
    let loading = false;

    const applyFilter = () => {
        const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
        let shown = 0;

        cards.forEach((card) => {
            const cats = (card.getAttribute("data-cat") || "").split(/\s+/);
            const matchCat =
                activeFilter === "semua" || cats.includes(activeFilter);
            const matchText = !q || card.textContent.toLowerCase().includes(q);
            const visible = matchCat && matchText;
            card.hidden = !visible;
            if (visible) shown++;
        });

        if (noResult)
            noResult.classList.toggle("show", cards.length > 0 && shown === 0);
    };

    chips.forEach((chip) => {
        chip.addEventListener("click", () => {
            activeFilter = chip.getAttribute("data-filter");
            chips.forEach((c) => {
                const on = c === chip;
                c.classList.toggle("active", on);
                c.setAttribute("aria-pressed", String(on));
            });
            applyFilter();
        });
    });

    if (searchInput) searchInput.addEventListener("input", applyFilter);

    const splitNote = (text) => {
        const i = String(text || "").search(/Catatan\s*:/i);
        if (i === -1) return { desc: String(text || "").trim(), note: "" };
        return { desc: text.slice(0, i).trim(), note: text.slice(i).trim() };
    };

    const isReservasi = (s) => norm(s.nama_layanan) === RESERVASI_NAMA;

    const buildCard = (s) => {
        const tiers = s.harga_layanan || [];
        const parts = splitNote(s.deskripsi);
        const card = el("article", { class: "card", "data-cat": s.kategori });

        if (s.foto_path) {
            card.appendChild(
                el("img", {
                    class: "ph",
                    src: s.foto_path,
                    alt: s.alt_text || s.nama_layanan,
                    loading: "lazy",
                }),
            );
        }
        card.appendChild(
            el(
                "span",
                { class: "tag" },
                KATEGORI_LABEL[s.kategori] || s.kategori,
            ),
        );

        const title = el("div", { class: "card-title" });
        title.appendChild(el("h3", null, s.nama_layanan));
        if (isReservasi(s))
            title.appendChild(
                el("span", { class: "badge" }, "Wajib Reservasi"),
            );
        card.appendChild(title);

        if (parts.desc)
            card.appendChild(el("p", { class: "card-desc" }, parts.desc));

        if (tiers.length > 1) {
            const list = el("ul", { class: "price-list" });
            tiers.forEach((t) => {
                const li = el("li");
                li.appendChild(el("span", null, t.nama_harga));
                li.appendChild(el("span", null, rupiah(t.harga)));
                list.appendChild(li);
            });
            card.appendChild(list);
        }

        if (parts.note)
            card.appendChild(el("p", { class: "note" }, parts.note));

        const foot = el("div", { class: "card-foot" });
        foot.appendChild(
            tiers.length === 1
                ? el("span", { class: "price" }, rupiah(tiers[0].harga))
                : el("span"),
        );
        if (isReservasi(s)) {
            foot.appendChild(
                el(
                    "button",
                    {
                        type: "button",
                        class: "btn btn-sm",
                        "data-reservasi": "",
                    },
                    "Reservasi Baby Spa",
                ),
            );
        } else {
            foot.appendChild(
                el(
                    "a",
                    {
                        class: "btn btn-sm",
                        target: "_blank",
                        rel: "noopener",
                        href:
                            "https://wa.me/" +
                            WA_NUMBER +
                            "?text=" +
                            encodeURIComponent(
                                "Halo Almira, saya ingin tanya layanan " +
                                    s.nama_layanan,
                            ),
                    },
                    "Tanya via WA",
                ),
            );
        }
        card.appendChild(foot);
        return card;
    };

    const clearCatalog = () => {
        catalog.replaceChildren();
        cards = [];
    };

    const showState = (message, withRetry) => {
        clearCatalog();
        const box = el("div", { class: "catalog-state", role: "status" });
        box.appendChild(el("p", null, message));
        if (withRetry) {
            const actions = el("div", { class: "catalog-state-actions" });
            const retry = el(
                "button",
                { type: "button", class: "btn btn-sm" },
                "Coba lagi",
            );
            retry.addEventListener("click", loadCatalog);
            actions.appendChild(retry);
            actions.appendChild(
                el(
                    "a",
                    {
                        class: "btn btn-sm btn-outline",
                        href: "https://wa.me/" + WA_NUMBER,
                        target: "_blank",
                        rel: "noopener",
                    },
                    "Hubungi via WhatsApp",
                ),
            );
            box.appendChild(actions);
        }
        catalog.appendChild(box);
        if (noResult) noResult.classList.remove("show");
    };

    const loadCatalog = () => {
        if (loading) return;
        loading = true;
        catalog.setAttribute("aria-busy", "true");
        showState("Memuat layanan...");
        if (reserveBox) reserveBox.hidden = true;

        fetchServices()
            .then((services) => {
                if (!services.length) {
                    showState("Belum ada layanan yang tersedia saat ini.");
                    return;
                }
                clearCatalog();
                cards = services.map(buildCard);
                catalog.append(...cards);
                if (reserveBox) reserveBox.hidden = !services.some(isReservasi);
                applyFilter();
            })
            .catch(() => {
                showState(
                    "Layanan belum dapat dimuat. Periksa koneksi internet Anda, lalu coba lagi.",
                    true,
                );
                if (reserveBox) reserveBox.hidden = false;
            })
            .finally(() => {
                loading = false;
                catalog.setAttribute("aria-busy", "false");
            });
    };

    loadCatalog();
}

/* ================= MODAL RESERVASI BABY SPA ================= */
let overlay = null;
let lastFocus = null;
let form;
const fields = {};

const makeField = (id, label, control, hint) => {
    const wrap = el("div", { class: "field", "data-field": id });
    wrap.appendChild(el("label", { for: id }, label));
    wrap.appendChild(control);
    const err = el("p", {
        class: "field-error",
        id: id + "-error",
        hidden: "",
    });
    wrap.appendChild(err);
    if (hint) wrap.appendChild(el("p", { class: "field-hint" }, hint));
    fields[id] = { wrap, input: control, error: err };
    return wrap;
};

const todayISO = () => {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
};

const setError = (id, msg) => {
    const f = fields[id];
    f.wrap.classList.toggle("error", !!msg);
    f.input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) {
        f.input.setAttribute("aria-describedby", id + "-error");
        f.error.textContent = msg;
        f.error.hidden = false;
    } else {
        f.input.removeAttribute("aria-describedby");
        f.error.textContent = "";
        f.error.hidden = true;
    }
    return !msg;
};

const fillHours = () => {
    const sel = fields.jam.input;
    const isToday = fields.hari.input.value === todayISO();
    const nowH = new Date().getHours();
    const keep = sel.value;
    sel.innerHTML = "";
    sel.appendChild(el("option", { value: "" }, "Pilih jam"));
    for (let h = 8; h <= 16; h++) {
        const label = String(h).padStart(2, "0") + ".00";
        const opt = el("option", { value: label }, label);
        if (isToday && h <= nowH) opt.disabled = true;
        sel.appendChild(opt);
    }
    if (keep) sel.value = keep;
};

const validators = {
    ortu: () =>
        fields.ortu.input.value.trim().length >= 2
            ? ""
            : "Nama orang tua wajib diisi.",
    anak: () =>
        fields.anak.input.value.trim().length >= 2
            ? ""
            : "Nama anak wajib diisi.",
    usia: () => {
        const v = fields.usia.input.value.trim();
        if (!v) return "Usia anak wajib diisi.";
        if (!/^\d+([.,]\d+)?$/.test(v)) return "Usia harus berupa angka.";
        if (parseFloat(v.replace(",", ".")) <= 0)
            return "Usia harus lebih dari 0.";
        return "";
    },
    hari: () => {
        const v = fields.hari.input.value;
        if (!v) return "Hari reservasi wajib diisi.";
        if (v < todayISO()) return "Tanggal tidak boleh sebelum hari ini.";
        return "";
    },
    jam: () => (fields.jam.input.value ? "" : "Jam reservasi wajib dipilih."),
};

const closeModal = () => {
    if (!overlay) return;
    overlay.classList.remove("open");
    document.body.classList.remove("modal-open");
    form.reset();
    Object.keys(fields).forEach((id) => {
        if (validators[id]) setError(id, "");
    });
    fillHours();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
};

const onSubmit = (e) => {
    e.preventDefault();
    let firstBad = null;
    ["ortu", "anak", "usia", "hari", "jam"].forEach((id) => {
        const ok = setError(id, validators[id]());
        if (!ok && !firstBad) firstBad = fields[id].input;
    });
    if (firstBad) {
        firstBad.focus();
        return;
    }

    const tgl = new Date(fields.hari.input.value + "T00:00:00");
    const tglText = tgl.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const msg =
        "Halo Almira, saya ingin reservasi Baby Spa.\n\n" +
        `Nama orang tua: ${fields.ortu.input.value.trim()}\n` +
        `Nama anak: ${fields.anak.input.value.trim()}\n` +
        `Usia anak: ${fields.usia.input.value.trim()} ${fields.satuan.input.value}\n` +
        `Hari reservasi: ${tglText}\n` +
        `Jam reservasi: ${fields.jam.input.value}\n\n` +
        "Mohon konfirmasi jadwalnya. Terima kasih.";

    window.open(
        "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg),
        "_blank",
        "noopener",
    );
    closeModal();
};

const buildModal = () => {
    overlay = el("div", { class: "modal-overlay" });
    const modal = el("div", {
        class: "modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "modal-title",
    });

    const close = el(
        "button",
        { type: "button", class: "modal-close", "aria-label": "Tutup" },
        "\u00D7",
    );
    modal.appendChild(close);
    modal.appendChild(el("h2", { id: "modal-title" }, "Reservasi Baby Spa"));
    modal.appendChild(
        el(
            "p",
            { class: "modal-desc" },
            "Isi data, lalu kirim lewat WhatsApp untuk konfirmasi jadwal.",
        ),
    );

    form = el("form", { novalidate: "" });
    form.appendChild(
        makeField(
            "ortu",
            "Nama orang tua *",
            el("input", {
                id: "ortu",
                type: "text",
                placeholder: "Nama lengkap orang tua",
                autocomplete: "name",
            }),
        ),
    );
    form.appendChild(
        makeField(
            "anak",
            "Nama anak *",
            el("input", { id: "anak", type: "text", placeholder: "Nama anak" }),
        ),
    );

    const rowUsia = el("div", { class: "field-row wide-left" });
    rowUsia.appendChild(
        makeField(
            "usia",
            "Usia anak *",
            el("input", {
                id: "usia",
                type: "text",
                inputmode: "decimal",
                placeholder: "mis. 6",
            }),
        ),
    );
    const satuan = el("select", { id: "satuan" });
    satuan.appendChild(el("option", { value: "bulan" }, "Bulan"));
    satuan.appendChild(el("option", { value: "tahun" }, "Tahun"));
    const fSat = makeField("satuan", "Satuan", satuan);
    fSat.removeChild(fields.satuan.error);
    rowUsia.appendChild(fSat);
    form.appendChild(rowUsia);

    const rowJadwal = el("div", { class: "field-row" });
    rowJadwal.appendChild(
        makeField(
            "hari",
            "Hari reservasi *",
            el("input", { id: "hari", type: "date", min: todayISO() }),
        ),
    );
    rowJadwal.appendChild(
        makeField(
            "jam",
            "Jam reservasi *",
            el("select", { id: "jam" }),
            "Sesuai jam pelayanan 08.00-16.00",
        ),
    );
    form.appendChild(rowJadwal);

    form.appendChild(
        el(
            "button",
            { type: "submit", class: "btn btn-block" },
            "Reservasi via WhatsApp",
        ),
    );
    modal.appendChild(form);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    fillHours();

    ["ortu", "anak", "usia", "hari", "jam"].forEach((id) => {
        fields[id].input.addEventListener("blur", () =>
            setError(id, validators[id]()),
        );
        fields[id].input.addEventListener("input", () => {
            if (fields[id].wrap.classList.contains("error"))
                setError(id, validators[id]());
        });
    });
    fields.hari.input.addEventListener("change", fillHours);

    close.addEventListener("click", closeModal);
    overlay.addEventListener("mousedown", (e) => {
        if (e.target === overlay) closeModal();
    });
    form.addEventListener("submit", onSubmit);
};

const openModal = (trigger) => {
    if (!overlay) buildModal();
    lastFocus = trigger || document.activeElement;
    overlay.classList.add("open");
    document.body.classList.add("modal-open");
    fields.ortu.input.focus();
};

document.addEventListener("keydown", (e) => {
    if (!overlay || !overlay.classList.contains("open")) return;
    if (e.key === "Escape") {
        closeModal();
        return;
    }
    if (e.key !== "Tab") return;
    const f = overlay.querySelectorAll("button, input, select");
    if (!f.length) return;
    const first = f[0],
        last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
    }
});

document.addEventListener("click", (e) => {
    const btn = e.target.closest?.("[data-reservasi]");
    if (!btn) return;
    e.preventDefault();
    openModal(btn);
});
