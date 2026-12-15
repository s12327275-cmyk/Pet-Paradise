"use strict";

document.addEventListener("DOMContentLoaded", function () {

    if (document.body.dataset.page !== "checkout") return;

    const form = document.getElementById("checkoutForm");
    const loading = document.getElementById("checkoutLoading");
    const content = document.getElementById("checkoutContent");
    const itemsContainer = document.getElementById("checkoutItems");
    const total = document.getElementById("checkoutTotal");
    const button = document.getElementById("placeOrderButton");
    const result = document.getElementById("checkoutResult");

    let submitting = false;

    function money(value) {
        return "$" + Number(value).toFixed(2);
    }

    async function request(endpoint, fields = null) {

        const options = {
            method: fields ? "POST" : "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
                "Accept": "application/json"
            }
        };

        if (fields) {
            options.body = fields;
        }

        const response = await fetch(
            "../Backend/" + endpoint,
            options
        );

        if (response.status === 401) {

            window.location.href = "login.html";

            throw new Error("Please sign in first.");
        }

        const data = await response.json();

        if (!response.ok || data.success !== true) {

            throw new Error(
                data.message || "Something went wrong."
            );
        }

        return data;
    }

    function renderCart(cart) {

        itemsContainer.replaceChildren();

        cart.items.forEach(function (item) {

            const row = document.createElement("div");
            row.className = "checkout-item";

            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;

            const info = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = item.name;

            const quantity = document.createElement("p");
            quantity.textContent =
                "Quantity: " + item.quantity;

            const price = document.createElement("strong");
            price.textContent = money(item.subtotal);

            info.append(name, quantity);

            row.append(image, info, price);

            itemsContainer.appendChild(row);
        });

        total.textContent = money(cart.total_price);
    }

    async function loadCheckout() {

        try {

            const profile = await request("users/profile.php");

            const user = profile.user;

            document.getElementById("checkoutName").value =
                user.full_name || "";

            document.getElementById("checkoutEmail").value =
                user.email || "";

            document.getElementById("checkoutPhone").value =
                user.phone || "";

            const cart = await request("cart/get_cart.php");

            if (!Array.isArray(cart.items)) {

                throw new Error("Invalid cart response.");
            }

            if (cart.items.length === 0) {

                loading.textContent =
                    "Your shopping cart is empty.";

                return;
            }

            renderCart(cart);

            loading.hidden = true;
            content.hidden = false;

        } catch (error) {

            loading.textContent = error.message;
        }
    }

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (submitting) return;

        submitting = true;

        button.disabled = true;
        button.textContent = "Placing your order...";

        result.textContent = "";
        result.className = "purchase-result";

        try {

            const data = await request(
                "orders/create_order.php",
                new FormData(form)
            );

            content.hidden = true;

            document.getElementById(
                "checkoutSuccess"
            ).hidden = false;

            document.getElementById(
                "orderSuccessMessage"
            ).textContent =
                "Order #" + data.order_id +
                " has been placed successfully. Total: " +
                money(data.total_amount);

            const count = document.getElementById("count");

            if (count) {
                count.textContent = "0";
            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {

            result.textContent = error.message;
            result.classList.add("error");

            button.disabled = false;
            button.textContent = "Place Order 🐾";

            submitting = false;
        }

    });

    loadCheckout();

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {
            window.location.reload();
        }

    });

});