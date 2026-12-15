"use strict";

/* ==========================================
   PET PARADISE - SHOPPING UI
   FAVORITES, CART AND CHECKOUT
========================================== */

(function () {

    const api = window.PetParadiseShopping;

    if (!api) return;

    let busy = false;


    /* =====================================
       CREATE ELEMENT
    ===================================== */

    function create(tag, className = "", text = "") {

        const element = document.createElement(tag);

        element.className = className;
        element.textContent = text;

        return element;
    }


    /* =====================================
       NOTIFICATION
    ===================================== */

    function notify(message) {

        const toast = document.getElementById("toast");

        if (!toast) {

            alert(message);
            return;
        }

        toast.textContent = message;

        toast.classList.add("show");

        clearTimeout(notify.timer);

        notify.timer = setTimeout(() => {

            toast.classList.remove("show");

        }, 2500);
    }


    /* =====================================
       FORMAT PRICE
    ===================================== */

    function money(value) {

        return "$" + Number(value).toFixed(2);
    }


    /* =====================================
       OPEN MODAL
    ===================================== */

    function openModal(content) {

        const modal = document.getElementById("modal");

        const body = document.getElementById("modalbody");

        if (!modal || !body) return;

        body.replaceChildren(content);

        if (!modal.open) {

            modal.showModal();
        }
    }


    /* =====================================
       CREATE ACTION BUTTON
    ===================================== */

    function makeButton(text, action) {

        const button = create("button", "", text);

        button.type = "button";

        button.addEventListener("click", async () => {

            if (busy) return;

            busy = true;

            button.disabled = true;

            try {

                await action();

            } catch (error) {

                notify(error.message);

            } finally {

                busy = false;

                button.disabled = false;
            }
        });

        return button;
    }


    /* =====================================
       CHECK USER SESSION
    ===================================== */

    async function isLoggedIn() {

        const response = await fetch(

            "../Backend/auth/check_session.php",

            {
                credentials: "same-origin",
                cache: "no-store",

                headers: {
                    "Accept": "application/json"
                }
            }

        );

        if (!response.ok) {

            throw new Error(
                "Unable to check session."
            );
        }

        const data = await response.json();

        return data.logged_in === true;
    }


    /* =====================================
       UPDATE FAVORITE HEARTS
    ===================================== */

    async function refreshFavorites() {

        const data = await api.getFavorites();

        document.querySelectorAll(

            ".pet-card, .product-card"

        ).forEach(card => {

            const type = card.classList.contains("pet-card")

                ? "pet"

                : "product";

            const id = Number(card.dataset.dbId);

            const button = card.querySelector(

                ".favorite-btn, .product-favorite"

            );

            if (!button) return;

            const selected = data.favorites.some(item => {

                const favoriteId = type === "pet"

                    ? item.pet_id

                    : item.product_id;

                return item.type === type &&
                    Number(favoriteId) === id;

            });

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
       UPDATE CART COUNT
    ===================================== */

    async function refreshCartCount() {

        const data = await api.getCart();

        const count = document.getElementById("count");

        if (count) {

            count.textContent = data.total_items;
        }
    }


    /* =====================================
       DISPLAY FAVORITES
    ===================================== */

    async function showFavorites() {

        const data = await api.getFavorites();

        const container = create(
            "div",
            "popup-content"
        );

        container.appendChild(

            create("h2", "", "My Favorites 🤎")

        );


        /* EMPTY FAVORITES */

        if (data.favorites.length === 0) {

            container.appendChild(

                create(
                    "p",
                    "",
                    "Your favorites list is empty."
                )

            );

            openModal(container);

            return;
        }


        /* FAVORITES LIST */

        const list = create("div", "favorite-list");

        data.favorites.forEach(item => {

            const row = create(
                "div",
                "favorite-item"
            );

            const image = create("img");

            image.src = item.image;

            image.alt = item.name;

            const name = create(
                "strong",
                "",
                item.name
            );


            /* REMOVE FAVORITE */

            const remove = makeButton(

                "Remove",

                async () => {

                    const id = item.type === "pet"

                        ? item.pet_id

                        : item.product_id;

                    await api.toggleFavorite(
                        item.type,
                        id
                    );

                    await refreshFavorites();

                    await showFavorites();

                    notify("Removed from favorites.");
                }

            );

            row.append(image, name, remove);

            list.appendChild(row);

        });

        container.appendChild(list);

        openModal(container);
    }


    /* =====================================
       DISPLAY SHOPPING CART
    ===================================== */

    async function showCart() {

        const data = await api.getCart();

        const container = create(
            "div",
            "popup-content"
        );

        container.appendChild(

            create("h2", "", "My Shopping Cart 🛒")

        );


        /* EMPTY SHOPPING CART */

        if (data.items.length === 0) {

            container.appendChild(

                create(
                    "p",
                    "",
                    "Your shopping cart is empty."
                )

            );

            const link = create(
                "a",
                "btn",
                "Explore Shop"
            );

            link.href = "shop.html";

            container.appendChild(link);

            openModal(container);

            return;
        }


        /* SHOPPING CART ITEMS */

        const list = create(
            "div",
            "server-cart-list"
        );

        let canCheckout = true;


        data.items.forEach(item => {

            const row = create(
                "div",
                "server-cart-item"
            );


            /* PRODUCT IMAGE */

            const image = create("img");

            image.src = item.image;

            image.alt = item.name;


            /* PRODUCT INFORMATION */

            const info = create(
                "div",
                "server-cart-info"
            );

            info.appendChild(

                create("strong", "", item.name)

            );

            info.appendChild(

                create("p", "", money(item.price))

            );


            /* PRODUCT QUANTITY */

            const quantity = Number(item.quantity);

            const stock = Number(item.stock);

            const available = item.status === "active";


            /* CHECK PRODUCT AVAILABILITY */

            if (
                !available ||
                !Number.isInteger(quantity) ||
                quantity < 1 ||
                quantity > stock ||
                !Number.isFinite(stock)
            ) {

                canCheckout = false;

                const warning = create(

                    "p",

                    "cart-stock-warning",

                    !available

                        ? "This product is unavailable."

                        : "Please check the available quantity."

                );

                warning.style.color = "#B33A3A";

                info.appendChild(warning);
            }


            /* QUANTITY CONTROLS */

            const controls = create(

                "div",

                "server-cart-controls"

            );


            /* DECREASE QUANTITY */

            const minus = makeButton(

                "−",

                async () => {

                    if (quantity <= 1) {

                        await api.removeFromCart(item.id);

                    } else {

                        await api.updateCart(

                            item.id,

                            quantity - 1

                        );
                    }

                    await refreshCartCount();

                    await showCart();
                }

            );

            minus.setAttribute(
                "aria-label",
                "Decrease quantity"
            );


            /* CURRENT QUANTITY */

            const number = create(

                "span",

                "",

                String(quantity)

            );


            /* INCREASE QUANTITY */

            const plus = makeButton(

                "+",

                async () => {

                    await api.updateCart(

                        item.id,

                        quantity + 1

                    );

                    await refreshCartCount();

                    await showCart();
                }

            );

            plus.setAttribute(
                "aria-label",
                "Increase quantity"
            );

            plus.disabled =

                quantity >= stock ||

                quantity >= 100 ||

                !available;


            controls.append(

                minus,

                number,

                plus

            );


            /* PRODUCT SUBTOTAL */

            const subtotal = create(

                "strong",

                "",

                money(item.subtotal)

            );


            /* REMOVE PRODUCT */

            const remove = makeButton(

                "Remove",

                async () => {

                    await api.removeFromCart(item.id);

                    await refreshCartCount();

                    await showCart();

                    notify("Product removed.");
                }

            );


            /* ADD PRODUCT TO CART DISPLAY */

            info.append(

                controls,

                subtotal,

                remove

            );

            row.append(image, info);

            list.appendChild(row);

        });

        container.appendChild(list);


        /* =====================================
           CART TOTAL
        ===================================== */

        const total = create(

            "div",

            "server-cart-total",

            "Total: " + money(data.total_price)

        );

        container.appendChild(total);


        /* =====================================
           PROCEED TO CHECKOUT
        ===================================== */

        const checkout = create(

            "button",

            "btn",

            "Proceed to Checkout →"

        );

        checkout.type = "button";

        checkout.disabled = !canCheckout;

        checkout.style.width = "100%";

        checkout.style.marginTop = "20px";

        checkout.style.padding = "14px 20px";

        checkout.style.borderRadius = "10px";

        checkout.style.background = "#A87566";

        checkout.style.color = "#FFFDFC";

        checkout.style.border = "none";

        checkout.style.fontWeight = "600";

        checkout.style.cursor = canCheckout

            ? "pointer"

            : "not-allowed";


        if (!canCheckout) {

            checkout.style.opacity = "0.6";

            container.appendChild(

                create(

                    "p",

                    "cart-stock-warning",

                    "Please update unavailable items before checkout."

                )

            );
        }


        /* OPEN CHECKOUT PAGE */

        checkout.addEventListener("click", () => {

            if (busy || !canCheckout) return;

            window.location.href = "checkout.html";

        });

        container.appendChild(checkout);

        openModal(container);
    }


    /* =====================================
       HANDLE SHOPPING BUTTONS
    ===================================== */

    document.addEventListener("click", async event => {

        const button = event.target.closest(

            "#favorites, #cart, .favorite-btn, " +

            ".product-favorite, .add-cart"

        );

        if (!button) return;

        event.preventDefault();

        event.stopImmediatePropagation();

        if (busy || button.disabled) return;

        busy = true;


        try {


            /* REQUIRE LOGIN */

            if (!(await isLoggedIn())) {

                window.location.href = "login.html";

                return;
            }


            /* OPEN FAVORITES */

            if (button.id === "favorites") {

                await showFavorites();


            /* OPEN SHOPPING CART */

            } else if (button.id === "cart") {

                await showCart();


            /* PRODUCT AND PET ACTIONS */

            } else {

                const card = button.closest(

                    ".pet-card, .product-card"

                );

                const id = Number(card?.dataset.dbId);

                if (
                    !Number.isInteger(id) ||
                    id <= 0
                ) {

                    throw new Error(

                        "Item could not be loaded."

                    );
                }


                /* ADD PRODUCT TO CART */

                if (button.matches(".add-cart")) {

                    const result = await api.addToCart(

                        id,

                        1

                    );

                    await refreshCartCount();

                    notify(result.message);


                /* TOGGLE FAVORITE */

                } else {

                    const type = card.classList.contains(

                        "pet-card"

                    )

                        ? "pet"

                        : "product";

                    const result = await api.toggleFavorite(

                        type,

                        id

                    );

                    await refreshFavorites();

                    notify(result.message);
                }
            }


        } catch (error) {

            console.error(error);

            notify(error.message);


        } finally {

            busy = false;
        }

    }, true);


    /* =====================================
       LOAD SAVED SHOPPING DATA
    ===================================== */

    async function initializeShopping() {

        try {


            /* WAIT FOR DATABASE CATALOG */

            if (typeof prepareCatalog === "function") {

                await prepareCatalog();
            }


            /* LOGGED IN USER */

            if (await isLoggedIn()) {

                await refreshFavorites();

                await refreshCartCount();


            /* GUEST USER */

            } else {

                const count = document.getElementById(

                    "count"

                );

                if (count) {

                    count.textContent = "0";
                }

                document.querySelectorAll(

                    ".favorite-btn, .product-favorite"

                ).forEach(button => {

                    button.textContent = "♡";

                    button.classList.remove("selected");

                    button.setAttribute(

                        "aria-pressed",

                        "false"

                    );
                });
            }


        } catch (error) {

            console.error(

                "Shopping initialization:",

                error

            );
        }
    }


    /* =====================================
       INITIALIZE ON PAGE LOAD
    ===================================== */

    window.addEventListener(

        "load",

        initializeShopping

    );


    /* =====================================
       REFRESH WHEN RETURNING TO PAGE
    ===================================== */

    window.addEventListener("pageshow", event => {

        if (event.persisted) {

            initializeShopping();
        }

    });


})();