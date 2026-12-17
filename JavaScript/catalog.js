/* ==========================================
   PET PARADISE - CATALOG API
========================================== */

"use strict";

window.PetParadiseCatalog = {

    /* =====================================
       1. API REQUEST
    ===================================== */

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


    /* =====================================
       2. GET PETS
    ===================================== */

    async getPets() {

        const data = await this.request(
            "pets/get_pets.php?purpose=sale"
        );

        return data.pets;
    },


    /* =====================================
       3. GET PRODUCTS
    ===================================== */

    async getProducts() {

        const data = await this.request(
            "products/get_products.php"
        );

        return data.products;
    },


    /* =====================================
       4. GET CATEGORIES
    ===================================== */

    async getCategories(type) {

        const data = await this.request(
            "categories/get_categories.php?type=" +
            encodeURIComponent(type)
        );

        return data.categories;
    },


    /* =====================================
       5. CATALOG INITIALIZATION
    ===================================== */

    renderPromise: null,

    render() {

        if (!this.renderPromise) {

            this.renderPromise = this.renderCatalog();
        }

        return this.renderPromise;
    },


    /* =====================================
       6. UPDATE ELEMENT TEXT
    ===================================== */

    setText(card, selector, value) {

        const element = card.querySelector(selector);

        if (element) {

            element.textContent = value ?? "";
        }
    },


    /* =====================================
       7. PREPARE FAVORITE BUTTON
    ===================================== */

    prepareFavorite(card, selector, name) {

        const favorite = card.querySelector(selector);

        if (!favorite) return;

        favorite.textContent = "♡";

        favorite.classList.remove("active", "saved");

        favorite.setAttribute(
            "aria-label",
            "Save " + name
        );

        favorite.setAttribute(
            "aria-pressed",
            "false"
        );
    },


    /* =====================================
       8. PREPARE PET CARD
    ===================================== */

    preparePet(card, item) {

        this.setText(
            card,
            ".pet-tag",
            item.category
        );

        this.setText(
            card,
            ".pet-breed",
            item.breed
        );

        this.setText(
            card,
            ".pet-age",
            item.age
        );

        this.setText(
            card,
            ".pet-description",
            item.description
        );

        this.prepareFavorite(
            card,
            ".favorite-btn",
            item.name
        );
    },


    /* =====================================
       9. PREPARE PRODUCT CARD
    ===================================== */

    prepareProduct(card, item) {

        const price = Number(item.price);
        const rating = Number(item.rating);
        const stock = Number(item.stock);

        card.dataset.price = String(price);
        card.dataset.rating = String(rating);
        card.dataset.stock = String(stock);

        this.setText(
            card,
            ".product-info small",
            String(item.category ?? "").toUpperCase()
        );

        this.setText(
            card,
            ".product-info p",
            item.description
        );

        this.setText(
            card,
            ".product-rating",
            "★ " + rating.toFixed(1)
        );

        this.setText(
            card,
            ".product-price",
            "$" + price.toFixed(2)
        );

        card.querySelector(".product-badge")?.remove();

        this.prepareFavorite(
            card,
            ".product-favorite",
            item.name
        );

        const cartButton = card.querySelector(
            ".add-cart"
        );

        if (cartButton) {

            const available = stock > 0;

            cartButton.disabled = !available;

            cartButton.textContent = available
                ? "Add to Cart"
                : "Out of Stock";
        }
    },


    /* =====================================
       10. CREATE CATALOG CARD
    ===================================== */

    createCard(template, item, isPets, oldIds) {

        const card = template.cloneNode(true);

        // Reset inherited visibility

        card.hidden = false;

        card.style.removeProperty("display");

        // Preserve existing IDs

        card.dataset.id =
            oldIds.get(item.name) ||
            `${isPets ? "pet" : "product"}-${item.id}`;

        // Database ID

        card.dataset.dbId = String(item.id);

        // Normalize category for filtering

        card.dataset.category =
            String(item.category ?? "")
                .trim()
                .toLowerCase();

        // Update image

        const image = card.querySelector("img");

        if (image) {

            image.src = item.image;
            image.alt = item.name;
        }

        // Update item name

        this.setText(
            card,
            "h3",
            item.name
        );

        // Update card details

        if (isPets) {

            this.preparePet(card, item);

        } else {

            this.prepareProduct(card, item);
        }

        return card;
    },


    /* =====================================
       11. DYNAMIC CATALOG RENDERING
    ===================================== */

    async renderCatalog() {

        const page = document.body.dataset.page;

        if (page !== "pets" && page !== "shop") {

            return;
        }

        const isPets = page === "pets";

        const grid = document.getElementById(
            isPets ? "petgrid" : "productgrid"
        );

        if (!grid) return;

        const cardSelector = isPets
            ? ".pet-card"
            : ".product-card";

        const originalCard =
            grid.querySelector(cardSelector);

        if (!originalCard) {

            console.error(
                "Catalog card template not found."
            );

            return;
        }

        const template = originalCard.cloneNode(true);


        /* Preserve existing item IDs */

        const oldIds = new Map();

        grid.querySelectorAll(cardSelector)
            .forEach(card => {

                const name = card.querySelector("h3")
                    ?.textContent.trim();

                if (name && card.dataset.id) {

                    oldIds.set(
                        name,
                        card.dataset.id
                    );
                }
            });


        /* Load database items */

        try {

            const items = isPets
                ? await this.getPets()
                : await this.getProducts();

            if (!Array.isArray(items)) {

                throw new Error(
                    "Invalid catalog response."
                );
            }

            const fragment =
                document.createDocumentFragment();


            /* Create catalog cards */

            items.forEach(item => {

                const card = this.createCard(
                    template,
                    item,
                    isPets,
                    oldIds
                );

                fragment.appendChild(card);
            });


            /* Replace old cards */

            grid.replaceChildren(fragment);


            /* Update item count */

            const count = document.getElementById(
                isPets ? "pet-count" : "product-count"
            );

            if (count) {

                const label = isPets
                    ? "pet"
                    : "product";

                count.textContent =
                    items.length + " " + label +
                    (items.length === 1 ? "" : "s");
            }


            /* Update empty state */

            const noResults =
                document.getElementById("no-results");

            if (noResults) {

                noResults.hidden = items.length !== 0;
            }


            /* Catalog ready */

            console.log(
                `${items.length} ${page} loaded from MySQL`
            );

        } catch (error) {

            console.error(
                "Catalog error:",
                error
            );

            const message = document.createElement("p");

            message.textContent =
                "Unable to load the catalog. Please try again.";

            grid.replaceChildren(message);

            const count = document.getElementById(
                isPets ? "pet-count" : "product-count"
            );

            if (count) {

                count.textContent = isPets
                    ? "0 pets"
                    : "0 products";
            }

            const noResults =
                document.getElementById("no-results");

            if (noResults) {

                noResults.hidden = true;
            }
        }
    }
};