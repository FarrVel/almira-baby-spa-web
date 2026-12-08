export const WA_NUMBER = "6281332487575";
export const KATEGORI_LABEL = {
    pijat: "Pijat",
    spa: "Spa",
    terapi: "Terapi",
    lainnya: "Lainnya",
};

export const el = (tag, attrs, text) => {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    if (text) n.textContent = text;
    return n;
};

export const norm = (s) =>
    String(s || "")
        .trim()
        .toLowerCase();

export const rupiah = (n) => "Rp" + Number(n).toLocaleString("id-ID");

export const priceText = (s) => {
    const tiers = s.harga_layanan || [];
    if (!tiers.length) return "";
    if (tiers.length === 1) return rupiah(tiers[0].harga);
    return "Mulai " + rupiah(Math.min(...tiers.map((t) => Number(t.harga))));
};

export const fetchServices = () =>
    fetch("/api/layanan", { headers: { Accept: "application/json" } })
        .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
        })
        .then((json) => (Array.isArray(json.data) ? json.data : []));

/* Navigasi Mobile (otomatis jalan di semua halaman user) */
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

if (toggle && nav) {
    const setNav = (open) => {
        nav.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", () =>
        setNav(!nav.classList.contains("open")),
    );
    nav.addEventListener("click", (e) => {
        if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".site-header")) setNav(false);
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setNav(false);
    });
    window.addEventListener("resize", () => {
        if (window.innerWidth > 820) setNav(false);
    });
}
