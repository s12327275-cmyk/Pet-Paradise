"use strict";

document.addEventListener("DOMContentLoaded", async function () {

    if (document.body.dataset.page !== "adoption") return;

    const form = document.getElementById("adoption-application");
    const select = document.getElementById("animal-name");
    const result = document.getElementById("adopt-result");

    if (!form || !select || !result) return;

    const submit = form.querySelector('[type="submit"]');

    let submitting = false;
    let pets = [];

    function showResult(message, success = false) {

        result.hidden = false;
        result.textContent = message;

        result.classList.toggle("success", success);
        result.classList.toggle("error", !success);

        result.style.color = success ? "#43834B" : "#B33A3A";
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


    /* =====================================
       LOAD ADOPTION PETS
    ===================================== */

    async function loadPets() {

        const data = await request(
            "adoption/get_adoption_pets.php"
        );

        pets = data.pets;

        select.replaceChildren();

        const placeholder = new Option(
            "Choose a pet",
            ""
        );

        placeholder.disabled = true;
        placeholder.selected = true;

        select.appendChild(placeholder);

        pets.forEach(pet => {

            const option = new Option(
                pet.name + " - " + pet.category,
                String(pet.id)
            );

            select.appendChild(option);
        });

        renderPets();
        filterAdoptionPets(
    document.querySelector(".adopt-filter.active")
        ?.dataset.filter || "all"
);

        submit.disabled = pets.length === 0;
    }


    /* =====================================
       DISPLAY PET CARDS
    ===================================== */

    function renderPets() {

        const grid = document.getElementById("adoptionPets");

        if (!grid) return;

        grid.replaceChildren();

        if (pets.length === 0) {

            const empty = document.createElement("p");

            empty.textContent =
                "No pets are currently available for adoption.";

            grid.appendChild(empty);

            return;
        }

        pets.forEach(pet => {

            const card = document.createElement("article");
            card.className = "database-adopt-card";
card.dataset.category =
    pet.category.trim().toLowerCase();
            const image = document.createElement("img");

            image.src = pet.image;
            image.alt = pet.name;
            image.loading = "lazy";

            const info = document.createElement("div");
            info.className = "database-adopt-info";

            const tag = document.createElement("span");
            tag.className = "database-adopt-tag";
            tag.textContent = pet.category;

            const name = document.createElement("h3");
            name.textContent = pet.name;

            const details = document.createElement("p");

            details.textContent =
                (pet.age || "Age unknown") +
                " • " +
                (pet.gender || "Unknown");

            const description = document.createElement("p");

            description.textContent = pet.description || "";

            const button = document.createElement("button");

            button.type = "button";
            button.className = "database-adopt-button";
            button.textContent = "Adopt " + pet.name + " ♡";

            button.addEventListener("click", function () {

                select.value = String(pet.id);

                form.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            });

            info.append(
                tag,
                name,
                details,
                description,
                button
            );

            card.append(image, info);

            grid.appendChild(card);
        });
    }
/* =====================================
   ADOPTION CATEGORY FILTER
===================================== */

const filterButtons =
    document.querySelectorAll(".adopt-filter");

function filterAdoptionPets(category) {

    const cards = document.querySelectorAll(
        "#adoptionPets .database-adopt-card"
    );

    cards.forEach(card => {

        card.hidden =
            category !== "all" &&
            card.dataset.category !== category;

    });

    filterButtons.forEach(button => {

        const active =
            button.dataset.filter === category;

        button.classList.toggle("active", active);

        button.setAttribute("aria-pressed", String(active));

    });
}

filterButtons.forEach(button => {

    button.addEventListener("click", function (event) {

        event.preventDefault();
        event.stopImmediatePropagation();

        filterAdoptionPets(button.dataset.filter);

    }, true);

});

    /* =====================================
       PREFILL CUSTOMER INFORMATION
    ===================================== */

    async function loadUser() {

        try {

            const response = await fetch(
                "../Backend/auth/check_session.php",
                {
                    credentials: "same-origin",
                    cache: "no-store"
                }
            );

            const session = await response.json();

            if (!session.logged_in) return;

            const data = await request("users/profile.php");

            const user = data.user;

            document.getElementById("adopter-name").value =
                user.full_name || "";

            document.getElementById("adopter-email").value =
                user.email || "";

            document.getElementById("adopter-phone").value =
                user.phone || "";

        } catch (error) {

            console.error("Profile loading:", error);
        }
    }


    /* =====================================
       SUBMIT ADOPTION APPLICATION
    ===================================== */

    form.addEventListener("submit", async function (event) {

event.preventDefault();
event.stopImmediatePropagation();
        if (submitting) return;

        if (!form.reportValidity()) return;

        submitting = true;

        submit.disabled = true;

        const originalText = submit.textContent;

        submit.textContent = "Submitting application...";

        result.hidden = true;

        try {

            const original = new FormData(form);
            const fields = new FormData();

            fields.set(
                "full_name",
                original.get("name") || ""
            );

            fields.set(
                "email",
                original.get("email") || ""
            );

            fields.set(
                "phone",
                original.get("phone") || ""
            );

            fields.set(
                "pet_id",
                select.value
            );

            fields.set(
                "home_type",
                original.get("home") || ""
            );

            fields.set(
                "experience",
                original.get("experience") || ""
            );

            fields.set(
                "other_pets",
                original.get("otherPets") || ""
            );

            fields.set(
                "message",
                original.get("message") || ""
            );

            fields.set(
                "agreement",
                original.has("agreement") ? "1" : "0"
            );

            const data = await request(
                "adoption/submit_adoption.php",
                fields
            );

            form.reset();

            showResult(

                data.message +
                " Application #" +
                data.application_id +
                " — Status: Pending.",

                true
            );

        } catch (error) {

            showResult(error.message);

        } finally {

            submitting = false;
            submit.disabled = pets.length === 0;
            submit.textContent = originalText;
        }
    }, true);


    /* =====================================
       INITIALIZE PAGE
    ===================================== */

    submit.disabled = true;

    try {

        await loadPets();

        await loadUser();

    } catch (error) {

        showResult(error.message);
    }

});