"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const { body } = document;
    const pageType = body.classList.contains("home-page") ? "home"
        : body.classList.contains("exercise-library-page") ? "library"
        : body.classList.contains("exercise-page") ? "exercise"
        : "content";
    const locale = document.documentElement.lang.toLowerCase();
    body.dataset.pageType = pageType;
    body.dataset.locale = locale;

    initGrowthAnalytics(pageType, locale);
    initNavigation();

    if (pageType === "home") initPreview();
    if (pageType === "library") enhanceLibraryPage(document.querySelector("main"));
    if (pageType === "exercise") initStandardsTabs();
});

function initNavigation() {
    const menus = document.querySelectorAll("[data-dropdown]");
    const closeOutside = (event) => {
        for (const menu of menus) {
            if (menu.open && !menu.contains(event.target)) menu.open = false;
        }
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;

        for (const menu of menus) {
            if (!menu.open) continue;
            menu.open = false;
            menu.querySelector("summary").focus();
        }
    });
    for (const menu of menus) {
        menu.addEventListener("click", (event) => {
            if (event.target.closest("a")) menu.open = false;
        });
    }
}

function initPreview() {
    const phone = document.querySelector("#app-preview");
    const screens = [...phone.querySelectorAll("[data-screen]")];
    const buttons = [...document.querySelectorAll(".screen-options [data-select]")];
    const caption = document.querySelector("#screen-caption");
    const viewer = document.querySelector(".screen-dialog");
    const viewerImage = viewer.querySelector(".enlarged-screen");
    const viewerNav = viewer.querySelector(".lightbox-controls");
    const qr = document.querySelector(".qr-dialog");
    const languageLinks = document.querySelectorAll(".language-picker [data-lang]");
    let index = 0;

    const viewerButtons = buttons.map((button) => {
        const copy = document.createElement("button");
        copy.type = "button";
        copy.setAttribute("aria-label", button.textContent.trim());
        copy.append(button.querySelector("svg").cloneNode(true));
        viewerNav.append(copy);
        return copy;
    });

    function showImage() {
        const image = screens[index].cloneNode();
        image.loading = "eager";
        image.draggable = false;
        viewerImage.replaceChildren(image);
    }

    function select(value) {
        index = (value + screens.length) % screens.length;
        screens.forEach((image, i) => {
            image.hidden = i !== index;
            buttons[i].setAttribute("aria-pressed", String(i === index));
            viewerButtons[i].setAttribute("aria-pressed", String(i === index));
        });
        const current = screens[index];
        const previous = location.hash.slice(1);
        // A shared preview URL and the language switcher follow the selected screen.
        if (current.dataset.screen !== previous && screens.some((image) => image.dataset.screen === previous)) {
            history.replaceState(history.state, "", `#${current.dataset.screen}`);
        }
        for (const link of languageLinks) link.hash = index === 0 ? "" : current.dataset.screen;
        caption.textContent = current.alt;
        if (viewer.open) showImage();
    }

    function fromHash() {
        const id = location.hash.slice(1);
        const match = screens.findIndex((image) => image.dataset.screen === id);
        select(match === -1 ? 0 : match);
    }

    function handleKey(event) {
        const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: screens.length - 1 }[event.key];
        if (next === undefined || event.ctrlKey || event.altKey || event.metaKey) return;
        event.preventDefault();
        select(next);
        (viewer.open ? viewerButtons : buttons)[index].focus({ preventScroll: true });
    }

    for (const group of [buttons, viewerButtons]) {
        group.forEach((button, i) => {
            button.addEventListener("click", () => select(i));
        });
    }
    document.querySelector(".screen-options").addEventListener("keydown", handleKey);
    phone.addEventListener("keydown", handleKey);
    viewer.addEventListener("keydown", handleKey);
    window.addEventListener("hashchange", fromHash);
    fromHash();

    const enlarge = () => {
        showImage();
        viewer.showModal();
        viewerButtons[index].focus({ preventScroll: true });
    };
    attachSwipe(phone, (step) => select(index + step));
    attachSwipe(viewerImage, (step) => select(index + step));
    phone.addEventListener("click", enlarge);
    document.querySelector("[data-zoom]").addEventListener("click", enlarge);
    document.querySelector("[data-show-qr]").addEventListener("click", () => qr.showModal());

    for (const dialog of [qr, viewer]) {
        dialog.addEventListener("click", (event) => {
            if (event.target !== dialog) return;
            const box = dialog.getBoundingClientRect();
            if (event.clientX < box.left || event.clientY < box.top || event.clientX > box.right || event.clientY > box.bottom) dialog.close();
        });
    }
}

// Keep vertical page scrolling, pinch zoom and a normal tap separate from swiping.
function attachSwipe(element, onSwipe) {
    let start = null;
    let swiped = false;
    element.addEventListener("pointerdown", (event) => {
        swiped = false;
        start = null;
        if (!event.isPrimary || event.button !== 0) return;
        element.setPointerCapture(event.pointerId);
        start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    element.addEventListener("pointercancel", () => { start = null; });
    element.addEventListener("pointerup", (event) => {
        if (start?.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        start = null;
        if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        swiped = true;
        onSwipe(dx < 0 ? 1 : -1);
    });
    element.addEventListener("click", (event) => {
        if (!swiped || event.detail === 0) return;
        event.stopImmediatePropagation();
        event.preventDefault();
        swiped = false;
    }, true);
}

function initStandardsTabs() {
    document.querySelectorAll('[data-tab-group="Standards Exercise"]').forEach((group) => {
        const genders = [...group.querySelectorAll(".image-group [data-tab]")];
        const categories = [...group.querySelectorAll(".category-group [data-tab]")];
        const tables = [...group.querySelectorAll(".tab")];
        if (!genders.length || !categories.length || !tables.length) return;

        const active = (items) => items.find((item) => item.classList.contains("is-active")) || items[0];
        function display() {
            const id = `${active(genders).dataset.tab}-${active(categories).dataset.tab}`;
            for (const table of tables) {
                table.hidden = table.id !== id;
                table.classList.toggle("is-active", !table.hidden);
            }
        }

        for (const items of [genders, categories]) {
            items.forEach((item) => {
                const button = item.querySelector("button");
                button.setAttribute("aria-pressed", String(item === active(items)));
                button.addEventListener("click", () => {
                    for (const other of items) {
                        other.classList.toggle("is-active", item === other);
                        other.querySelector("button").setAttribute("aria-pressed", String(item === other));
                    }
                    display();
                });
            });
        }
        display();
    });
}

function initGrowthAnalytics(pageType, locale) {
    if (document.body.dataset.growthAnalyticsReady === "true") {
        return;
    }
    document.body.dataset.growthAnalyticsReady = "true";

    document.addEventListener("click", (event) => {
        const link = event.target.closest('a[data-analytics-link="app-store"], a[href*="//apps.apple.com/"]');
        if (!link) {
            return;
        }

        trackGrowthEvent("app_store_click", {
            placement: link.dataset.analyticsPlacement || inferAppStorePlacement(link),
            locale,
            page_type: pageType,
            exercise_slug: document.querySelector("main[data-exercise-slug]")?.dataset.exerciseSlug || "",
            device_type: getAnalyticsDeviceType()
        });
    });
}

function inferAppStorePlacement(link) {
    if (link.closest("header")) {
        return "header";
    }
    if (link.closest(".strength-level-result")) {
        return "level_result";
    }
    if (link.closest(".exercise-hero")) {
        return "exercise_hero";
    }
    if (link.closest("footer")) {
        return "footer";
    }
    return "content";
}

function getAnalyticsDeviceType() {
    if (window.matchMedia("(max-width: 760px)").matches) {
        return "mobile";
    }
    if (window.matchMedia("(max-width: 1100px)").matches) {
        return "tablet";
    }
    return "desktop";
}

function trackGrowthEvent(name, parameters = {}) {
    if (typeof window.gtag !== "function") {
        return;
    }

    window.gtag("event", name, {
        locale: document.body.dataset.locale,
        page_type: document.body.dataset.pageType,
        ...parameters
    });
}

function enhanceLibraryPage(main) {
    const root = main.matches("[data-exercise-library]") ? main : main.querySelector("[data-exercise-library]");
    if (!root) {
        return null;
    }

    const searchInput = root.querySelector("[data-library-search]");
    const resultNode = root.querySelector("[data-library-results]");
    const emptyNode = root.querySelector("[data-library-empty]");
    const resetButton = root.querySelector("[data-library-reset]");
    const buttons = Array.from(root.querySelectorAll("[data-library-category]"));
    const cards = Array.from(root.querySelectorAll("[data-library-grid] > .exercise-library-item > .card-link")).map((anchor) => {
        const card = anchor.querySelector(".exercise-card");
        const categoryIds = new Set(String(card?.dataset.categoryIds || "").split(/\s+/).filter(Boolean));
        const searchableText = [
            card?.dataset.cardSlug,
            card?.dataset.description,
            card?.dataset.primaryMuscles,
            card?.dataset.tags,
            card?.dataset.aliases,
            anchor.textContent
        ].filter(Boolean).join(" ");

        return {
            anchor,
            item: anchor.closest(".exercise-library-item"),
            categoryIds,
            searchableText: normalizeLibrarySearchText(searchableText)
        };
    });
    const resultTemplate = root.dataset.resultTemplate || "{count}";
    const validCategories = new Set(buttons.map((button) => button.dataset.libraryCategory).filter(Boolean));
    let activeCategory = categoryFromHash(validCategories);
    let searchAnalyticsTimer = 0;

    function applyFilters() {
        const query = normalizeLibrarySearchText(searchInput?.value || "");
        let visibleCount = 0;

        cards.forEach((card) => {
            const matchesCategory = activeCategory === "all" || card.categoryIds.has(activeCategory);
            const matchesQuery = !query || card.searchableText.includes(query);
            const visible = matchesCategory && matchesQuery;
            if (card.item) {
                card.item.hidden = !visible;
            } else {
                card.anchor.hidden = !visible;
            }
            if (visible) {
                visibleCount += 1;
            }
        });

        buttons.forEach((button) => {
            const isActive = button.dataset.libraryCategory === activeCategory;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", isActive ? "true" : "false");
        });

        if (resultNode) {
            resultNode.textContent = resultTemplate.replace("{count}", String(visibleCount));
        }
        if (emptyNode) {
            emptyNode.hidden = visibleCount !== 0;
        }

        return visibleCount;
    }

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.libraryCategory || "all";
            const nextUrl = activeCategory === "all"
                ? `${window.location.pathname}${window.location.search}`
                : `${window.location.pathname}${window.location.search}#${activeCategory}`;
            window.history.replaceState(null, "", nextUrl);
            const visibleCount = applyFilters();
            trackGrowthEvent("exercise_filter", {
                filter_category: activeCategory,
                result_count: visibleCount
            });
        });
    });

    searchInput?.addEventListener("input", () => {
        const visibleCount = applyFilters();
        window.clearTimeout(searchAnalyticsTimer);
        const normalizedQuery = normalizeLibrarySearchText(searchInput.value);
        if (!normalizedQuery) {
            return;
        }
        searchAnalyticsTimer = window.setTimeout(() => {
            trackGrowthEvent("exercise_search", {
                query_length: normalizedQuery.length,
                filter_category: activeCategory,
                result_count: visibleCount
            });
        }, 600);
    });
    searchInput?.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && searchInput.value) {
            searchInput.value = "";
            applyFilters();
        }
    });
    resetButton?.addEventListener("click", () => {
        activeCategory = "all";
        if (searchInput) {
            searchInput.value = "";
        }
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        const visibleCount = applyFilters();
        trackGrowthEvent("exercise_filter_reset", { result_count: visibleCount });
        searchInput?.focus();
    });
    window.addEventListener("hashchange", () => {
        activeCategory = categoryFromHash(validCategories);
        applyFilters();
    });

    applyFilters();
    return { cards, buttons, searchInput, resultNode };
}

function categoryFromHash(validCategories) {
    let value = "";
    try {
        value = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    } catch {
        return "all";
    }
    return validCategories.has(value) ? value : "all";
}

function normalizeLibrarySearchText(value) {
    return String(value || "")
        .normalize("NFKC")
        .toLocaleLowerCase()
        .replace(/[\s\u3000]+/g, "");
}
