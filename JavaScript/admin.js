"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const app = document.getElementById("adminApp");
    const loading = document.getElementById("adminLoading");
    const content = document.getElementById("adminContent");
    const title = document.getElementById("adminTitle");
    const search = document.getElementById("adminSearch");
    const addButton = document.getElementById("adminAdd");
    const result = document.getElementById("adminResult");

    const dialog = document.getElementById("adminDialog");
    const dialogTitle = document.getElementById("adminDialogTitle");
    const dialogBody = document.getElementById("adminDialogBody");

    let currentSection = "dashboard";
    let currentRows = [];
    let orderItems = [];
    let categories = [];
    let loadVersion = 0;
    let saving = false;

    const titles = {
        dashboard: "Dashboard Overview",
        pets: "Manage Pets",
        products: "Manage Products",
        users: "Manage Users",
        orders: "Manage Orders",
        adoptions: "Adoption Applications",
        messages: "Contact Messages"
    };

    const columns = {

        pets: [
            ["id", "ID"],
            ["image", "Image"],
            ["name", "Name"],
            ["category", "Category"],
            ["purpose", "Purpose"],
            ["status", "Status"]
        ],

        products: [
            ["id", "ID"],
            ["image", "Image"],
            ["name", "Product"],
            ["category", "Category"],
            ["price", "Price"],
            ["stock", "Stock"],
            ["status", "Status"]
        ],

        users: [
            ["id", "ID"],
            ["full_name", "Name"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["role", "Role"],
            ["created_at", "Joined"]
        ],

        orders: [
            ["id", "Order ID"],
            ["full_name", "Customer"],
            ["city", "City"],
            ["total_amount", "Total"],
            ["payment_status", "Payment"],
            ["status", "Status"]
        ],

        adoptions: [
            ["id", "ID"],
            ["full_name", "Applicant"],
            ["pet_name", "Pet"],
            ["email", "Email"],
            ["status", "Status"]
        ],

        messages: [
            ["id", "ID"],
            ["full_name", "Sender"],
            ["subject", "Subject"],
            ["email", "Email"],
            ["status", "Status"]
        ]
    };


    /* =====================================
       HELPERS
    ===================================== */

    function create(tag, className = "", text = "") {

        const element = document.createElement(tag);

        element.className = className;
        element.textContent = text;

        return element;
    }

    function money(value) {

        return "$" + Number(value).toFixed(2);
    }

    function notify(message, success = true) {

        result.textContent = message;

        result.className = success ? "success" : "error";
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

            throw new Error("Please sign in.");
        }

        if (response.status === 403) {

            app.hidden = true;

            loading.hidden = false;

            loading.textContent =
                "Access denied. Admin privileges required.";

            throw new Error("Access denied.");
        }

        const data = await response.json();

        if (!response.ok || data.success !== true) {

            throw new Error(
                data.message || "Something went wrong."
            );
        }

        return data;
    }

    function openDialog(heading) {

        dialogTitle.textContent = heading;

        dialogBody.replaceChildren();

        if (!dialog.open) {
            dialog.showModal();
        }
    }

    document.getElementById("adminClose")
        .addEventListener("click", function () {

            dialog.close();
        });


    /* =====================================
       TABLE GENERATOR
    ===================================== */

    function makeTable(rows, fields, action = null) {

        const card = create("div", "admin-table-card");

        const scroll = create("div", "admin-table-scroll");

        const table = create("table", "admin-table");

        const thead = create("thead");

        const heading = create("tr");

        fields.forEach(field => {

            heading.appendChild(
                create("th", "", field[1])
            );
        });

        if (action) {

            heading.appendChild(
                create("th", "", "Actions")
            );
        }

        thead.appendChild(heading);

        const tbody = create("tbody");

        rows.forEach(row => {

            const tr = create("tr");

            fields.forEach(([key]) => {

                const td = create("td");

                const value = row[key];

                if (key === "image" && value) {

                    const image = create("img");

                    image.src = value;
                    image.alt = row.name || "Pet";

                    td.appendChild(image);

                } else if (key === "status") {

                    const badge = create(
                        "span",
                        "admin-status",
                        String(value)
                    );

                    if (/^[a-z_]+$/.test(value)) {

                        badge.classList.add(value);
                    }

                    td.appendChild(badge);

                } else if (
                    key === "price" ||
                    key === "total_amount" ||
                    key === "unit_price" ||
                    key === "subtotal"
                ) {

                    td.textContent = money(value);

                } else {

                    td.textContent = value ?? "—";
                }

                tr.appendChild(td);
            });

            if (action) {

                const td = create("td");

                const button = create(
                    "button",
                    "admin-btn",
                    "Manage"
                );

                button.addEventListener("click", () => {

                    action(row);
                });

                td.appendChild(button);

                tr.appendChild(td);
            }

            tbody.appendChild(tr);
        });

        table.append(thead, tbody);

        scroll.appendChild(table);

        card.appendChild(scroll);

        if (rows.length === 0) {

            const empty = create(
                "p",
                "",
                "No records found."
            );

            empty.style.padding = "25px";

            card.appendChild(empty);
        }

        return card;
    }


    /* =====================================
       DASHBOARD
    ===================================== */

    function renderDashboard(data) {

        content.replaceChildren();

        const stats = create("div", "admin-stats");

        const labels = {

            total_pets: "Total Pets",
            available_pets: "Available Pets",
            total_products: "Products",
            total_customers: "Customers",
            total_orders: "Total Orders",
            pending_orders: "Pending Orders",
            total_adoptions: "Adoptions",
            pending_adoptions: "Pending Adoptions",
            total_messages: "Messages",
            unread_messages: "Unread Messages",
            low_stock: "Low Stock Products",
            total_revenue: "Paid Revenue"
        };

        Object.entries(labels).forEach(([key, label]) => {

            const card = create("div", "admin-stat");

            const value = key === "total_revenue"

                ? money(data.statistics[key])

                : String(data.statistics[key]);

            card.append(

                create("p", "", label),

                create("strong", "", value)
            );

            stats.appendChild(card);
        });

        content.appendChild(stats);

        const recent = [

            [
                "Recent Orders",
                data.recent_orders,
                [
                    ["id", "ID"],
                    ["full_name", "Customer"],
                    ["total_amount", "Total"],
                    ["status", "Status"]
                ]
            ],

            [
                "Recent Adoptions",
                data.recent_adoptions,
                [
                    ["id", "ID"],
                    ["full_name", "Applicant"],
                    ["pet_name", "Pet"],
                    ["status", "Status"]
                ]
            ],

            [
                "Recent Messages",
                data.recent_messages,
                [
                    ["id", "ID"],
                    ["full_name", "Sender"],
                    ["subject", "Subject"],
                    ["status", "Status"]
                ]
            ]
        ];

        recent.forEach(([heading, rows, fields]) => {

            const table = makeTable(rows, fields);

            table.prepend(create("h2", "", heading));

            content.appendChild(table);
        });
    }


    /* =====================================
       FORM GENERATOR
    ===================================== */

    function makeForm(fields, onSubmit) {

        const form = create("form", "admin-form");

        fields.forEach(field => {

            const wrapper = create("div", "admin-field");

            const label = create("label", "", field.label);

            label.htmlFor = "admin-field-" + field.name;

            let input;

            if (field.options) {

                input = create("select");

                field.options.forEach(option => {

                    const value = Array.isArray(option)

                        ? option[0]

                        : option;

                    const text = Array.isArray(option)

                        ? option[1]

                        : option;

                    input.appendChild(

                        new Option(text, value)
                    );
                });

            } else if (field.type === "textarea") {

                input = create("textarea");

            } else {

                input = create("input");

                input.type = field.type || "text";
            }

            input.id = label.htmlFor;

            input.name = field.name;

            input.required = field.required !== false;

            if (field.min !== undefined) {
                input.min = field.min;
            }

            if (field.max !== undefined) {
                input.max = field.max;
            }

            if (field.step !== undefined) {
                input.step = field.step;
            }

            input.value = field.value ?? "";

            wrapper.append(label, input);

            form.appendChild(wrapper);
        });

        const message = create("p", "admin-form-result");

        const submit = create(
            "button",
            "admin-btn",
            "Save Changes"
        );

        submit.type = "submit";

        form.append(message, submit);

        form.addEventListener("submit", async event => {

            event.preventDefault();

            if (saving) return;

            saving = true;

            submit.disabled = true;

            submit.textContent = "Saving...";

            message.textContent = "";

            try {

                const data = await onSubmit(
                    new FormData(form)
                );

                dialog.close();

                await loadSection(currentSection);

                notify(data.message);

            } catch (error) {

                message.textContent = error.message;

            } finally {

                saving = false;

                submit.disabled = false;

                submit.textContent = "Save Changes";
            }
        });

        return form;
    }


    /* =====================================
       ADD / EDIT PETS AND PRODUCTS
    ===================================== */

    function editCatalog(section, row = null) {

        const pet = section === "pets";

        const item = row || {};

        openDialog(

            (row ? "Edit " : "Add ") +

            (pet ? "Pet" : "Product")
        );

        const categoryOptions = categories

            .filter(category =>

                category.type === (pet ? "pet" : "product")
            )

            .map(category => [

                String(category.id),

                category.name
            ]);

        const fields = [

            {
                name: "name",
                label: "Name",
                value: item.name
            },

            {
                name: "category_id",
                label: "Category",
                options: categoryOptions,
                value: item.category_id ??
                    categoryOptions[0]?.[0]
            },

            {
                name: "description",
                label: "Description",
                type: "textarea",
                required: false,
                value: item.description
            },

            {
                name: "price",
                label: "Price ($)",
                type: "number",
                min: 0,
                step: 0.01,
                value: item.price ?? 0
            },

            {
                name: "image",
                label: "Image Path (../Images/...)",
                value: item.image
            }
        ];

        if (pet) {

            fields.push(

                {
                    name: "breed",
                    label: "Breed",
                    required: false,
                    value: item.breed
                },

                {
                    name: "age",
                    label: "Age",
                    required: false,
                    value: item.age
                },

                {
                    name: "gender",
                    label: "Gender",
                    options: ["male", "female", "unknown"],
                    value: item.gender || "unknown"
                },

                {
                    name: "purpose",
                    label: "Purpose",
                    options: ["sale", "adoption"],
                    value: item.purpose || "sale"
                },

                {
                    name: "status",
                    label: "Status",
                    options: [
                        "available",
                        "reserved",
                        "sold",
                        "adopted"
                    ],
                    value: item.status || "available"
                }
            );

        } else {

            fields.push(

                {
                    name: "stock",
                    label: "Stock",
                    type: "number",
                    min: 0,
                    step: 1,
                    value: item.stock ?? 0
                },

                {
                    name: "rating",
                    label: "Rating",
                    type: "number",
                    min: 0,
                    max: 5,
                    step: 0.1,
                    value: item.rating ?? 0
                },

                {
                    name: "status",
                    label: "Status",
                    options: ["active", "inactive"],
                    value: item.status || "active"
                }
            );
        }

        const form = makeForm(fields, async data => {

            data.set("action", row ? "update" : "add");

            if (row) {
                data.set("id", row.id);
            }

            return request(

                "admin/manage_" + section + ".php",

                data
            );
        });

        dialogBody.appendChild(form);
    }


    /* =====================================
       DETAILS
    ===================================== */

    function showDetails(row, fields) {

        const details = create("div", "admin-details");

        fields.forEach(([key, label]) => {

            const paragraph = create("p");

            paragraph.append(

                create("strong", "", label + ": "),

                document.createTextNode(
                    String(row[key] ?? "—")
                )
            );

            details.appendChild(paragraph);
        });

        dialogBody.appendChild(details);
    }


    /* =====================================
       MANAGE ORDERS
    ===================================== */

    function manageOrder(row) {

        openDialog("Order #" + row.id);

        showDetails(row, [

            ["full_name", "Customer"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["city", "City"],
            ["address", "Address"],
            ["notes", "Notes"],
            ["status", "Status"],
            ["payment_status", "Payment Status"]
        ]);

        dialogBody.appendChild(

            makeTable(

                orderItems.filter(item =>

                    Number(item.order_id) === Number(row.id)
                ),

                [
                    ["item_name", "Product"],
                    ["quantity", "Qty"],
                    ["subtotal", "Subtotal"]
                ]
            )
        );

        dialogBody.appendChild(

            create(
                "h3",
                "",
                "Total: " + money(row.total_amount)
            )
        );

        const transitions = {

            pending: ["confirmed", "cancelled"],

            confirmed: ["processing", "cancelled"],

            processing: ["shipped", "cancelled"],

            shipped: ["delivered"],

            delivered: [],

            cancelled: []
        };

        const allowed = transitions[row.status] || [];

        if (allowed.length === 0) return;

        const fields = [

            {
                name: "status",
                label: "Update Order Status",
                options: allowed,
                value: allowed[0]
            }
        ];

        if (row.status === "shipped") {

            fields.push({

                name: "payment_status",

                label: "Payment Received?",

                options: ["unpaid", "paid"],

                value: row.payment_status
            });
        }

        dialogBody.appendChild(

            makeForm(fields, async data => {

                data.set("id", row.id);

                if (data.get("status") === "cancelled") {

                    if (!confirm(
                        "Cancel this order and restore stock?"
                    )) {

                        throw new Error("Action cancelled.");
                    }
                }

                return request(
                    "admin/manage_orders.php",
                    data
                );
            })
        );
    }


    /* =====================================
       MANAGE ADOPTIONS
    ===================================== */

    function manageAdoption(row) {

        openDialog("Application #" + row.id);

        showDetails(row, [

            ["pet_name", "Pet"],
            ["full_name", "Applicant"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["home_type", "Home Type"],
            ["experience", "Experience"],
            ["other_pets", "Other Pets"],
            ["message", "Application Message"],
            ["status", "Status"],
            ["admin_notes", "Admin Notes"]
        ]);

        if (row.status !== "pending") return;

        dialogBody.appendChild(

            makeForm([

                {
                    name: "status",
                    label: "Decision",
                    options: [
                        ["approved", "Approve"],
                        ["rejected", "Reject"],
                        ["cancelled", "Cancel"]
                    ],
                    value: "approved"
                },

                {
                    name: "admin_notes",
                    label: "Admin Notes",
                    type: "textarea",
                    required: false
                }

            ], async data => {

                data.set("id", row.id);

                if (!confirm(
                    "Confirm this adoption decision?"
                )) {

                    throw new Error("Action cancelled.");
                }

                return request(
                    "admin/manage_adoptions.php",
                    data
                );
            })
        );
    }


    /* =====================================
       MANAGE MESSAGES
    ===================================== */

    function manageMessage(row) {

        openDialog("Message #" + row.id);

        showDetails(row, [

            ["full_name", "Sender"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["subject", "Subject"],
            ["message", "Message"],
            ["status", "Status"],
            ["created_at", "Date"]
        ]);

        if (row.status === "unread") {

            const read = create(
                "button",
                "admin-btn",
                "Mark as Read"
            );

            read.addEventListener("click", async () => {

                read.disabled = true;

                try {

                    const data = new FormData();

                    data.set("id", row.id);

                    data.set("action", "read");

                    await request(
                        "admin/manage_messages.php",
                        data
                    );

                    dialog.close();

                    await loadSection("messages");

                    notify("Message marked as read.");

                } catch (error) {

                    alert(error.message);

                    read.disabled = false;
                }
            });

            dialogBody.appendChild(read);
        }

        dialogBody.appendChild(

            makeForm([

                {
                    name: "admin_reply",
                    label: "Admin Reply",
                    type: "textarea",
                    value: row.admin_reply
                }

            ], async data => {

                data.set("id", row.id);

                data.set("action", "reply");

                return request(
                    "admin/manage_messages.php",
                    data
                );
            })
        );
    }


    /* =====================================
       OPEN MANAGEMENT DIALOG
    ===================================== */

    function manageRow(row) {

        switch (currentSection) {

            case "pets":

            case "products":

                editCatalog(currentSection, row);

                break;

            case "orders":

                manageOrder(row);

                break;

            case "adoptions":

                manageAdoption(row);

                break;

            case "messages":

                manageMessage(row);

                break;
        }
    }


    /* =====================================
       SEARCH AND TABLE DISPLAY
    ===================================== */

    function renderRows() {

        if (currentSection === "dashboard") return;

        const query = search.value.trim().toLowerCase();

        const rows = currentRows.filter(row =>

            Object.values(row).some(value =>

                String(value ?? "")

                    .toLowerCase()

                    .includes(query)
            )
        );

        content.replaceChildren(

            makeTable(

                rows,

                columns[currentSection],

                currentSection === "users"

                    ? null

                    : manageRow
            )
        );
    }

    search.addEventListener("input", renderRows);


    /* =====================================
       LOAD SECTION
    ===================================== */

    async function loadSection(section) {

        const version = ++loadVersion;

        currentSection = section;

        title.textContent = titles[section];

        search.value = "";

        search.hidden = section === "dashboard";

        addButton.hidden = !["pets", "products"]

            .includes(section);

        addButton.disabled = true;

        document.querySelectorAll("[data-section]")

            .forEach(button => {

                button.classList.toggle(

                    "active",

                    button.dataset.section === section
                );
            });

        content.replaceChildren(

            create("p", "", "Loading records...")
        );

        try {

            if (section === "dashboard") {

                const data = await request(
                    "admin/dashboard.php"
                );

                if (version !== loadVersion) return;

                renderDashboard(data);

            } else {

                const data = await request(

                    "admin/manage_" + section + ".php"
                );

                if (version !== loadVersion) return;

                currentRows = data[section] || [];

                orderItems = data.items || [];

                renderRows();
            }

            addButton.disabled = false;

        } catch (error) {

            if (version !== loadVersion) return;

            content.replaceChildren();

            notify(error.message, false);
        }
    }


    /* =====================================
       NAVIGATION
    ===================================== */

    document.querySelectorAll("[data-section]")

        .forEach(button => {

            button.addEventListener("click", () => {

                notify("");

                loadSection(button.dataset.section);
            });
        });

    addButton.addEventListener("click", () => {

        if (["pets", "products"].includes(currentSection)) {

            editCatalog(currentSection);
        }
    });

    document.getElementById("adminRefresh")

        .addEventListener("click", () => {

            loadSection(currentSection);
        });


    /* =====================================
       LOGOUT
    ===================================== */

    document.getElementById("adminLogout")

        .addEventListener("click", async () => {

            if (!confirm("Sign out of Admin Dashboard?")) {

                return;
            }

            try {

                await request(

                    "auth/logout.php",

                    new FormData()
                );

                window.location.href = "login.html";

            } catch (error) {

                notify(error.message, false);
            }
        });


    /* =====================================
       INITIALIZATION
    ===================================== */

    async function initialize() {

        try {

            const dashboard = await request(
                "admin/dashboard.php"
            );

            const categoryData = await request(
                "categories/get_categories.php"
            );

            categories = categoryData.categories;

            document.getElementById(
                "adminWelcome"
            ).textContent =

                "Welcome back, " +

                dashboard.admin.full_name;

            loading.hidden = true;

            app.hidden = false;

            renderDashboard(dashboard);

        } catch (error) {

            app.hidden = true;

            loading.hidden = false;

            loading.textContent = error.message;
        }
    }

    initialize();

    window.addEventListener("pageshow", event => {

        if (event.persisted) {

            window.location.reload();
        }
    });

});