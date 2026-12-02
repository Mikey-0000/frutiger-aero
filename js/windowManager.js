
// ========================================
// AERO OS WINDOW MANAGER
// ========================================

const applications = {};

let highestZIndex = 10;
let activeDrag = null;

// ========================================
// REGISTER APPLICATION
// ========================================

function registerApplication(appID) {

    const app = {

        id: appID,

        icon: document.getElementById(`${appID}-icon`),

        window: document.getElementById(`${appID}-window`),

        launcher: document.getElementById(`${appID}-launch`),

        task: document.getElementById(`${appID}-task`),

        close: document.getElementById(`${appID}-close`),

        minimise: document.getElementById(`${appID}-minimise`),

        maximise: document.getElementById(`${appID}-maximise`),

        previousLeft: "",

        previousTop: "",

        isOpen: false

    };

    if (!app.window) return;

    app.titleBar = app.window.querySelector(
        ".window-titlebar"
    );

    applications[appID] = app;

    // Initially hide application

    app.window.style.display = "none";

    if (app.task) {

        app.task.style.display = "none";

    }

    // Desktop shortcut

    if (app.icon) {

        app.icon.addEventListener("dblclick", () => {

            openApplication(appID);

        });

    }

    // Start menu launcher

    if (app.launcher) {

        app.launcher.addEventListener("click", () => {

            openApplication(appID);

            document.getElementById("start-menu")
                .style.display = "none";

        });

    }

    // Close button

    if (app.close) {

        app.close.addEventListener("click", () => {

            closeApplication(appID);

        });

    }

    // Minimise button

    if (app.minimise) {

        app.minimise.addEventListener("click", () => {

            minimiseApplication(appID);

        });

    }

    // Maximise button

    if (app.maximise) {

        app.maximise.addEventListener("click", () => {

            maximiseApplication(appID);

        });

    }

    // Taskbar button

    if (app.task) {

        app.task.addEventListener("click", () => {

            toggleApplication(appID);

        });

    }

    // Bring window to front

    app.window.addEventListener("mousedown", () => {

        bringToFront(appID);

    });

    // Window dragging

    if (app.titleBar) {

        app.titleBar.addEventListener("mousedown", event => {

            startDragging(event, appID);

        });

        app.titleBar.addEventListener("dblclick", event => {

            if (event.target.closest(".window-controls")) {

                return;

            }

            maximiseApplication(appID);

        });

    }

}

// ========================================
// OPEN APPLICATION
// ========================================

function openApplication(appID) {

    const app = applications[appID];

    if (!app) return;

    app.window.style.display = "flex";

    app.isOpen = true;

    if (app.task) {

        app.task.style.display = "flex";

    }

    bringToFront(appID);

}

// ========================================
// CLOSE APPLICATION
// ========================================

function closeApplication(appID) {

    const app = applications[appID];

    if (!app) return;

    app.window.style.display = "none";

    app.isOpen = false;

    if (app.task) {

        app.task.style.display = "none";

    }

}

// ========================================
// MINIMISE APPLICATION
// ========================================

function minimiseApplication(appID) {

    const app = applications[appID];

    if (!app) return;

    app.window.style.display = "none";

}

// ========================================
// MAXIMISE AND RESTORE
// ========================================

function maximiseApplication(appID) {

    const app = applications[appID];

    if (!app) return;

    if (app.window.classList.contains("maximised")) {

        app.window.classList.remove("maximised");

        app.window.style.left = app.previousLeft;

        app.window.style.top = app.previousTop;

        if (app.maximise) {

            app.maximise.textContent = "□";

        }

    } else {

        app.previousLeft = app.window.style.left;

        app.previousTop = app.window.style.top;

        app.window.style.left = "";

        app.window.style.top = "";

        app.window.classList.add("maximised");

        if (app.maximise) {

            app.maximise.textContent = "❐";

        }

    }

    bringToFront(appID);

}

// ========================================
// TASKBAR TOGGLE
// ========================================

function toggleApplication(appID) {

    const app = applications[appID];

    if (!app) return;

    if (app.window.style.display === "flex") {

        if (
            Number(app.window.style.zIndex) === highestZIndex
        ) {

            minimiseApplication(appID);

        } else {

            bringToFront(appID);

        }

    } else {

        openApplication(appID);

    }

}

// ========================================
// WINDOW FOCUS
// ========================================

function bringToFront(appID) {

    const app = applications[appID];

    if (!app) return;

    // Keep application windows below the taskbar

    if (highestZIndex >= 900) {

        const sortedApps = Object.values(applications)
            .sort((a, b) => {

                return Number(a.window.style.zIndex || 10) -
                    Number(b.window.style.zIndex || 10);

            });

        highestZIndex = 10;

        sortedApps.forEach(application => {

            application.window.style.zIndex =
                ++highestZIndex;

        });

    }

    highestZIndex++;

    app.window.style.zIndex = highestZIndex;

}

// ========================================
// WINDOW DRAGGING
// ========================================

function startDragging(event, appID) {

    const app = applications[appID];

    if (!app) return;

    if (event.button !== 0) return;

    if (event.target.closest(".window-controls")) return;

    if (app.window.classList.contains("maximised")) return;

    const bounds = app.window.getBoundingClientRect();

    activeDrag = {

        app: app,

        offsetX: event.clientX - bounds.left,

        offsetY: event.clientY - bounds.top

    };

    bringToFront(appID);

    // Prevent embedded applications interrupting dragging

    document.querySelectorAll(".app-window iframe")
        .forEach(frame => {

            frame.style.pointerEvents = "none";

        });

    event.preventDefault();

}

// Move window

document.addEventListener("mousemove", event => {

    if (!activeDrag) return;

    if (event.buttons !== 1) {

        stopDragging();

        return;

    }

    const app = activeDrag.app;

    const maxX = Math.max(

        0,

        window.innerWidth - app.window.offsetWidth

    );

    const maxY = Math.max(

        0,

        window.innerHeight - app.window.offsetHeight - 48

    );

    const x = Math.max(

        0,

        Math.min(event.clientX - activeDrag.offsetX, maxX)

    );

    const y = Math.max(

        0,

        Math.min(event.clientY - activeDrag.offsetY, maxY)

    );

    app.window.style.left = `${x}px`;

    app.window.style.top = `${y}px`;

});

// Stop dragging

function stopDragging() {

    activeDrag = null;

    document.querySelectorAll(".app-window iframe")
        .forEach(frame => {

            frame.style.pointerEvents = "";

        });

}

document.addEventListener("mouseup", stopDragging);

window.addEventListener("blur", stopDragging);

// ========================================
// REGISTER AERO OS APPLICATIONS
// ========================================

registerApplication("aero-net");

registerApplication("explorer");
// ========================================
// RECYCLE BIN SHORTCUT
// ========================================

const recycleBinIcon = document.getElementById("recycle-bin-icon");

function openRecycleBin() {

    openApplication("explorer");

    const explorerFrame =
        document.getElementById("explorer-browser");

    function navigateToRecycleBin() {

        explorerFrame.contentWindow.navigateTo("recycle");

    }

    if (
        typeof explorerFrame.contentWindow.navigateTo === "function"
    ) {

        navigateToRecycleBin();

    } else {

        explorerFrame.addEventListener(
            "load",
            navigateToRecycleBin,
            { once: true }
        );

    }

    document.getElementById("start-menu")
        .style.display = "none";

}

recycleBinIcon.addEventListener("dblclick", openRecycleBin);
registerApplication("media-player");
registerApplication("notepad");
registerApplication("settings");
