import { norm, priceText, fetchServices } from "./common.js";

const featured = [...document.querySelectorAll(".card[data-layanan]")];

if (featured.length) {
    fetchServices()
        .then((services) => {
            featured.forEach((card) => {
                const name = norm(card.getAttribute("data-layanan"));
                const s = services.find((x) => norm(x.nama_layanan) === name);
                if (!s) {
                    card.hidden = true;
                    return;
                }
                const priceEl = card.querySelector(".price");
                const text = priceText(s);
                if (priceEl && text) priceEl.textContent = text;
            });
        })
        .catch(() => {
            /* biarkan harga statis */
        });
}
