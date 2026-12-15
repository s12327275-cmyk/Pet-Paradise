"use strict";

document.addEventListener("DOMContentLoaded", function () {

    if (document.body.dataset.page !== "contact") return;

    const form = document.getElementById("contactForm");

    if (!form) return;

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const phoneInput = document.getElementById("contact-phone");
    const subjectInput = document.getElementById("contact-subject");
    const messageInput = document.getElementById("contact-message");

    const counter = document.getElementById("messageCount");
    const result = document.getElementById("contactResult");
    const button = document.getElementById("sendMessage");

    const successDialog = document.getElementById("contact-success");
    const successTitle = document.getElementById("success-title");
    const successText = document.getElementById("success-text");

    let submitting = false;


    /* =====================================
       CHARACTER COUNTER
    ===================================== */

    function updateCounter() {

        if (!counter) return;

        const length = messageInput.value.length;

        const limit = messageInput.maxLength > 0
            ? messageInput.maxLength
            : 500;

        counter.textContent = length + " / " + limit;

        counter.classList.toggle(
            "limit",
            length >= limit * 0.9
        );
    }

    messageInput.addEventListener("input", updateCounter);

    updateCounter();


    /* =====================================
       DISPLAY RESULT
    ===================================== */

    function showResult(message, success = false) {

        result.hidden = false;

        result.textContent = message;

        result.classList.toggle("error", !success);
        result.classList.toggle("success", success);

        result.style.color = success
            ? "#43834B"
            : "#B33A3A";
    }


    /* =====================================
       SUCCESS DIALOG
    ===================================== */

    function showSuccess(message) {

        if (successTitle) {

            successTitle.textContent = "Message Sent!";
        }

        if (successText) {

            successText.textContent = message;
        }

        if (
            successDialog &&
            typeof successDialog.showModal === "function" &&
            !successDialog.open
        ) {

            successDialog.showModal();
        }
    }


    /* =====================================
       SEND CONTACT MESSAGE
    ===================================== */

    form.addEventListener("submit", async function (event) {

event.preventDefault();
event.stopImmediatePropagation();
        if (submitting) return;

        if (!form.reportValidity()) return;

        if (messageInput.value.trim().length < 10) {

            showResult(
                "Please write at least 10 characters."
            );

            messageInput.focus();

            return;
        }

        submitting = true;

        button.disabled = true;

        const originalText = button.textContent;

        button.textContent = "Sending your message...";

        result.hidden = true;

        try {

            const fields = new FormData();

            fields.set("full_name", nameInput.value.trim());

            fields.set("email", emailInput.value.trim());

            fields.set(
                "phone",
                phoneInput ? phoneInput.value.trim() : ""
            );

            fields.set("subject", subjectInput.value.trim());

            fields.set("message", messageInput.value.trim());

            const response = await fetch(

                "../Backend/contact/send_message.php",

                {

                    method: "POST",

                    body: fields,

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

                    data.message || "Unable to send message."
                );
            }

            form.reset();

            updateCounter();

            showResult(data.message, true);

            showSuccess(data.message);

        } catch (error) {

            showResult(error.message);

        } finally {

            submitting = false;

            button.disabled = false;

            button.textContent = originalText;
        }

    }, true);

});