/* ==========================================
   PET PARADISE - CATALOG API
========================================== */

"use strict";

window.PetParadiseCatalog = {

    async request(endpoint) {

        const response = await fetch(
            "../Backend/" + endpoint,
            {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok || data.success !== true) {
            throw new Error(
                data.message || "Unable to load data."
            );
        }

        return data;
    },

    async getPets() {

        const data = await this.request(
            "pets/get_pets.php?purpose=sale"
        );

        return data.pets;
    },

    async getProducts() {

        const data = await this.request(
            "products/get_products.php"
        );

        return data.products;
    },

    async getCategories(type) {

        const data = await this.request(
            "categories/get_categories.php?type=" +
            encodeURIComponent(type)
        );

        return data.categories;
    }
};
/* ==========================================
   DYNAMIC CATALOG RENDERING
========================================== */

window.PetParadiseCatalog.render = async function () {

    const page = document.body.dataset.page;

    if (page !== "pets" && page !== "shop") return;

    const isPets = page === "pets";

    const grid = document.getElementById(
        isPets ? "petgrid" : "productgrid"
    );

    if (!grid) return;

    const template = grid.querySelector(
        isPets ? ".pet-card" : ".product-card"
    )?.cloneNode(true);

    if (!template) return;

    // Preserve existing favorites and cart IDs

    const oldIds = new Map();

    grid.querySelectorAll("article").forEach(card => {

        const name = card.querySelector("h3")
            ?.textContent.trim();

        if (name) {
            oldIds.set(name, card.dataset.id);
        }

    });

    function setText(card, selector, value) {

        const element = card.querySelector(selector);

        if (element) {
            element.textContent = value ?? "";
        }

    }

    try {

        const items = isPets
            ? await this.getPets()
            : await this.getProducts();

        const fragment = document.createDocumentFragment();

        items.forEach(item => {

            const card = template.cloneNode(true);

            card.dataset.id =
                oldIds.get(item.name) ||
                `${isPets ? "pet" : "product"}-${item.id}`;

            card.dataset.dbId = item.id;

            card.dataset.category =
                item.category.toLowerCase();

            const image = card.querySelector("img");

            if (image) {

                image.src = item.image;
                image.alt = item.name;

            }

            setText(card, "h3", item.name);

            if (isPets) {

                setText(card, ".pet-tag", item.category);
                setText(card, ".pet-breed", item.breed);
                setText(card, ".pet-age", item.age);

                setText(
                    card,
                    ".pet-description",
                    item.description
                );

                const favorite = card.querySelector(
                    ".favorite-btn"
                );

                if (favorite) {

                    favorite.textContent = "♡";

                    favorite.setAttribute(
                        "aria-label",
                        "Save " + item.name
                    );

                }

            } else {

                card.dataset.price = item.price;
                card.dataset.rating = item.rating;
                card.dataset.stock = item.stock;

                setText(
                    card,
                    ".product-info small",
                    item.category.toUpperCase()
                );

                setText(
                    card,
                    ".product-info p",
                    item.description
                );

                setText(
                    card,
                    ".product-rating",
                    "★ " + Number(item.rating).toFixed(1)
                );

                setText(
                    card,
                    ".product-price",
                    "$" + Number(item.price).toFixed(2)
                );

                card.querySelector(".product-badge")?.remove();

                const favorite = card.querySelector(
                    ".product-favorite"
                );

                if (favorite) {

                    favorite.textContent = "♡";

                    favorite.setAttribute(
                        "aria-label",
                        "Save " + item.name
                    );

                }

                const cartButton = card.querySelector(
                    ".add-cart"
                );

                if (cartButton) {

                    cartButton.disabled =
                        Number(item.stock) <= 0;

                    cartButton.textContent =
                        Number(item.stock) > 0
                            ? "Add to Cart"
                            : "Out of Stock";

                }

            }

            fragment.appendChild(card);

        });

        grid.replaceChildren(fragment);

        console.log(
            `${items.length} ${page} loaded from MySQL`
        );

    } catch (error) {

        console.error("Catalog error:", error);

        const message = document.createElement("p");

        message.textContent =
            "Unable to load the catalog. Please try again.";

        grid.replaceChildren(message);

    }

};