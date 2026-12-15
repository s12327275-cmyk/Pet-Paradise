/* ==========================================
   PET PARADISE - SHOPPING API
========================================== */

"use strict";

window.PetParadiseShopping = {

    async request(endpoint, fields = null) {

        const options = {
            method: fields === null ? "GET" : "POST",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
                "Accept": "application/json"
            }
        };

        if (fields !== null) {

            const formData = new FormData();

            Object.entries(fields).forEach(([key, value]) => {
                formData.append(key, value);
            });

            options.body = formData;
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
    },

    async getFavorites() {

        return this.request(
            "favorites/get_favorites.php"
        );
    },

    async toggleFavorite(type, itemId) {

        return this.request(
            "favorites/toggle_favorite.php",
            {
                type: type,
                item_id: itemId
            }
        );
    },

    async getCart() {

        return this.request(
            "cart/get_cart.php"
        );
    },

    async addToCart(productId, quantity = 1) {

        return this.request(
            "cart/add_to_cart.php",
            {
                product_id: productId,
                quantity: quantity
            }
        );
    },

    async updateCart(cartId, quantity) {

        return this.request(
            "cart/update_cart.php",
            {
                cart_id: cartId,
                quantity: quantity
            }
        );
    },

    async removeFromCart(cartId) {

        return this.request(
            "cart/remove_from_cart.php",
            {
                cart_id: cartId
            }
        );
    }

};