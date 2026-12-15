"use strict";

document.addEventListener("DOMContentLoaded", function () {

    if (document.body.dataset.page !== "orders") return;

    const loading = document.getElementById("ordersLoading");
    const list = document.getElementById("ordersList");
    const empty = document.getElementById("ordersEmpty");

    const modal = document.getElementById("modal");
    const modalBody = document.getElementById("modalbody");

    function create(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    function money(value) {

        return "$" + Number(value).toFixed(2);
    }

    function formatStatus(status) {

        const value = String(status || "");

        return value.charAt(0).toUpperCase() +
               value.slice(1);
    }

    async function request(endpoint) {

        const response = await fetch(
            "../Backend/orders/" + endpoint,
            {
                credentials: "same-origin",
                cache: "no-store",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        if (response.status === 401) {

            window.location.href = "login.html";

            throw new Error("Please sign in first.");
        }

        const data = await response.json();

        if (!response.ok || data.success !== true) {

            throw new Error(
                data.message || "Unable to load orders."
            );
        }

        return data;
    }

    async function showOrderDetails(orderId) {

        modalBody.replaceChildren(
            create("p", "", "Loading order details...")
        );

        if (!modal.open) {
            modal.showModal();
        }

        try {

            const data = await request(
                "order_details.php?id=" +
                encodeURIComponent(orderId)
            );

            const order = data.order;

            const container = create(
                "div",
                "order-details"
            );

            container.appendChild(
                create("h2", "", "Order #" + order.id)
            );

            const information = [
                ["Customer", order.full_name],
                ["Email", order.email],
                ["Phone", order.phone],
                ["City", order.city],
                ["Address", order.address],
                ["Status", formatStatus(order.status)],
                ["Payment", "Cash on Delivery"],
                ["Payment Status",
                    formatStatus(order.payment_status)]
            ];

            information.forEach(function (field) {

                const row = create("p", "order-detail-row");

                row.append(
                    create("strong", "", field[0] + ": "),
                    document.createTextNode(field[1] || "")
                );

                container.appendChild(row);
            });

            if (order.notes) {

                container.appendChild(
                    create("p", "", "Notes: " + order.notes)
                );
            }

            container.appendChild(
                create("h3", "", "Order Items")
            );

            data.items.forEach(function (item) {

                const row = create("div", "checkout-item");

                if (item.image) {

                    const image = create("img");

                    image.src = item.image;
                    image.alt = item.item_name;

                    row.appendChild(image);
                }

                const info = create("div");

                info.append(
                    create("h3", "", item.item_name),
                    create(
                        "p",
                        "",
                        item.quantity + " × " +
                        money(item.unit_price)
                    )
                );

                row.append(
                    info,
                    create("strong", "", money(item.subtotal))
                );

                container.appendChild(row);
            });

            container.appendChild(
                create(
                    "h3",
                    "order-detail-total",
                    "Total: " + money(order.total_amount)
                )
            );

            modalBody.replaceChildren(container);

        } catch (error) {

            modalBody.replaceChildren(
                create("p", "purchase-result error", error.message)
            );
        }
    }

    function renderOrder(order) {

        const card = create(
            "article",
            "purchase-card order-card"
        );

        const heading = create("div", "order-card-heading");

        const title = create(
            "h2",
            "",
            "Order #" + order.id
        );

        const status = create(
            "span",
            "order-status",
            formatStatus(order.status)
        );

        const allowedStatuses = [
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (allowedStatuses.includes(order.status)) {

            status.classList.add(order.status);
        }

        heading.append(title, status);

        const date = create(
            "p",
            "order-date",
            order.created_at || ""
        );

        const totalRow = create("div", "purchase-total");

        totalRow.append(
            create("span", "", order.total_items + " items"),
            create("strong", "", money(order.total_amount))
        );

        const payment = create(
            "p",
            "order-payment-text",
            "Cash on Delivery"
        );

        const button = create(
            "button",
            "purchase-btn",
            "View Order Details →"
        );

        button.type = "button";

        button.addEventListener("click", function () {

            showOrderDetails(order.id);
        });

        card.append(
            heading,
            date,
            totalRow,
            payment,
            button
        );

        list.appendChild(card);
    }

    async function loadOrders() {

        try {

            const data = await request("get_orders.php");

            loading.hidden = true;

            list.replaceChildren();

            if (data.orders.length === 0) {

                empty.hidden = false;

                return;
            }

            empty.hidden = true;

            data.orders.forEach(renderOrder);

        } catch (error) {

            loading.hidden = false;

            loading.textContent = error.message;
        }
    }

    loadOrders();

    window.addEventListener("pageshow", function (event) {

        if (event.persisted) {
            loadOrders();
        }

    });

});