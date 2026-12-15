"use strict";

document.addEventListener("DOMContentLoaded", function () {

    const links = document.querySelectorAll(".entrance-btn");

    let entering = false;

    links.forEach(function (link) {

        link.addEventListener("click", function (event) {

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            if (
                window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches
            ) {
                return;
            }

            event.preventDefault();

            if (entering) return;

            entering = true;

            const destination = link.href;

            document.body.classList.add("entering");

            setTimeout(function () {

                window.location.href = destination;

            }, 850);

        });

    });

    window.addEventListener("pageshow", function () {

        entering = false;

        document.body.classList.remove("entering");

    });

});