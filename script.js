
/* ========================================
   AERO OS — EXPERIENCE ENGINE
   Created by Mikey0000
   ======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const desktop = document.getElementById("desktop");
    const pinnedApps = document.querySelectorAll(".pinned-app");

    if (!desktop) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    /* ========================================
       TASKBAR MAGNIFICATION
       ======================================== */

    document.addEventListener("pointermove", event => {

        if (reducedMotion.matches) return;

        pinnedApps.forEach(app => {

            const rect = app.getBoundingClientRect();

            const centreX = rect.left + rect.width / 2;
            const centreY = rect.top + rect.height / 2;

            const distance = Math.hypot(
                event.clientX - centreX,
                event.clientY - centreY
            );

            const scale = 1 + Math.max(
                0,
                1 - distance / 100
            ) * 0.35;

            app.style.setProperty(
                "--dock-scale",
                scale
            );

        });

    });

    /* ========================================
       INTERACTIVE DESKTOP LIGHTING
       ======================================== */

    const light = document.createElement("div");

    light.className = "aero-cursor-light";

    desktop.prepend(light);

    desktop.addEventListener("pointermove", event => {

        const rect = desktop.getBoundingClientRect();

        light.style.left =
            `${event.clientX - rect.left}px`;

        light.style.top =
            `${event.clientY - rect.top}px`;

    });

    /* ========================================
       FLOATING BUBBLES
       ======================================== */

    const bubbleLayer = document.createElement("div");

    bubbleLayer.className = "aero-bubble-layer";

    desktop.prepend(bubbleLayer);

    function createBubble() {

        if (reducedMotion.matches) return;

        const bubble = document.createElement("div");

        bubble.className = "aero-floating-bubble";

        const size = 15 + Math.random() * 85;
        const duration = 12 + Math.random() * 18;

        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;

        bubble.style.left =
            `${Math.random() * 100}%`;

        bubble.style.animationDuration =
            `${duration}s`;

        bubble.style.setProperty(
            "--bubble-drift",
            `${Math.random() * 160 - 80}px`
        );

        bubbleLayer.appendChild(bubble);

        bubble.addEventListener(
            "animationend",
            () => bubble.remove(),
            { once: true }
        );

        setTimeout(() => bubble.remove(), duration * 1000 + 500);

    }

    for (let i = 0; i < 6; i++) {

        setTimeout(createBubble, i * 800);

    }

    setInterval(() => {

        if (!document.hidden) {
            createBubble();
        }

    }, 2500);

    /* ========================================
       CURSOR BUBBLE EFFECT
       ======================================== */

    let lastBubble = 0;

    desktop.addEventListener("pointermove", event => {

        if (reducedMotion.matches) return;

        if (event.target !== desktop) return;

        const now = Date.now();

        if (now - lastBubble < 150) return;

        lastBubble = now;

        const bubble = document.createElement("div");
        const rect = desktop.getBoundingClientRect();

        bubble.className = "aero-cursor-bubble";

        bubble.style.left =
            `${event.clientX - rect.left}px`;

        bubble.style.top =
            `${event.clientY - rect.top}px`;

        bubbleLayer.appendChild(bubble);

        setTimeout(() => bubble.remove(), 1200);

    });

    /* ========================================
       SYSTEM NOTIFICATIONS
       ======================================== */

    function notify(title, message) {

        const notification = document.createElement("div");

        notification.className = "aero-notification";

        const heading = document.createElement("h3");
        const description = document.createElement("p");

        heading.textContent = title;
        description.textContent = message;

        notification.append(heading, description);

        notification.setAttribute("role", "status");

        desktop.appendChild(notification);

        setTimeout(() => {

            notification.classList.add("leaving");

            setTimeout(() => notification.remove(), 400);

        }, 4000);

    }

    window.aeroNotify = notify;

    /* ========================================
       WELCOME MESSAGE
       ======================================== */

    setTimeout(() => {

        notify(
            "Welcome to AERO OS",
            "A more beautiful digital world awaits."
        );

    }, 1200);

    /* ========================================
       KEYBOARD SHORTCUTS
       ======================================== */

    const shortcuts = {

        "1": "aero-net",
        "2": "explorer",
        "3": "media-player",
        "4": "notepad",
        "5": "settings"

    };

    document.addEventListener("keydown", event => {

        if (!event.altKey || event.ctrlKey || event.metaKey) return;

        const app = shortcuts[event.key];

        if (!app) return;

        const launcher = document.getElementById(
            `${app}-launch`
        );

        if (launcher) {

            event.preventDefault();
            launcher.click();

        }

    });

    console.log(
        "%c AERO OS — Experience Engine Online ",
        "background:#126b83;color:white;padding:10px;"
    );

});
