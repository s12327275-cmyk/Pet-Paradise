
/* =========================================
   Pet Paradise - Main JavaScript
   Created by:
   Shaimaa Ghanim & Bana Sarhan
========================================= */
let catalogReady = null;

function prepareCatalog() {

    if (!catalogReady) {

        catalogReady = window.PetParadiseCatalog
            ? window.PetParadiseCatalog.render()
            : Promise.resolve();

    }

    return catalogReady;

}

document.addEventListener("DOMContentLoaded", async function () {

    await prepareCatalog();
    // HTML Elements

    const menu = document.getElementById("menu");
    const nav = document.querySelector("nav");

    const theme = document.getElementById("theme");
    const topButton = document.getElementById("top");

    const favoritesButton = document.getElementById("favorites");
    const cartButton = document.getElementById("cart");
    const count = document.getElementById("count");

    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modalbody");
    const closeButton = document.getElementById("close");

    const toast = document.getElementById("toast");

    const search = document.getElementById("search");
    const category = document.getElementById("category");
    const noResults = document.getElementById("no-results");

    const petCards = document.querySelectorAll(".pet-card");


    /* =====================================
       1. Mobile Menu
    ===================================== */

    if (menu && nav) {

        menu.setAttribute("aria-expanded", "false");

        menu.addEventListener("click", function () {

            nav.classList.toggle("open");

            const isOpen = nav.classList.contains("open");

            menu.textContent = isOpen ? "✕" : "☰";

            menu.setAttribute("aria-expanded", isOpen);

        });

        nav.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                nav.classList.remove("open");

                menu.textContent = "☰";

                menu.setAttribute("aria-expanded", "false");

            });

        });

    }


    /* =====================================
       2. Local Storage
    ===================================== */

    function getItems(key) {

        try {

            const items = JSON.parse(
                localStorage.getItem(key)
            );

            return Array.isArray(items)
                ? items.filter(item => item && typeof item === "object")
                : [];

        } catch (error) {

            return [];

        }

    }


    function saveItems(key, items) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(items)
            );

            return true;

        } catch (error) {

            showToast("Unable to save your changes.");

            return false;

        }

    }


    /* =====================================
       3. Notifications
    ===================================== */

    let toastTimer;

    function showToast(message) {

        if (!toast) return;

        clearTimeout(toastTimer);

        toast.textContent = message;

        toast.classList.add("show");

        toastTimer = setTimeout(function () {

            toast.classList.remove("show");

        }, 2500);

    }


    /* =====================================
       4. Dark Mode
    ===================================== */

    function updateTheme() {

        if (!theme) return;

        const isDark =
            document.body.classList.contains("dark");

        theme.textContent = isDark ? "☀️" : "🌙";

        theme.setAttribute(
            "aria-label",
            isDark ? "Light mode" : "Dark mode"
        );

    }


    try {

        if (localStorage.getItem("theme") === "dark") {

            document.body.classList.add("dark");

        }

    } catch (error) {

        console.warn("Theme storage unavailable.");

    }


    updateTheme();


    if (theme) {

        theme.addEventListener("click", function () {

            document.body.classList.toggle("dark");

            const isDark =
                document.body.classList.contains("dark");

            try {

                localStorage.setItem(
                    "theme",
                    isDark ? "dark" : "light"
                );

            } catch (error) {

                console.warn("Unable to save theme.");

            }

            updateTheme();

            showToast(
                isDark
                    ? "Dark mode activated 🌙"
                    : "Light mode activated ☀️"
            );

        });

    }


    /* =====================================
       5. Back To Top
    ===================================== */

    function updateTopButton() {

        if (!topButton) return;

        topButton.classList.toggle(
            "show",
            window.scrollY > 300
        );

    }

    window.addEventListener("scroll", updateTopButton);

    updateTopButton();


    if (topButton) {

        topButton.addEventListener("click", function () {

            window.scrollTo({

                top: 0,
                behavior: "smooth"

            });

        });

    }


    /* =====================================
       6. Popup Window
    ===================================== */
function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function openModal(content) {

    if (!modal || !modalBody) return;

    modalBody.replaceChildren();

    if (typeof content === "string") {

        modalBody.innerHTML = content;

    } else {

        modalBody.appendChild(content);

    }

    if (!modal.open) {

        modal.showModal();

    }

}


    if (closeButton && modal) {

        closeButton.addEventListener("click", function () {

            modal.close();

        });

    }


    if (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target !== modal) return;

            const rect = modal.getBoundingClientRect();

            const outside =
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom;

            if (outside) {

                modal.close();

            }

        });

    }


    /* =====================================
       7. Search and Filter Pets
    ===================================== */

    function filterPets() {

        const searchValue = search
            ? search.value.toLowerCase().trim()
            : "";

        const selectedCategory = category
            ? category.value.toLowerCase()
            : "all";

        let visiblePets = 0;

        petCards.forEach(function (card) {

            const petName =
                card.querySelector("h3")?.textContent || "";

            const petCategory =
                card.dataset.category || "";

            const petInformation =
                card.querySelector(".pet-info")?.textContent || "";

            const searchableText = (
                petName + " " +
                petCategory + " " +
                petInformation
            ).toLowerCase();

            const matchesSearch =
                searchableText.includes(searchValue);

            const matchesCategory =
                selectedCategory === "all" ||
                petCategory.toLowerCase() === selectedCategory;

            const isVisible =
                matchesSearch && matchesCategory;

            card.hidden = !isVisible;

            card.style.display = isVisible ? "" : "none";

            if (isVisible) {

                visiblePets++;

            }

        });


        if (noResults) {

            noResults.hidden = visiblePets !== 0;

        }

    }


    /* Search while typing */

    if (search && petCards.length > 0) {

        search.addEventListener("input", filterPets);

    }


    /* Filter when selecting an animal */

    if (category && petCards.length > 0) {

        category.addEventListener("change", filterPets);

    }


    /* =====================================
       8. Category From Home Page
    ===================================== */

    if (category && petCards.length > 0) {

        const params = new URLSearchParams(
            window.location.search
        );

        const selected = params.get("category");

        const validCategory = Array.from(
            category.options
        ).some(function (option) {

            return option.value === selected;

        });

        if (validCategory) {

            category.value = selected;

        }

    }


    if (petCards.length > 0) {

        filterPets();

    }


    /* =====================================
       9. Update Favorite Hearts
    ===================================== */

    function updateHearts() {

        const favorites = getItems("favorites");

        petCards.forEach(function (card) {

            const button =
                card.querySelector(".favorite-btn");

            if (!button) return;

            const isFavorite = favorites.some(
                function (item) {

                    return item.id === card.dataset.id;

                }
            );

            button.textContent = isFavorite ? "♥" : "♡";

            button.classList.toggle(
                "selected",
                isFavorite
            );

            button.setAttribute(
                "aria-pressed",
                isFavorite
            );

        });

    }


    /* =====================================
       10. Add and Remove Favorites
    ===================================== */

    petCards.forEach(function (card) {

        const favoriteButton =
            card.querySelector(".favorite-btn");

        if (!favoriteButton) return;

        favoriteButton.addEventListener("click", function () {

            let favorites = getItems("favorites");

            const id = card.dataset.id;

            const name =
                card.querySelector("h3").textContent.trim();

            const image =
                card.querySelector("img").getAttribute("src");

            const exists = favorites.some(
                function (item) {

                    return item.id === id;

                }
            );


            if (exists) {

                favorites = favorites.filter(
                    function (item) {

                        return item.id !== id;

                    }
                );

            } else {

                favorites.push({

                    id: id,
                    name: name,
                    image: image

                });

            }


            if (saveItems("favorites", favorites)) {

                updateHearts();

                showToast(
                    exists
                        ? name + " removed from favorites."
                        : name + " added to favorites 🤎"
                );

            }

        });

    });


    updateHearts();


    /* =====================================
       11. Display Favorites
    ===================================== */

    function displayFavorites() {

        const favorites = getItems("favorites");

        const container = document.createElement("div");

        container.className = "popup-content";

        const title = document.createElement("h2");

        title.textContent = "My Favorites 🤎";

        container.appendChild(title);


        if (favorites.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "Your favorites list is empty.";

            container.appendChild(message);

            const link = document.createElement("a");

            link.href = "pets.html";

            link.className = "btn";

            link.textContent = "Explore Pets";

            container.appendChild(link);

        } else {

            const list = document.createElement("div");

            list.className = "favorite-list";

            favorites.forEach(function (item) {

                const row = document.createElement("div");

                row.className = "favorite-item";


                const image = document.createElement("img");

                image.src = item.image;

                image.alt = item.name;


                const name = document.createElement("strong");

                name.textContent = item.name;


                const remove = document.createElement("button");

                remove.type = "button";

                remove.textContent = "Remove";


                remove.addEventListener("click", function () {

                    const updatedFavorites =
                        getItems("favorites").filter(
                            function (pet) {

                                return pet.id !== item.id;

                            }
                        );

                    if (saveItems("favorites", updatedFavorites)) {

                        updateHearts();

                        displayFavorites();

                        showToast("Removed from favorites.");

                    }

                });


                row.appendChild(image);

                row.appendChild(name);

                row.appendChild(remove);

                list.appendChild(row);

            });

            container.appendChild(list);

        }


        openModal(container);

    }


    if (favoritesButton) {

        favoritesButton.addEventListener(
            "click",
            displayFavorites
        );

    }


    /* =====================================
       12. View Pet Details
    ===================================== */

    petCards.forEach(function (card) {

        const detailsButton =
            card.querySelector(".details-btn");

        if (!detailsButton) return;

        detailsButton.addEventListener("click", function () {

            const name =
                card.querySelector("h3").textContent;

            const image =
                card.querySelector("img").getAttribute("src");

            const age =
                card.querySelector(".pet-age")?.textContent || "";

            const description =
                card.querySelector(".pet-description")?.textContent || "";


          const popup = document.createElement("div");
popup.className = "pet-popup";

const petImage = document.createElement("img");

if (
    /^\.\.\/Images\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp|gif)$/i.test(image)
) {
    petImage.src = image;
}

petImage.alt = name;

const petName = document.createElement("h2");
petName.textContent = name;

const petAge = document.createElement("p");
petAge.textContent = age;

const petDescription = document.createElement("p");
petDescription.textContent = description;

const careLink = document.createElement("a");
careLink.href = "care.html";
careLink.className = "btn";
careLink.textContent = "Learn About Pet Care";

popup.append(
    petImage,
    petName,
    petAge,
    petDescription,
    careLink
);

openModal(popup);
        });

    });


    /* =====================================
       13. Shopping Cart
    ===================================== */

    function updateCartCount() {

        const cart = getItems("cart");

        let total = 0;

        cart.forEach(function (item) {

            total += Number(item.quantity) || 1;

        });

        if (count) {

            count.textContent = total;

        }

        return total;

    }


    updateCartCount();


    if (cartButton) {

        cartButton.addEventListener("click", function () {

            const total = updateCartCount();

            const message = total === 0
                ? "Your shopping cart is empty."
                : `You have ${total} items in your cart.`;

            openModal(`

                <div class="popup-content">

                    <div class="popup-icon">🛒</div>

                    <h2>My Shopping Cart</h2>

                    <p>${message}</p>

                    <a href="shop.html" class="btn">
                        Explore Shop
                    </a>

                </div>

            `);

        });

    }


    /* =====================================
       14. Active Navigation Link
    ===================================== */

    const currentPage =
        window.location.pathname.split("/").pop()
        || "index.html";


    document.querySelectorAll("nav a").forEach(function (link) {

        const isActive =
            link.getAttribute("href") === currentPage;

        link.classList.toggle("active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "page");

        } else {

            link.removeAttribute("aria-current");

        }

    });


    /* =====================================
       15. Synchronize Storage
    ===================================== */

    window.addEventListener("storage", function (event) {

        if (event.key === "favorites") {

            updateHearts();

        }

        if (event.key === "cart") {

            updateCartCount();

        }

        if (event.key === "theme") {

            document.body.classList.toggle(
                "dark",
                event.newValue === "dark"
            );

            updateTheme();

        }

    });


    /* Website Ready */

    console.log("Pet Paradise is ready! 🐾");

    console.log("Pet cards found:", petCards.length);

});

/* =========================================
   SHOP FUNCTIONS
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    await prepareCatalog();
    const grid = document.getElementById("productgrid");

    const cards = grid
        ? Array.from(grid.querySelectorAll(".product-card"))
        : [];

    const search = document.getElementById("search");
    const category = document.getElementById("category");
    const sort = document.getElementById("sort");

    const noResults = document.getElementById("no-results");
    const productCount = document.getElementById("product-count");

    const cartButton = document.getElementById("cart");
    const count = document.getElementById("count");

    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modalbody");

    const toast = document.getElementById("toast");

    const isShop = document.body.dataset.page === "shop";


    /* 1. Local Storage */

    function readStorage(key) {

        try {

            const items = JSON.parse(localStorage.getItem(key));

            return Array.isArray(items)
                ? items.filter(item => item && typeof item === "object")
                : [];

        } catch (error) {

            return [];

        }

    }


    function writeStorage(key, items) {

        try {

            localStorage.setItem(key, JSON.stringify(items));

            return true;

        } catch (error) {

            notify("Unable to save your changes.");

            return false;

        }

    }


    /* 2. Notifications */

    let shopToastTimer;

    function notify(message) {

        if (!toast) return;

        clearTimeout(shopToastTimer);

        toast.textContent = message;
        toast.classList.add("show");

        shopToastTimer = setTimeout(function () {

            toast.classList.remove("show");

        }, 2500);

    }


    /* 3. Search and Filter Products */

    function filterProducts() {

        if (!isShop || !grid) return;

        const query = search
            ? search.value.toLowerCase().trim()
            : "";

        const selectedCategory = category
            ? category.value.toLowerCase()
            : "all";

        let visible = 0;

        cards.forEach(function (card) {

            const text = (
                card.textContent + " " +
                card.dataset.category
            ).toLowerCase();

            const matchesSearch = text.includes(query);

            const matchesCategory =
                selectedCategory === "all" ||
                card.dataset.category === selectedCategory;

            const show = matchesSearch && matchesCategory;

            card.hidden = !show;

            if (show) visible++;

        });

        if (productCount) {

            productCount.textContent =
                visible + (visible === 1 ? " product" : " products");

        }

        if (noResults) {

            noResults.hidden = visible !== 0;

        }

    }


    /* 4. Sort Products */

    function sortProducts() {

        if (!grid || !sort) return;

        const sorted = [...cards];

        if (sort.value === "low") {

            sorted.sort((a, b) =>
                Number(a.dataset.price) -
                Number(b.dataset.price)
            );

        } else if (sort.value === "high") {

            sorted.sort((a, b) =>
                Number(b.dataset.price) -
                Number(a.dataset.price)
            );

        } else if (sort.value === "rating") {

            sorted.sort((a, b) =>
                Number(b.dataset.rating) -
                Number(a.dataset.rating)
            );

        }

        sorted.forEach(function (card) {

            grid.appendChild(card);

        });

        filterProducts();

    }


    /* 5. Activate Shop Filters */

    if (isShop && grid) {

        if (search) {

            search.addEventListener("input", filterProducts);

        }

        if (category) {

            category.addEventListener("change", filterProducts);

            const params = new URLSearchParams(
                window.location.search
            );

            const selected = params.get("category");

            if (selected) {

                const value = selected.toLowerCase();

                const valid = Array.from(category.options)
                    .some(option => option.value === value);

                if (valid) {

                    category.value = value;

                }

            }

        }

        if (sort) {

            sort.addEventListener("change", sortProducts);

        }

        filterProducts();

    }


    /* 6. Get Product Information From HTML */

    function getProduct(card) {

        return {

            id: card.dataset.id,

            name: card.querySelector("h3").textContent.trim(),

            image: card.querySelector("img").getAttribute("src"),

            price: Number(card.dataset.price),

            category: card.dataset.category,

            type: "product"

        };

    }


    /* 7. Update Favorite Hearts */

    function updateProductHearts() {

        const favorites = readStorage("favorites");

        cards.forEach(function (card) {

            const button = card.querySelector(".product-favorite");

            if (!button) return;

            const selected = favorites.some(
                item => item.id === card.dataset.id
            );

            button.textContent = selected ? "♥" : "♡";

            button.classList.toggle("selected", selected);

            button.setAttribute("aria-pressed", selected);

        });

    }


    /* 8. Product Favorites */

    cards.forEach(function (card) {

        const button = card.querySelector(".product-favorite");

        if (!button) return;

        button.addEventListener("click", function () {

            const product = getProduct(card);

            let favorites = readStorage("favorites");

            const exists = favorites.some(
                item => item.id === product.id
            );

            if (exists) {

                favorites = favorites.filter(
                    item => item.id !== product.id
                );

            } else {

                favorites.push(product);

            }

            if (writeStorage("favorites", favorites)) {

                updateProductHearts();

                notify(
                    exists
                        ? product.name + " removed from favorites."
                        : product.name + " added to favorites 🤎"
                );

            }

        });

    });

    updateProductHearts();


    /* Refresh Hearts After Removing From Favorites Popup */

    if (modal) {

        modal.addEventListener("close", updateProductHearts);

    }


    /* 9. Update Shopping Cart Count */

    function updateShopCartCount() {

        const cart = readStorage("cart");

        const total = cart.reduce(function (sum, item) {

            return sum + (Number(item.quantity) || 1);

        }, 0);

        if (count) {

            count.textContent = total;

        }

    }

    updateShopCartCount();


    /* 10. Add Products to Cart */

    cards.forEach(function (card) {

        const button = card.querySelector(".add-cart");

        if (!button) return;

        button.addEventListener("click", function () {

            const product = getProduct(card);

            const cart = readStorage("cart");

            const existing = cart.find(
                item => item.id === product.id
            );

            if (existing) {

                existing.quantity =
                    (Number(existing.quantity) || 1) + 1;

            } else {

                cart.push({

                    ...product,

                    quantity: 1

                });

            }

            if (writeStorage("cart", cart)) {

                updateShopCartCount();

                notify(product.name + " added to cart 🛒");

                button.textContent = "Added ✓";

                clearTimeout(button.resetTimer);

                button.resetTimer = setTimeout(function () {

                    button.textContent = "Add to Cart";

                }, 1200);

            }

        });

    });


    /* 11. Create HTML Elements */

    function createElement(tag, className, content) {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (content !== undefined) {

            element.textContent = content;

        }

        return element;

    }


    /* 12. Change Product Quantity */

    function changeQuantity(id, amount) {

        let cart = readStorage("cart");

        const item = cart.find(product => product.id === id);

        if (!item) return;

        item.quantity = (Number(item.quantity) || 1) + amount;

        cart = cart.filter(product => product.quantity > 0);

        if (writeStorage("cart", cart)) {

            updateShopCartCount();

            displayCart();

        }

    }


    /* 13. Remove Product */

    function removeProduct(id) {

        const cart = readStorage("cart").filter(
            item => item.id !== id
        );

        if (writeStorage("cart", cart)) {

            updateShopCartCount();

            displayCart();

            notify("Product removed from cart.");

        }

    }


    /* 14. Display Shopping Cart */

    function displayCart() {

        if (!modal || !modalBody) return;

        const cart = readStorage("cart");

        modalBody.innerHTML = "";

        const container = createElement(
            "div",
            "popup-content"
        );

        const title = createElement(
            "h2",
            "",
            "My Shopping Cart 🛒"
        );

        container.appendChild(title);


        /* Empty Cart */

        if (cart.length === 0) {

            const message = createElement(
                "p",
                "",
                "Your shopping cart is empty."
            );

            const link = createElement(
                "a",
                "btn",
                "Explore Shop"
            );

            link.href = "shop.html#shop-collection";

            container.appendChild(message);
            container.appendChild(link);

        } else {

            const list = createElement("div", "cart-list");

            let total = 0;

            cart.forEach(function (item) {

                const quantity = Number(item.quantity) || 1;
                const price = Number(item.price) || 0;

                total += price * quantity;

                const row = createElement("div", "cart-item");

                const image = document.createElement("img");

                image.src = item.image;
                image.alt = item.name;

                const info = createElement(
                    "div",
                    "cart-item-info"
                );

                const name = createElement(
                    "h4",
                    "",
                    item.name
                );

                const priceText = createElement(
                    "p",
                    "",
                    "$" + (price * quantity).toFixed(2)
                );

                info.appendChild(name);
                info.appendChild(priceText);


                /* Quantity Buttons */

                const controls = createElement(
                    "div",
                    "cart-controls"
                );

                const minus = createElement("button", "", "−");

                minus.type = "button";
                minus.setAttribute("aria-label", "Decrease quantity");

                minus.addEventListener("click", function () {

                    changeQuantity(item.id, -1);

                });


                const number = createElement(
                    "span",
                    "",
                    quantity
                );


                const plus = createElement("button", "", "+");

                plus.type = "button";
                plus.setAttribute("aria-label", "Increase quantity");

                plus.addEventListener("click", function () {

                    changeQuantity(item.id, 1);

                });


                const remove = createElement(
                    "button",
                    "remove-cart",
                    "Remove"
                );

                remove.type = "button";

                remove.addEventListener("click", function () {

                    removeProduct(item.id);

                });


                controls.appendChild(minus);
                controls.appendChild(number);
                controls.appendChild(plus);
                controls.appendChild(remove);

                row.appendChild(image);
                row.appendChild(info);
                row.appendChild(controls);

                list.appendChild(row);

            });

            container.appendChild(list);


            /* Total Price */

            const totalRow = createElement(
                "div",
                "cart-total"
            );

            totalRow.appendChild(
                createElement("strong", "", "Total")
            );

            totalRow.appendChild(
                createElement("strong", "", "$" + total.toFixed(2))
            );

            container.appendChild(totalRow);


            /* Demo Checkout */

            const checkout = createElement(
                "button",
                "btn checkout-btn",
                "Checkout"
            );

            checkout.type = "button";

            checkout.addEventListener("click", function () {

                const confirmed = window.confirm(
                    "Complete this demo order? No payment is required."
                );

                if (!confirmed) return;

                if (writeStorage("cart", [])) {

                    updateShopCartCount();

                    modalBody.innerHTML = "";

                    const success = createElement(
                        "div",
                        "popup-content"
                    );

                    success.appendChild(
                        createElement("h2", "", "Thank You! 🤎")
                    );

                    success.appendChild(
                        createElement(
                            "p",
                            "",
                            "Your demo order has been completed."
                        )
                    );

                    success.appendChild(
                        createElement(
                            "p",
                            "",
                            "No real payment was processed."
                        )
                    );

                    modalBody.appendChild(success);

                }

            });

            container.appendChild(checkout);

            const note = createElement(
                "p",
                "cart-demo-note",
                "Educational checkout. No real payments."
            );

            container.appendChild(note);

        }

        modalBody.appendChild(container);

        if (!modal.open) {

            modal.showModal();

        }

    }


    /* 15. Open Cart On Every Page */

    if (cartButton) {

        cartButton.addEventListener("click", function (event) {

            event.stopImmediatePropagation();

            displayCart();

        }, true);

    }


    /* 16. Synchronize Browser Storage */

    window.addEventListener("storage", function (event) {

        if (event.key === "cart") {

            updateShopCartCount();

        }

        if (event.key === "favorites") {

            updateProductHearts();

        }

    });


    if (isShop) {

        console.log("Pet Paradise Shop is ready!");

        console.log("Products found:", cards.length);

    }

});

/* =====================================
   SHOP CATEGORY BUTTONS
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    if (document.body.dataset.page !== "shop") {
        return;
    }

    const tabs = document.querySelectorAll(".category-tab");

    const category = document.getElementById("category");

    const search = document.getElementById("search");

    if (!category) return;


    /* Update Active Category */

    function updateActiveCategory() {

        tabs.forEach(function (tab) {

            const active =
                tab.dataset.filter === category.value;

            tab.classList.toggle("active", active);

            tab.setAttribute("aria-pressed", active);

        });

    }


    /* Category Button Click */

    tabs.forEach(function (tab) {

        tab.addEventListener("click", function () {

            const selected = tab.dataset.filter;

            category.value = selected;

            // Clear previous search

            if (search) {
                search.value = "";
            }

            // Activate existing product filter

            category.dispatchEvent(
                new Event("change", { bubbles: true })
            );

            updateActiveCategory();

        });

    });


    /* Dropdown Category Change */

    category.addEventListener("change", function () {

        updateActiveCategory();

    });


    /* Initial Category */

    updateActiveCategory();

});
document.addEventListener("DOMContentLoaded", async function () {

    // Run only on Pets page

    if (document.body.dataset.page !== "pets") {
        return;
    }


    /* =====================================
       LOAD CATALOG FROM DATABASE
    ===================================== */

    if (window.PetParadiseCatalog) {

        await window.PetParadiseCatalog.render();

    }


    /* =====================================
       GET HTML ELEMENTS
    ===================================== */

    const grid = document.getElementById("petgrid");

    const search = document.getElementById("search");

    const category = document.getElementById("category");

    const petCount = document.getElementById("pet-count");

    const noResults = document.getElementById("no-results");

    const resetButton = document.getElementById("reset-pets");

    const modal = document.getElementById("modal");

    const modalBody = document.getElementById("modalbody");

    const toast = document.getElementById("toast");


    /* Validate Required Elements */

    if (!grid || !search || !category) {
        return;
    }


    /* Get Loaded Pet Cards */

    const cards = Array.from(
        grid.querySelectorAll(".pet-card")
    );


    /* Get Category Buttons */

    const categoryButtons = document.querySelectorAll(
        ".pet-type"
    );


    /* =====================================
       1. SEARCH AND FILTER
    ===================================== */

    function filterPets() {

        const searchValue = search.value
            .trim()
            .toLowerCase();

        const selectedCategory = category.value
            .trim()
            .toLowerCase();


        /* Get Current Database Cards */

        const currentCards = grid.querySelectorAll(
            ".pet-card"
        );

        let visiblePets = 0;


        currentCards.forEach(function (card) {

            const name = (
                card.querySelector("h3")?.textContent || ""
            ).trim().toLowerCase();

            const breed = (
                card.querySelector(".pet-breed")?.textContent || ""
            ).trim().toLowerCase();

            const type = (
                card.dataset.category || ""
            ).trim().toLowerCase();


            /* Searchable Information */

            const searchableText =
                name + " " + breed + " " + type;


            /* Check Search */

            const matchesSearch =
                searchableText.includes(searchValue);


            /* Check Category */

            const matchesCategory =
                selectedCategory === "all" ||
                selectedCategory === type;


            /* Determine Card Visibility */

            const shouldShow =
                matchesSearch && matchesCategory;


            card.hidden = !shouldShow;


            if (shouldShow) {

                card.style.removeProperty("display");

                visiblePets++;

            } else {

                card.style.setProperty(
                    "display",
                    "none",
                    "important"
                );

            }

        });


        /* Update Number of Pets */

        if (petCount) {

            petCount.textContent =
                visiblePets +
                (visiblePets === 1 ? " pet" : " pets");

        }


        /* Show Empty Message */

        if (noResults) {

            noResults.hidden = visiblePets !== 0;

        }


        /* Update Active Category Buttons */

        updateCategoryButtons();

    }


    /* Search While Typing */

    search.addEventListener("input", filterPets);


    /* Dropdown Filter */

    category.addEventListener("change", filterPets);
    
    /* =====================================
       2. CATEGORY BUTTONS
    ===================================== */

    function updateCategoryButtons() {

        categoryButtons.forEach(function (button) {

            const active =
                button.dataset.filter === category.value;

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }


    categoryButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            category.value = button.dataset.filter;

            search.value = "";

            filterPets();

        });

    });


    /* =====================================
       3. CATEGORY FROM HOME PAGE
    ===================================== */

    const params = new URLSearchParams(
        window.location.search
    );

    const selectedType = params.get("category");


    if (selectedType) {

        const validCategory = Array.from(
            category.options
        ).some(function (option) {

            return option.value === selectedType.toLowerCase();

        });


        if (validCategory) {

            category.value = selectedType.toLowerCase();

        }

    }


    /* =====================================
       4. RESET SEARCH
    ===================================== */

    if (resetButton) {

        resetButton.addEventListener("click", function () {

            search.value = "";

            category.value = "all";

            filterPets();

        });

    }


    /* =====================================
       5. NOTIFICATIONS
    ===================================== */

    let toastTimer;


    function showPetToast(message) {

        if (!toast) {
            return;
        }

        clearTimeout(toastTimer);

        toast.textContent = message;

        toast.classList.add("show");


        toastTimer = setTimeout(function () {

            toast.classList.remove("show");

        }, 2500);

    }


    /* =====================================
       6. READ FAVORITES
    ===================================== */

    function getFavorites() {

        try {

            const saved = JSON.parse(
                localStorage.getItem("favorites")
            );

            return Array.isArray(saved)
                ? saved
                : [];

        } catch (error) {

            return [];

        }

    }


    /* =====================================
       7. UPDATE FAVORITE HEARTS
    ===================================== */

    function updateFavorites() {

        const favorites = getFavorites();


        cards.forEach(function (card) {

            const button = card.querySelector(
                ".favorite-btn"
            );

            if (!button) {
                return;
            }

            const selected = favorites.some(
                function (item) {

                    return item &&
                        item.id === card.dataset.id;

                }
            );


            button.textContent = selected ? "♥" : "♡";

            button.classList.toggle(
                "selected",
                selected
            );

            button.setAttribute(
                "aria-pressed",
                String(selected)
            );

        });

    }


    /* =====================================
       8. ADD OR REMOVE FAVORITES
    ===================================== */

    cards.forEach(function (card) {

        const button = card.querySelector(
            ".favorite-btn"
        );

        if (!button) {
            return;
        }


        button.addEventListener("click", function () {

            const pet = {

                id: card.dataset.id,

                name: card.querySelector("h3")
                    .textContent.trim(),

                image: card.querySelector("img")
                    .getAttribute("src"),

                breed: card.querySelector(".pet-breed")
                    .textContent.trim(),

                category: card.dataset.category,

                type: "pet"

            };


            let favorites = getFavorites();


            const exists = favorites.some(
                function (item) {

                    return item && item.id === pet.id;

                }
            );


            if (exists) {

                favorites = favorites.filter(
                    function (item) {

                        return item && item.id !== pet.id;

                    }
                );

            } else {

                favorites.push(pet);

            }


            try {

                localStorage.setItem(
                    "favorites",
                    JSON.stringify(favorites)
                );

                updateFavorites();


                if (exists) {

                    showPetToast(
                        pet.name + " removed from favorites."
                    );

                } else {

                    showPetToast(
                        pet.name + " added to favorites ♡"
                    );

                }

            } catch (error) {

                showPetToast(
                    "Unable to save favorites."
                );

            }

        });

    });


    /* =====================================
       9. VIEW ANIMAL DETAILS
    ===================================== */

    cards.forEach(function (card) {

        const detailsButton = card.querySelector(
            ".details-btn"
        );

        if (!detailsButton) {
            return;
        }


        detailsButton.addEventListener(
            "click",
            function () {

                if (!modal || !modalBody) {
                    return;
                }


                const name = card.querySelector("h3")
                    .textContent.trim();


                const container = document.createElement(
                    "div"
                );

                container.className = "pet-detail-popup";


                /* Animal Image */

                const image = card.querySelector("img")
                    .cloneNode(true);

                container.appendChild(image);


                /* Animal Name */

                const title = document.createElement("h3");

                title.textContent = name;

                container.appendChild(title);


                /* Animal Information */

                const information = card.querySelectorAll(
                    ".pet-info p"
                );


                information.forEach(function (paragraph) {

                    container.appendChild(
                        paragraph.cloneNode(true)
                    );

                });


                /* Contact Button */

                const contactLink = document.createElement(
                    "a"
                );

                contactLink.href = "contact.html";

                contactLink.className = "btn";

                contactLink.textContent =
                    "Ask about " + name + " →";

                container.appendChild(contactLink);


                /* Open Popup */

                modalBody.replaceChildren(container);


                if (!modal.open) {

                    modal.showModal();

                }

            }
        );

    });


    /* =====================================
       10. SYNCHRONIZE FAVORITES
    ===================================== */

    if (modal) {

        modal.addEventListener(
            "close",
            updateFavorites
        );

    }


    window.addEventListener("storage", function (event) {

        if (event.key === "favorites") {

            updateFavorites();

        }

    });


    /* =====================================
       11. START PAGE
    ===================================== */

    filterPets();

    updateFavorites();


    console.log("Pet Paradise - Pets Page Ready");

    console.log("Animals found:", cards.length);

});

/* ==========================================
   PET CARE PAGE INTERACTION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the Pet Care page

    if (document.body.dataset.page !== "care") {
        return;
    }


    // Select animal buttons and care panels

    const careButtons = document.querySelectorAll(
        ".care-animal-btn"
    );

    const carePanels = document.querySelectorAll(
        ".care-panel"
    );


    // Change selected animal

    function showAnimalCare(animal) {

        careButtons.forEach(function (button) {

            const isActive = button.dataset.care === animal;

            button.classList.toggle("active", isActive);

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });


        carePanels.forEach(function (panel) {

            panel.hidden = panel.dataset.animal !== animal;

        });

    }


    // Animal selection events

    careButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedAnimal = button.dataset.care;

            showAnimalCare(selectedAnimal);

        });

    });


    // Show cats by default

    showAnimalCare("cats");


    // FAQ Accordion

    const careQuestions = document.querySelectorAll(
        ".care-faq-list details"
    );

    careQuestions.forEach(function (question) {

        question.addEventListener("toggle", function () {

            if (!question.open) {
                return;
            }

            careQuestions.forEach(function (otherQuestion) {

                if (otherQuestion !== question) {

                    otherQuestion.open = false;

                }

            });

        });

    });

});

/* ==========================================
   PET PARADISE - ADOPTION INTERACTION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the adoption page

    if (document.body.dataset.page !== "adoption") {
        return;
    }


    /* ======================================
       01. ANIMAL FILTERING
    ====================================== */

    const adoptFilters = document.querySelectorAll(
        ".adopt-filter"
    );

    const adoptCards = document.querySelectorAll(
        ".adopt-pet-card"
    );


    function filterAdoptionAnimals(category) {

        adoptFilters.forEach(function (button) {

            const isActive =
                button.dataset.filter === category;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });


        adoptCards.forEach(function (card) {

            const animalCategory =
                card.dataset.category;

            const shouldShow =
                category === "all" ||
                animalCategory === category;

            card.hidden = !shouldShow;

        });

    }


    adoptFilters.forEach(function (button) {

        button.addEventListener("click", function () {

            filterAdoptionAnimals(
                button.dataset.filter
            );

        });

    });


    // Show all animals initially

    filterAdoptionAnimals("all");


    /* ======================================
       02. ADOPTION BUTTONS
    ====================================== */

    const adoptButtons = document.querySelectorAll(
        ".adopt-select"
    );

    const animalSelect = document.getElementById(
        "animal-name"
    );

    const formSection = document.getElementById(
        "adoption-form"
    );

    const adopterName = document.getElementById(
        "adopter-name"
    );

    const result = document.getElementById(
        "adopt-result"
    );


    adoptButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedPet = button.dataset.pet;


            // Select the animal automatically

            if (animalSelect) {

                animalSelect.value = selectedPet;

            }


            // Hide previous confirmation

            if (result) {

                result.hidden = true;

                result.textContent = "";

            }


            // Scroll to the application form

            if (formSection) {

                formSection.scrollIntoView({

                    behavior: "smooth",

                    block: "start"

                });

            }


            // Focus the first field

            if (adopterName) {

                adopterName.focus({

                    preventScroll: true

                });

            }

        });

    });


    /* ======================================
       03. APPLICATION FORM
    ====================================== */

    const adoptionForm = document.getElementById(
        "adoption-application"
    );


    if (adoptionForm) {

        adoptionForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                // Check required fields

                if (!adoptionForm.checkValidity()) {

                    adoptionForm.reportValidity();

                    return;

                }


                const formData = new FormData(
                    adoptionForm
                );


                const fullName = String(
                    formData.get("name") || ""
                ).trim();


                const phone = String(
                    formData.get("phone") || ""
                ).trim();


                const selectedAnimal = String(
                    formData.get("animal") || ""
                );


                const message = String(
                    formData.get("message") || ""
                ).trim();


                const phoneDigits = phone.replace(
                    /\D/g,
                    ""
                );


                /* Name Validation */

                if (fullName.length < 3) {

                    showAdoptionResult(
                        "Please enter your full name."
                    );

                    return;

                }


                /* Phone Validation */

                if (
                    phoneDigits.length < 7 ||
                    phoneDigits.length > 15 ||
                    !/^[+\d\s().-]+$/.test(phone)
                ) {

                    showAdoptionResult(
                        "Please enter a valid phone number."
                    );

                    return;

                }


                /* Message Validation */

                if (message.length < 20) {

                    showAdoptionResult(
                        "Please tell us a little more about yourself."
                    );

                    return;

                }


                /* Confirmation Message */

                showAdoptionResult(

                    "Thank you, " + fullName +
                    "! Your demo adoption application for " +
                    selectedAnimal +
                    " has been completed successfully. " +
                    "No real application has been sent. ♡"

                );


                // Clear form fields

                adoptionForm.reset();

            }
        );

    }


    /* ======================================
       04. RESULT MESSAGE
    ====================================== */

    function showAdoptionResult(message) {

        if (!result) {
            return;
        }

        result.textContent = message;

        result.hidden = false;

        result.scrollIntoView({

            behavior: "smooth",

            block: "nearest"

        });

    }

});


/* END OF ADOPTION INTERACTION */


/* ==========================================
   PET PARADISE - GALLERY INTERACTION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the gallery page

    if (document.body.dataset.page !== "gallery") {
        return;
    }


    /* ======================================
       01. SELECT ELEMENTS
    ====================================== */

    const photoCards = Array.from(
        document.querySelectorAll(".photo-card")
    );

    const photoFilters = document.querySelectorAll(
        ".photo-filter"
    );

    const searchInput = document.getElementById(
        "gallery-search"
    );

    const photoCount = document.getElementById(
        "photo-count"
    );

    const emptyMessage = document.getElementById(
        "photo-empty"
    );

    const resetButton = document.getElementById(
        "photo-reset"
    );

    const lightbox = document.getElementById(
        "photo-lightbox"
    );

    const lightboxImage = document.getElementById(
        "lightbox-image"
    );

    const lightboxTitle = document.getElementById(
        "lightbox-title"
    );

    const lightboxCategory = document.getElementById(
        "lightbox-category"
    );

    const lightboxCount = document.getElementById(
        "lightbox-count"
    );

    const closeButton = document.getElementById(
        "lightbox-close"
    );

    const previousButton = document.getElementById(
        "lightbox-prev"
    );

    const nextButton = document.getElementById(
        "lightbox-next"
    );


    /* ======================================
       02. GALLERY STATE
    ====================================== */

    let selectedCategory = "all";

    let visiblePhotos = [...photoCards];

    let currentPhotoIndex = 0;

    let lastOpenedCard = null;


    /* ======================================
       03. FILTER AND SEARCH
    ====================================== */

    function updateGallery() {

        const searchValue = searchInput.value
            .trim()
            .toLowerCase();


        visiblePhotos = [];


        photoCards.forEach(function (card) {

            const category = card.dataset.category;

            const title = card.dataset.title.toLowerCase();

            const image = card.querySelector("img");

            const imageDescription = image.alt.toLowerCase();

            const searchableText = (
                title + " " +
                category + " " +
                imageDescription
            ).toLowerCase();


            // Check category

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;


            // Check search

            const matchesSearch =
                searchableText.includes(searchValue);


            // Both conditions must match

            const shouldShow =
                matchesCategory && matchesSearch;


            card.hidden = !shouldShow;


            if (shouldShow) {

                visiblePhotos.push(card);

            }

        });


        // Update photo counter

        const total = visiblePhotos.length;

        photoCount.textContent =
            total + (total === 1 ? " Photo" : " Photos");


        // Show empty message if needed

        emptyMessage.hidden = total !== 0;

    }


    /* ======================================
       04. CATEGORY BUTTONS
    ====================================== */

    function selectCategory(category) {

        selectedCategory = category;


        photoFilters.forEach(function (button) {

            const isActive =
                button.dataset.filter === category;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });


        updateGallery();

    }


    photoFilters.forEach(function (button) {

        button.addEventListener("click", function () {

            selectCategory(button.dataset.filter);

        });

    });


    /* ======================================
       05. LIVE SEARCH
    ====================================== */

    searchInput.addEventListener(
        "input",
        updateGallery
    );


    /* ======================================
       06. RESET GALLERY
    ====================================== */

    resetButton.addEventListener("click", function () {

        searchInput.value = "";

        selectCategory("all");

        searchInput.focus();

    });


    /* ======================================
       07. DISPLAY SELECTED PHOTO
    ====================================== */

    function displayPhoto() {

        const selectedPhoto =
            visiblePhotos[currentPhotoIndex];


        if (!selectedPhoto) {

            return;

        }


        const selectedImage =
            selectedPhoto.querySelector("img");


        lightboxImage.src = selectedImage.src;

        lightboxImage.alt = selectedImage.alt;


        lightboxTitle.textContent =
            selectedPhoto.dataset.title;


        lightboxCategory.textContent =
            selectedPhoto.dataset.category;


        lightboxCount.textContent =
            (currentPhotoIndex + 1) +
            " / " +
            visiblePhotos.length;


        // Disable arrows if only one photo exists

        previousButton.disabled =
            visiblePhotos.length <= 1;

        nextButton.disabled =
            visiblePhotos.length <= 1;

    }


    /* ======================================
       08. OPEN LIGHTBOX
    ====================================== */

    function openLightbox(card) {

        const selectedIndex =
            visiblePhotos.indexOf(card);


        if (selectedIndex === -1) {

            return;

        }


        lastOpenedCard = card;

        currentPhotoIndex = selectedIndex;


        displayPhoto();


        if (!lightbox.open) {

            lightbox.showModal();

        }


        document.body.classList.add("photo-lock");

        closeButton.focus();

    }


    photoCards.forEach(function (card) {

        card.addEventListener("click", function () {

            openLightbox(card);

        });

    });


    /* ======================================
       09. NEXT PHOTO
    ====================================== */

    function nextPhoto() {

        if (visiblePhotos.length <= 1) {

            return;

        }


        currentPhotoIndex++;

        if (currentPhotoIndex >= visiblePhotos.length) {

            currentPhotoIndex = 0;

        }


        displayPhoto();

    }


    nextButton.addEventListener("click", nextPhoto);


    /* ======================================
       10. PREVIOUS PHOTO
    ====================================== */

    function previousPhoto() {

        if (visiblePhotos.length <= 1) {

            return;

        }


        currentPhotoIndex--;

        if (currentPhotoIndex < 0) {

            currentPhotoIndex =
                visiblePhotos.length - 1;

        }


        displayPhoto();

    }


    previousButton.addEventListener(
        "click",
        previousPhoto
    );


    /* ======================================
       11. CLOSE LIGHTBOX
    ====================================== */

    function closeLightbox() {

        if (lightbox.open) {

            lightbox.close();

        }

    }


    closeButton.addEventListener(
        "click",
        closeLightbox
    );


    lightbox.addEventListener("close", function () {

        document.body.classList.remove("photo-lock");


        if (lastOpenedCard) {

            lastOpenedCard.focus({
                preventScroll: true
            });

        }

    });


    /* ======================================
       12. CLOSE BY CLICKING OUTSIDE
    ====================================== */

    lightbox.addEventListener("click", function (event) {

        if (event.target !== lightbox) {

            return;

        }


        const rect = lightbox.getBoundingClientRect();


        const clickedOutside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;


        if (clickedOutside) {

            closeLightbox();

        }

    });


    /* ======================================
       13. KEYBOARD NAVIGATION
    ====================================== */

    document.addEventListener("keydown", function (event) {

        if (!lightbox.open) {

            return;

        }


        if (event.key === "ArrowRight") {

            event.preventDefault();

            nextPhoto();

        }


        if (event.key === "ArrowLeft") {

            event.preventDefault();

            previousPhoto();

        }


        if (event.key === "Escape") {

            event.preventDefault();

            closeLightbox();

        }

    });


    /* ======================================
       14. MOBILE SWIPE
    ====================================== */

    let touchStartX = 0;

    let touchEndX = 0;


    lightboxImage.addEventListener(
        "touchstart",
        function (event) {

            touchStartX =
                event.changedTouches[0].screenX;

        },
        { passive: true }
    );


    lightboxImage.addEventListener(
        "touchend",
        function (event) {

            touchEndX =
                event.changedTouches[0].screenX;


            const distance =
                touchStartX - touchEndX;


            if (distance > 60) {

                nextPhoto();

            }


            if (distance < -60) {

                previousPhoto();

            }

        },
        { passive: true }
    );


    /* ======================================
       15. INITIALIZE GALLERY
    ====================================== */

    updateGallery();

});


/* END OF GALLERY INTERACTION */

/* ==========================================
   PET PARADISE - CONTACT INTERACTION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the contact page

    if (document.body.dataset.page !== "contact") {
        return;
    }


    /* ======================================
       01. SELECT ELEMENTS
    ====================================== */

    const contactForm = document.getElementById(
        "contactForm"
    );

    const nameInput = document.getElementById(
        "contact-name"
    );

    const emailInput = document.getElementById(
        "contact-email"
    );

    const phoneInput = document.getElementById(
        "contact-phone"
    );

    const subjectInput = document.getElementById(
        "contact-subject"
    );

    const messageInput = document.getElementById(
        "contact-message"
    );

    const messageCount = document.getElementById(
        "messageCount"
    );

    const result = document.getElementById(
        "contactResult"
    );

    const sendButton = document.getElementById(
        "sendMessage"
    );

    const successDialog = document.getElementById(
        "contact-success"
    );

    const successTitle = document.getElementById(
        "success-title"
    );

    const successText = document.getElementById(
        "success-text"
    );

    const closeSuccess = document.getElementById(
        "contact-success-close"
    );

    const doneButton = document.getElementById(
        "contact-done"
    );

    const faqQuestions = document.querySelectorAll(
        ".connect-question"
    );


    if (!contactForm) {
        return;
    }


    /* ======================================
       02. LIVE CHARACTER COUNTER
    ====================================== */

    function updateMessageCount() {

        const length = messageInput.value.length;

        messageCount.textContent =
            length + " / 500";

        messageCount.classList.toggle(
            "limit",
            length >= 450
        );

    }


    messageInput.addEventListener(
        "input",
        updateMessageCount
    );


    /* ======================================
       03. DISPLAY ERROR MESSAGE
    ====================================== */

    function showError(message, field) {

        result.textContent = message;

        result.hidden = false;

        result.classList.add("error");


        if (field) {

            field.classList.add("field-error");

            field.setAttribute("aria-invalid", "true");

            field.focus();

        }

    }


    /* ======================================
       04. CLEAR ERROR MESSAGES
    ====================================== */

    function clearErrors() {

        result.hidden = true;

        result.textContent = "";

        result.classList.remove("error");


        contactForm.querySelectorAll(
            ".field-error"
        ).forEach(function (field) {

            field.classList.remove("field-error");

            field.removeAttribute("aria-invalid");

        });

    }


    contactForm.querySelectorAll(
        "input, select, textarea"
    ).forEach(function (field) {

        field.addEventListener("input", function () {

            field.classList.remove("field-error");

            field.removeAttribute("aria-invalid");

            result.hidden = true;

        });

    });


    /* ======================================
       05. VALIDATE PHONE NUMBER
    ====================================== */

    function isValidPhone(phone) {

        const cleanedPhone = phone.replace(
            /[\s()-]/g,
            ""
        );

        const phonePattern = /^\+?\d{7,15}$/;

        return phonePattern.test(cleanedPhone);

    }


    /* ======================================
       06. VALIDATE FORM
    ====================================== */

    function validateForm() {

        const fullName = nameInput.value.trim();

        const email = emailInput.value.trim();

        const phone = phoneInput.value.trim();

        const subject = subjectInput.value;

        const message = messageInput.value.trim();


        // Validate name

        if (fullName.length < 3) {

            showError(
                "Please enter your full name.",
                nameInput
            );

            return false;

        }


        // Validate email

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (!emailPattern.test(email)) {

            showError(
                "Please enter a valid email address.",
                emailInput
            );

            return false;

        }


        // Validate phone

        if (!isValidPhone(phone)) {

            showError(
                "Please enter a valid phone number.",
                phoneInput
            );

            return false;

        }


        // Validate subject

        if (!subject) {

            showError(
                "Please choose a subject.",
                subjectInput
            );

            return false;

        }


        // Validate message

        if (message.length < 10) {

            showError(
                "Your message must contain at least 10 characters.",
                messageInput
            );

            return false;

        }


        if (message.length > 500) {

            showError(
                "Your message cannot exceed 500 characters.",
                messageInput
            );

            return false;

        }


        return true;

    }


    /* ======================================
       07. OPEN SUCCESS POPUP
    ====================================== */

    function openSuccessPopup(name) {

        const firstName = name.split(/\s+/)[0];


        successTitle.textContent =
            "Thank You, " + firstName + "!";


        successText.textContent =
            "Your demo contact form was completed successfully. " +
            "Thank you for being part of Pet Paradise! " +
            "No real message has been sent.";


        if (!successDialog.open) {

            successDialog.showModal();

        }


        document.body.classList.add("connect-lock");

        doneButton.focus();

    }


    /* ======================================
       08. SUBMIT CONTACT FORM
    ====================================== */

    contactForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            clearErrors();


            if (!validateForm()) {

                return;

            }


            const fullName =
                nameInput.value.trim();


            // Educational demonstration only.
            // No real message is transmitted.


            contactForm.reset();

            updateMessageCount();


            result.textContent =
                "Your demo form was completed successfully.";

            result.classList.remove("error");

            result.hidden = false;


            openSuccessPopup(fullName);

        }
    );


    /* ======================================
       09. CLOSE SUCCESS POPUP
    ====================================== */

    function closeContactPopup() {

        if (successDialog.open) {

            successDialog.close();

        }

    }


    closeSuccess.addEventListener(
        "click",
        closeContactPopup
    );


    doneButton.addEventListener(
        "click",
        closeContactPopup
    );


    successDialog.addEventListener(
        "close",
        function () {

            document.body.classList.remove(
                "connect-lock"
            );

            sendButton.focus({
                preventScroll: true
            });

        }
    );


    /* ======================================
       10. CLOSE BY CLICKING OUTSIDE
    ====================================== */

    successDialog.addEventListener(
        "click",
        function (event) {

            if (event.target !== successDialog) {

                return;

            }


            const rect =
                successDialog.getBoundingClientRect();


            const clickedOutside =
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom;


            if (clickedOutside) {

                closeContactPopup();

            }

        }
    );


    /* ======================================
       11. FAQ ACCORDION
    ====================================== */

    faqQuestions.forEach(function (question) {

        question.addEventListener(
            "toggle",
            function () {

                if (!question.open) {

                    return;

                }


                faqQuestions.forEach(
                    function (otherQuestion) {

                        if (otherQuestion !== question) {

                            otherQuestion.open = false;

                        }

                    }
                );

            }
        );

    });


    /* ======================================
       12. INITIALIZE CONTACT PAGE
    ====================================== */

    updateMessageCount();

});


/* END OF CONTACT INTERACTION */

/* ==========================================
   PET PARADISE - ABOUT US INTERACTION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the About Us page

    if (document.body.dataset.page !== "about") {
        return;
    }


    /* ======================================
       01. SELECT ELEMENTS
    ====================================== */

    const statsSection = document.querySelector(
        ".story-numbers"
    );

    const statNumbers = document.querySelectorAll(
        ".story-stat-number"
    );

    const revealElements = document.querySelectorAll(
        ".story-content, " +
        ".story-visual, " +
        ".story-value-card, " +
        ".story-discover-image, " +
        ".story-discover-content, " +
        ".story-team-card, " +
        ".story-project"
    );


    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* ======================================
       02. ANIMATE STATISTICS
    ====================================== */

    function animateNumber(element) {

        const target = Number(element.dataset.target);

        if (!Number.isFinite(target)) {
            return;
        }

        if (reducedMotion) {

            element.textContent = target;

            return;

        }


        const duration = 1600;

        let startTime = null;


        function updateNumber(currentTime) {

            if (startTime === null) {

                startTime = currentTime;

            }


            const elapsedTime =
                currentTime - startTime;


            const progress = Math.min(
                elapsedTime / duration,
                1
            );


            const easedProgress =
                1 - Math.pow(1 - progress, 3);


            const currentNumber = Math.floor(
                target * easedProgress
            );


            element.textContent = currentNumber;


            if (progress < 1) {

                requestAnimationFrame(updateNumber);

            } else {

                element.textContent = target;

            }

        }


        requestAnimationFrame(updateNumber);

    }


    /* ======================================
       03. START COUNTERS ON SCROLL
    ====================================== */

    if (
        statsSection &&
        "IntersectionObserver" in window &&
        !reducedMotion
    ) {

        statNumbers.forEach(function (number) {

            number.textContent = "0";

        });


        const statsObserver = new IntersectionObserver(

            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        statNumbers.forEach(
                            function (number) {

                                animateNumber(number);

                            }
                        );


                        // Run only once

                        observer.unobserve(entry.target);

                    }

                });

            },

            {
                threshold: 0.2
            }

        );


        statsObserver.observe(statsSection);

    } else {

        statNumbers.forEach(function (number) {

            number.textContent =
                number.dataset.target;

        });

    }


    /* ======================================
       04. SCROLL REVEAL ANIMATION
    ====================================== */

    if (
        "IntersectionObserver" in window &&
        !reducedMotion
    ) {

        const revealObserver = new IntersectionObserver(

            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "story-visible"
                        );


                        observer.unobserve(entry.target);

                    }

                });

            },

            {
                threshold: 0.08
            }

        );


        revealElements.forEach(function (element) {

            element.classList.add("story-reveal");

            revealObserver.observe(element);

        });

    }


});


/* END OF ABOUT US INTERACTION */

/* ==========================================
   PET PARADISE - WELCOME SCREEN
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the welcome page

    if (document.body.dataset.page !== "welcome") {

        return;

    }


    // Redirect after 2 seconds

    setTimeout(function () {

        window.location.replace("HTML/index.html");

    }, 4500);

});
/* ==========================================
   REGISTER - CREATE ACCOUNT
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Run only on the register page
    if (document.body.dataset.page !== "register") {
        return;
    }

    /* ==========================================
       REGISTER ELEMENTS
    ========================================== */

    const registerForm = document.getElementById("registerForm");

    const fullName = document.getElementById("register-name");
    const email = document.getElementById("register-email");
    const phone = document.getElementById("register-phone");

    const password = document.getElementById("register-password");
    const confirmPassword = document.getElementById("confirm-password");

    const registerResult = document.getElementById("registerResult");
    const registerSubmit = document.getElementById("registerSubmit");

    const toggleButtons = document.querySelectorAll(
        ".auth-toggle-password"
    );

    if (!registerForm) {
        return;
    }

    let isSubmitting = false;

    /* ==========================================
       SHOW & HIDE PASSWORD
    ========================================== */

    toggleButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const targetId = button.dataset.target;
            const targetInput = document.getElementById(targetId);

            if (!targetInput) {
                return;
            }

            const isHidden = targetInput.type === "password";

            targetInput.type = isHidden ? "text" : "password";

            button.textContent = isHidden ? "Hide" : "Show";

            button.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

            button.setAttribute(
                "aria-pressed",
                String(isHidden)
            );

        });

    });

    /* ==========================================
       SHOW RESULT MESSAGE
    ========================================== */

    function showRegisterMessage(message, type) {

        registerResult.textContent = message;

        registerResult.className = "auth-result " + type;

        registerResult.hidden = false;

    }

    /* ==========================================
       CLEAR RESULT MESSAGE
    ========================================== */

    function clearRegisterMessage() {

        registerResult.textContent = "";

        registerResult.className = "auth-result";

        registerResult.hidden = true;

    }

    /* ==========================================
       INVALID FIELD
    ========================================== */

    function markInvalid(field, message) {

        field.classList.add("invalid");

        field.setAttribute("aria-invalid", "true");

        showRegisterMessage(message, "error");

        field.focus();

        return false;

    }

    /* ==========================================
       CLEAR INVALID FIELDS
    ========================================== */

    const registerFields = [
        fullName,
        email,
        phone,
        password,
        confirmPassword
    ];

    registerFields.forEach(function (field) {

        field.addEventListener("input", function () {

            field.classList.remove("invalid");

            field.removeAttribute("aria-invalid");

            clearRegisterMessage();

        });

    });

    /* ==========================================
       VALIDATE REGISTER FORM
    ========================================== */

    function validateRegisterForm() {

        const nameValue = fullName.value.trim();

        const emailValue = email.value.trim();

        const phoneValue = phone.value.trim();

        const passwordValue = password.value;

        const confirmValue = confirmPassword.value;

        registerFields.forEach(function (field) {

            field.classList.remove("invalid");

            field.removeAttribute("aria-invalid");

        });

        clearRegisterMessage();

        // Validate full name

        if (nameValue.length < 3 || nameValue.length > 100) {

            return markInvalid(
                fullName,
                "Please enter a name between 3 and 100 characters."
            );

        }

        // Validate email

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(emailValue)) {

            return markInvalid(
                email,
                "Please enter a valid email address."
            );

        }

        // Validate optional phone number

        if (phoneValue !== "") {

            const phonePattern = /^[+\d\s().-]+$/;

            const phoneDigits = phoneValue.replace(/\D/g, "");

            if (
                !phonePattern.test(phoneValue) ||
                phoneDigits.length < 7 ||
                phoneDigits.length > 15 ||
                phoneValue.length > 20
            ) {

                return markInvalid(
                    phone,
                    "Please enter a valid phone number."
                );

            }

        }

        // Validate password length

        if (passwordValue.length < 8) {

            return markInvalid(
                password,
                "Password must contain at least 8 characters."
            );

        }

        if (
            passwordValue.length > 64 ||
            new TextEncoder().encode(passwordValue).length > 72
        ) {

            return markInvalid(
                password,
                "Password is too long. Please use a shorter password."
            );

        }

        // Confirm password

        if (passwordValue !== confirmValue) {

            return markInvalid(
                confirmPassword,
                "Passwords do not match."
            );

        }

        return true;

    }

    /* ==========================================
       REGISTER FORM SUBMISSION
    ========================================== */

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        if (!validateRegisterForm()) {
            return;
        }

        if (!registerForm.checkValidity()) {

            registerForm.reportValidity();

            return;

        }

        /* Prepare form data */

        const formData = new FormData(registerForm);

        formData.set("full_name", fullName.value.trim());

        formData.set("email", email.value.trim());

        formData.set("phone", phone.value.trim());

        /* Loading state */

        isSubmitting = true;

        registerSubmit.disabled = true;

        registerSubmit.textContent = "Creating your account...";

        try {

            /* Send data to PHP */

            const response = await fetch(registerForm.action, {

                method: "POST",

                body: formData,

                credentials: "same-origin",

                headers: {
                    "Accept": "application/json"
                }

            });

            /* Read PHP response */

            const result = await response.json();

            if (response.ok && result.success === true) {

                showRegisterMessage(
                    result.message || "Your account was created successfully!",
                    "success"
                );

                registerForm.reset();

                /* Reset password visibility */

                toggleButtons.forEach(function (button) {

                    const targetInput = document.getElementById(
                        button.dataset.target
                    );

                    if (targetInput) {
                        targetInput.type = "password";
                    }

                    button.textContent = "Show";

                    button.setAttribute("aria-label", "Show password");

                    button.setAttribute("aria-pressed", "false");

                });

            } else {

                showRegisterMessage(
                    result.message || "Registration failed. Please try again.",
                    "error"
                );

            }

        } catch (error) {

            showRegisterMessage(
                "Unable to complete registration. Please try again later.",
                "error"
            );

        } finally {

            isSubmitting = false;

            registerSubmit.disabled = false;

            registerSubmit.textContent = "Create Account 🐾";

        }

    });

});

/* ==========================================
   END OF REGISTER JAVASCRIPT
========================================== */
/* ==========================================
   LOGIN - USER AUTHENTICATION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    if (document.body.dataset.page !== "login") {
        return;
    }

    const loginForm = document.getElementById("loginForm");
    const email = document.getElementById("login-email");
    const password = document.getElementById("login-password");
    const loginResult = document.getElementById("loginResult");
    const loginSubmit = document.getElementById("loginSubmit");

    const toggleButtons = document.querySelectorAll(
        ".auth-toggle-password"
    );

    if (!loginForm) {
        return;
    }

    let isSubmitting = false;

    /* Show & Hide Password */

    toggleButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const target = document.getElementById(
                button.dataset.target
            );

            if (!target) {
                return;
            }

            const isHidden = target.type === "password";

            target.type = isHidden ? "text" : "password";

            button.textContent = isHidden ? "Hide" : "Show";

            button.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

            button.setAttribute(
                "aria-pressed",
                String(isHidden)
            );

        });

    });

    /* Display Messages */

    function showLoginMessage(message, type) {

        loginResult.textContent = message;

        loginResult.className = "auth-result " + type;

        loginResult.hidden = false;

    }

    /* Clear Errors */

    [email, password].forEach(function (field) {

        field.addEventListener("input", function () {

            field.classList.remove("invalid");

            field.removeAttribute("aria-invalid");

            loginResult.hidden = true;

        });

    });

    /* Mark Invalid Field */

    function markInvalid(field, message) {

        field.classList.add("invalid");

        field.setAttribute("aria-invalid", "true");

        showLoginMessage(message, "error");

        field.focus();

    }

    /* Submit Login Form */

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const emailValue = email.value.trim();

        const passwordValue = password.value;

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        /* Validate Email */

        if (!emailPattern.test(emailValue)) {

            markInvalid(
                email,
                "Please enter a valid email address."
            );

            return;
        }

        /* Validate Password */

        if (passwordValue === "") {

            markInvalid(
                password,
                "Please enter your password."
            );

            return;
        }

        /* Prepare Data */

        const formData = new FormData(loginForm);

        formData.set("email", emailValue);

        isSubmitting = true;

        loginSubmit.disabled = true;

        loginSubmit.textContent = "Signing in...";

        loginResult.hidden = true;

        let loginSucceeded = false;

        try {

            const response = await fetch(loginForm.action, {

                method: "POST",

                body: formData,

                credentials: "same-origin",

                headers: {
                    "Accept": "application/json"
                }

            });

            const result = await response.json();

            if (response.ok && result.success === true) {

                loginSucceeded = true;

                showLoginMessage(
                    result.message,
                    "success"
                );

                loginForm.reset();

                loginSubmit.textContent = "Welcome Back! 🐾";
setTimeout(async function () {

    try {

        const response = await fetch(
            "../Backend/auth/check_session.php",
            {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store"
            }
        );

        const session = await response.json();

        if (
            !response.ok ||
            !session.success ||
            !session.logged_in
        ) {
            throw new Error("Session verification failed.");
        }

        if (session.user?.role === "admin") {

            window.location.replace("admin.html");

        } else {

            window.location.replace("index.html");

        }

    } catch (error) {

        showLoginMessage(
            "Unable to verify your account. Please try again.",
            "error"
        );

        console.error(error);

    }

}, 1500);

            } else {

                showLoginMessage(
                    result.message || "Login failed.",
                    "error"
                );

            }

        } catch (error) {

            showLoginMessage(
                "Unable to sign in. Please try again later.",
                "error"
            );

        } finally {

            if (!loginSucceeded) {

                isSubmitting = false;

                loginSubmit.disabled = false;

                loginSubmit.textContent = "Sign In 🐾";

            }

        }

    });

});

/* ==========================================
   END OF LOGIN JAVASCRIPT
========================================== */
/* ==========================================
   PET PARADISE - GLOBAL ACCOUNT BUTTON
========================================== */
/* ==========================================
   PET PARADISE - GLOBAL ACCOUNT BUTTON
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const tools = document.querySelector("header .tools");

    if (!tools) return;

    let accountButton = document.getElementById("accountButton");

    /* Create account button if missing */

    if (!accountButton) {

        accountButton = document.createElement("a");

        accountButton.id = "accountButton";

        tools.prepend(accountButton);
    }

    accountButton.classList.add("account-button");

    /* Guest account icon */

    const guestIcon = `
        <svg width="20" height="20"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             aria-hidden="true">

            <circle cx="12" cy="8" r="4"></circle>

            <path d="M4 21v-2a8 8 0 0 1 16 0v2"></path>

        </svg>
    `;

    /* Check user session */

    async function updateAccountButton() {

        accountButton.href = "login.html";
        accountButton.title = "Sign In";

        accountButton.setAttribute("aria-label", "Sign In");

        accountButton.classList.remove("logged-in");

        accountButton.innerHTML = guestIcon;

        try {

            const response = await fetch(
                "../Backend/auth/check_session.php",
                {
                    method: "GET",
                    credentials: "same-origin",
                    cache: "no-store",

                    headers: {
                        "Accept": "application/json"
                    }
                }
            );

            const result = await response.json();

            if (
                response.ok &&
                result.logged_in === true &&
                result.user
            ) {

                const fullName =
                    String(result.user.full_name || "").trim();

                accountButton.href = "profile.html";

                accountButton.textContent =
                    fullName.charAt(0).toUpperCase() || "U";

                accountButton.title = fullName || "My Account";

                accountButton.setAttribute(
                    "aria-label",
                    "My Account"
                );

                accountButton.classList.add("logged-in");
            }

        } catch (error) {

            console.error("Account check failed:", error);
        }
    }

    /* Update account on page load */

    updateAccountButton();

    /* Update when returning to a cached page */

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {

            updateAccountButton();
        }
    });

});

/* ==========================================
   END OF GLOBAL ACCOUNT BUTTON
========================================== */
/* ==========================================
   PET PARADISE - USER PROFILE
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    if (document.body.dataset.page !== "profile") {
        return;
    }

    const profileContent =
        document.getElementById("profileContent");

    const profileLoading =
        document.getElementById("profileLoading");

    const profileForm =
        document.getElementById("profileForm");

    const passwordForm =
        document.getElementById("passwordForm");

    const logoutButton =
        document.getElementById("logoutButton");

    const profileResult =
        document.getElementById("profileResult");

    const passwordResult =
        document.getElementById("passwordResult");

    const logoutResult =
        document.getElementById("logoutResult");

    /* ======================================
       DISPLAY MESSAGES
    ====================================== */

    function showMessage(element, message, success) {

        element.textContent = message;

        element.className =
            "profile-result " +
            (success ? "success" : "error");
    }

    /* ======================================
       API REQUEST
    ====================================== */

    async function apiRequest(path, options = {}) {

        const response = await fetch(
            "../Backend/" + path,
            {
                credentials: "same-origin",
                cache: "no-store",
                ...options
            }
        );

        const result = await response.json();

        return {
            response,
            result
        };
    }

    /* ======================================
       LOAD USER PROFILE
    ====================================== */

    async function loadProfile() {

        try {

            const { response, result } =
                await apiRequest("users/profile.php");

            if (response.status === 401) {

                window.location.replace("login.html");

                return;
            }

            if (!response.ok || !result.success) {

                throw new Error(result.message);
            }

            const user = result.user;

            document.getElementById("profileName").value =
                user.full_name;

            document.getElementById("profileEmail").value =
                user.email;

            document.getElementById("profilePhone").value =
                user.phone || "";

            document.getElementById("profileAvatar").textContent =
                user.full_name.charAt(0).toUpperCase();

            document.getElementById("profileWelcome").textContent =
                "Welcome, " + user.full_name + "!";

            document.getElementById("profileRole").textContent =
                user.role === "admin"
                    ? "Administrator"
                    : "Customer Account";

            const accountButton =
                document.getElementById("accountButton");

            if (accountButton) {

                accountButton.textContent =
                    user.full_name.charAt(0).toUpperCase();

                accountButton.title = user.full_name;
                accountButton.href = "profile.html";

                accountButton.classList.add("logged-in");
            }

            profileLoading.hidden = true;
            profileContent.hidden = false;

        } catch (error) {

            profileLoading.textContent =
                "Unable to load your account. Please refresh.";
        }
    }

    /* ======================================
       UPDATE PROFILE
    ====================================== */

    profileForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const button =
            profileForm.querySelector("button[type='submit']");

        button.disabled = true;
        button.textContent = "Saving...";

        try {

            const { response, result } =
                await apiRequest("users/update_profile.php", {
                    method: "POST",
                    body: new FormData(profileForm)
                });

            if (response.status === 401) {

                window.location.replace("login.html");

                return;
            }

            showMessage(
                profileResult,
                result.message,
                response.ok && result.success
            );

            if (response.ok && result.success) {

                document.getElementById(
                    "profileCurrentPassword"
                ).value = "";

                await loadProfile();
            }

        } catch (error) {

            showMessage(
                profileResult,
                "Unable to update your profile.",
                false
            );

        } finally {

            button.disabled = false;
            button.textContent = "Save Changes";
        }

    });

    /* ======================================
       CHANGE PASSWORD
    ====================================== */

    passwordForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmPassword =
            document.getElementById("confirmNewPassword").value;

        if (newPassword !== confirmPassword) {

            showMessage(
                passwordResult,
                "Passwords do not match.",
                false
            );

            return;
        }

        const button =
            passwordForm.querySelector("button[type='submit']");

        button.disabled = true;
        button.textContent = "Updating...";

        try {

            const { response, result } =
                await apiRequest("users/change_password.php", {
                    method: "POST",
                    body: new FormData(passwordForm)
                });

            showMessage(
                passwordResult,
                result.message,
                response.ok && result.success
            );

            if (response.ok && result.success) {

                passwordForm.reset();

                if (result.login_required) {

                    window.location.replace("login.html");
                }
            }

        } catch (error) {

            showMessage(
                passwordResult,
                "Unable to change your password.",
                false
            );

        } finally {

            button.disabled = false;
            button.textContent = "Change Password";
        }

    });

    /* ======================================
       LOGOUT
    ====================================== */

    logoutButton.addEventListener("click", async function () {

        const confirmed = confirm(
            "Are you sure you want to sign out?"
        );

        if (!confirmed) {
            return;
        }

        logoutButton.disabled = true;
        logoutButton.textContent = "Signing out...";

        try {

            const { response, result } =
                await apiRequest("auth/logout.php", {
                    method: "POST"
                });

            if (response.ok && result.success) {

                window.location.replace("login.html");

                return;
            }

            showMessage(
                logoutResult,
                result.message,
                false
            );

        } catch (error) {

            showMessage(
                logoutResult,
                "Unable to sign out. Please try again.",
                false
            );

        } finally {

            logoutButton.disabled = false;
            logoutButton.textContent = "Sign Out";
        }

    });

    /* Refresh after browser back navigation */

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {

            profileContent.hidden = true;

            loadProfile();
        }

    });

    loadProfile();

});
/* ==========================================
   PET PARADISE - ADMIN ACCESS BUTTON
========================================== */

document.addEventListener("DOMContentLoaded", async function () {

    if (document.body.dataset.page !== "profile") return;

    const adminAccess = document.getElementById("adminAccess");

    if (!adminAccess) return;

    adminAccess.hidden = true;

    try {

        const response = await fetch(

            "../Backend/users/profile.php",

            {

                credentials: "same-origin",

                cache: "no-store",

                headers: {
                    "Accept": "application/json"
                }
            }
        );

        if (!response.ok) return;

        const data = await response.json();

        if (

            data.success === true &&

            data.user?.role === "admin"

        ) {

            adminAccess.hidden = false;
        }

    } catch (error) {

        console.error("Admin access:", error);
    }

});