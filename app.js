"use strict";

const compactView = window.matchMedia("(max-width: 720px)");

// The trusted page loader can finish on either side of DOMContentLoaded.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage, { once: true });
} else {
    initPage();
}

function initPage() {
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
    if (pageType === "exercise") initExercise();
    if (pageType === "content") initContent();
}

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
    const arrows = document.querySelector(".screen-arrows");
    const steps = [...arrows.querySelectorAll("[data-step]")];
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

    function select(value, method) {
        const was = index;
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
        document.body.dataset.selectedScreen = current.dataset.screen;
        caption.textContent = `${current.alt} (${index + 1} / ${screens.length})`;
        arrows.querySelector("strong").textContent = current.dataset.caption;
        arrows.querySelector("b").textContent = String(index + 1);
        for (const button of steps) {
            button.title = screens[(index + Number(button.dataset.step) + screens.length) % screens.length].dataset.caption;
        }
        if (method && was !== index) {
            trackGrowthEvent("app_screen_change", { screen_id: current.dataset.screen, method });
        }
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
        select(next, "keyboard");
        if (!viewer.open && compactView.matches) return;
        (viewer.open ? viewerButtons : buttons)[index].focus({ preventScroll: true });
    }

    for (const group of [buttons, viewerButtons]) {
        group.forEach((button, i) => {
            button.addEventListener("click", () => select(i, viewer.open ? "zoom" : "tab"));
        });
    }
    for (const step of steps) {
        step.addEventListener("click", () => select(index + Number(step.dataset.step), "arrow"));
    }
    arrows.addEventListener("keydown", handleKey);
    document.querySelector(".screen-options").addEventListener("keydown", handleKey);
    phone.addEventListener("keydown", handleKey);
    viewer.addEventListener("keydown", handleKey);
    window.addEventListener("hashchange", fromHash);
    fromHash();

    document.querySelector(".featured-section").addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link) return;
        const lift = link.pathname.match(/\/(?:kg|lb)_([\w-]+)\.html$/);
        trackGrowthEvent(lift ? "featured_exercise_open" : "home_library_open", {
            exercise_slug: lift?.[1] || "",
            screen_id: screens[index].dataset.screen
        });
    });
    const premium = document.getElementById("premium");
    premium.addEventListener("toggle", () => {
        if (premium.open) trackGrowthEvent("app_premium_open");
    });

    const enlarge = () => {
        showImage();
        viewer.showModal();
        trackGrowthEvent("app_screen_zoom", { screen_id: screens[index].dataset.screen });
        viewerButtons[index].focus({ preventScroll: true });
    };
    attachSwipe(phone, (step) => select(index + step, "swipe"));
    attachSwipe(viewerImage, (step) => select(index + step, "swipe"));
    phone.addEventListener("click", enlarge);
    document.querySelector("[data-zoom]").addEventListener("click", enlarge);
    document.querySelector("[data-show-qr]").addEventListener("click", () => {
        qr.showModal();
        trackGrowthEvent("app_qr_open", { screen_id: screens[index].dataset.screen });
    });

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

function initExercise() {
    const main = document.querySelector("main[data-exercise-slug]");
    const { library, standards } = readNavigation();
    initLibraryReturn(main, library);
    initMotion(main);
    const group = main.querySelector('[data-tab-group="Standards Exercise"]');
    const units = document.querySelector(".header-actions .toggle-buttons");
    const reps = main.dataset.measurementKind === "reps";
    const genders = [...group.querySelectorAll(".image-group [data-tab]")];
    const axes = [...group.querySelectorAll(".category-group [data-tab]")];
    const panels = [...group.querySelectorAll(".tab")];
    const choices = JSON.parse(main.dataset.rowCopy);
    const exercise = main.dataset.exerciseSlug;
    const returning = standards?.exercise === exercise;
    const results = group.closest(".container");
    const selected = (list) => list.find((item) => item.classList.contains("is-active"))?.dataset.tab;

    function choose(items, key) {
        const current = items.find((el) => el.dataset.tab === key) || items[0];
        for (const item of items) {
            item.classList.toggle("is-active", item === current);
            item.querySelector("button").setAttribute("aria-pressed", String(item === current));
        }
    }

    function display() {
        const id = `${selected(genders)}-${selected(axes)}`;
        for (const panel of panels) {
            panel.hidden = panel.id !== id;
            panel.classList.toggle("is-active", !panel.hidden);
        }
        units.hidden = reps && compactView.matches && selected(axes) !== "By bodyweight";
    }

    for (const items of [genders, axes]) {
        choose(items, returning && (items === genders ? standards.gender : standards.axis));
        for (const item of items) {
            item.querySelector("button").addEventListener("click", () => {
                choose(items, item.dataset.tab);
                display();
                trackGrowthEvent("standards_view", { method: items === axes ? "axis" : "group" });
            });
        }
    }
    for (const panel of panels) initTableReader(panel, main.dataset.unit, reps, choices);

    const anchor = units.nextElementSibling;
    const average = main.querySelector(".summary-table");
    const note = average.querySelector(".headline-note");
    const cta = main.querySelector(".exercise-app-cta-band");
    const ctaNext = cta?.nextElementSibling;
    const sections = [results, main.querySelector(".record-cards")?.closest(".container"), main.querySelector("#about-table").closest(".container")].filter(Boolean);
    const headings = [
        [average, main.dataset.averageLabel],
        [results, main.dataset.standardsLabel]
    ].map(([section, short]) => {
        const title = section.querySelector(".section-title");
        return { title, full: title.textContent.trim(), short };
    });
    const openStates = new Map();
    if (returning) openStates.set(results, standards.open);

    function showTarget() {
        if (!location.hash) return;
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
        // On first load Chromium may set :target only after DOMContentLoaded.
        const target = document.getElementById(id);
        const panel = target?.closest(".exercise-disclosure");
        if (!panel && !panels.includes(target)) return;
        if (panel) panel.open = true;
        if (panels.includes(target)) {
            const [gender, axis] = target.id.split("-");
            choose(genders, gender);
            choose(axes, axis);
            display();
        }
        target.scrollIntoView();
    }

    function arrange() {
        const compact = compactView.matches;
        if (compact) {
            if (reps) group.querySelector(".category-group").after(units);
            else note.before(units);
            main.append(cta);
        } else {
            anchor.before(units);
            ctaNext.before(cta);
        }
        display();
        for (const { title, full, short } of headings) title.textContent = compact ? short : full;
        for (const section of sections) {
            const panel = section.querySelector(":scope > .exercise-disclosure");
            if (compact && !panel) {
                const title = section.querySelector(":scope > .section-title");
                if (!title) continue;
                const details = document.createElement("details");
                details.className = "exercise-disclosure";
                const summary = document.createElement("summary");
                summary.append(title);
                details.append(summary, ...section.childNodes);
                details.open = Boolean(openStates.get(section));
                if (section === results) {
                    details.addEventListener("toggle", () => {
                        if (details.open) trackGrowthEvent("standards_open");
                    });
                }
                section.append(details);
            } else if (!compact && panel) {
                openStates.set(section, panel.open);
                const summary = panel.querySelector("summary");
                summary.replaceWith(...summary.childNodes);
                panel.replaceWith(...panel.childNodes);
            }
        }
        showTarget();
    }

    arrange();
    compactView.addEventListener("change", arrange);
    window.addEventListener("hashchange", showTarget);
    units.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link || !sameTab(event)) return;
        if (link.hasAttribute("aria-current")) {
            event.preventDefault();
            return;
        }
        const visible = results.getBoundingClientRect();
        const open = results.querySelector("details.exercise-disclosure")?.open ?? (visible.top < innerHeight && visible.bottom > 0);
        const state = { exercise, open, gender: selected(genders), axis: selected(axes) };
        history.replaceState({ ...history.state, shiba: { library, standards: state } }, "");
        passToNextPage(link.pathname, { library, standards: state });
        trackGrowthEvent("exercise_unit_change", { unit: link.textContent.trim(), in_table: open });
    });
    if (returning && standards.open && !location.hash) {
        requestAnimationFrame(() => {
            results.scrollIntoView({ block: "start" });
            group.querySelector(".category-group .is-active button")?.focus({ preventScroll: true });
        });
    }

    const related = [...main.querySelectorAll(".exercise-cards-container .card-link")];
    trackGrowthEvent("exercise_layout_view", { exercise_slug: exercise });
    related.forEach((link, index) => link.addEventListener("click", (event) => {
        if (library && sameTab(event)) passToNextPage(link.pathname, { library });
        trackGrowthEvent("related_exercise_open", { position: index + 1, exercise_slug: link.querySelector(".exercise-card").dataset.cardSlug });
    }));
    if (window.IntersectionObserver) {
        // These are content milestones, not ad impressions or clicks.
        const reach = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting || entry.intersectionRatio < 0.5) continue;
                trackGrowthEvent("related_exercise_view", { position: related.indexOf(entry.target) + 1, unit: main.dataset.unit });
                reach.unobserve(entry.target);
            }
        }, { threshold: 0.5 });
        for (const index of [0, 5, 6, 11]) if (related[index]) reach.observe(related[index]);
    }
}

function initMotion(main) {
    const hero = main.querySelector(".exercise-hero");
    const heading = hero.querySelector("h1");
    const fit = () => {
        const lines = heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight);
        hero.classList.toggle("wrap-hero", lines > 1.5);
    };
    fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(heading);
    const source = hero.querySelector("[data-motion] source");
    if (!source) return;
    const button = hero.querySelector(".motion-toggle");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let playing;
    function show(moving) {
        playing = moving;
        source.media = moving ? "not all" : "all";
        button.querySelector("[data-play]").hidden = playing;
        button.querySelector("[data-pause]").hidden = !playing;
        const label = button.querySelector(playing ? "[data-pause]" : "[data-play]").textContent.trim();
        button.setAttribute("aria-label", label);
        button.title = label;
        button.hidden = false;
    }
    show(!preference.matches);
    preference.addEventListener("change", () => show(!preference.matches));
    button.addEventListener("click", () => show(!playing));
}

// Only present a single-row view when the six original columns do not fit.
// The original table stays keyboard accessible and supplies every displayed value.
function initTableReader(panel, unit, reps, copy) {
    const area = panel.querySelector(".table-container");
    const box = area.parentElement;
    const table = area.querySelector("table");
    const caption = box.querySelector(".subtitle-standards");
    const weight = panel.id.endsWith("bodyweight");
    area.setAttribute("role", "region");
    area.setAttribute("aria-label", caption.textContent.trim());
    area.addEventListener("scroll", () => area.classList.toggle("shifted", area.scrollLeft > 0), { passive: true });
    let picker, all;
    let selectedRow = "";
    let showAll = false;
    function createPicker() {
        const labels = Array.from(table.tHead.rows[0].cells, (cell) => cell.firstChild.textContent.trim());
        const rows = [...table.tBodies[0].rows];
        picker = document.createElement("div");
        picker.className = "condensed";
        const label = document.createElement("label");
        label.className = "choose-now";
        const select = document.createElement("select");
        select.add(new Option(copy.choose, ""));
        rows.forEach((row, i) => select.add(new Option(`${row.cells[0].textContent} ${weight ? unit : copy.years}`, String(i))));
        label.append(labels[0], select);
        const list = document.createElement("dl");
        list.className = "pick-table";
        list.setAttribute("aria-live", "polite");
        const showSelection = () => {
            list.replaceChildren();
            if (!select.value) return;
            const row = rows[Number(select.value)];
            labels.slice(1).forEach((name, index) => {
                const line = document.createElement("div");
                const term = document.createElement("dt");
                const value = document.createElement("dd");
                const text = row.cells[index + 1].textContent.trim();
                term.textContent = name;
                value.textContent = text === "—" ? text : `${text} ${reps ? copy.reps : unit}`;
                line.append(term, value);
                list.append(line);
            });
        };
        select.value = selectedRow;
        showSelection();
        select.addEventListener("change", () => {
            selectedRow = select.value;
            showSelection();
        });
        picker.append(label, list);
        all = document.createElement("details");
        all.className = "all-table";
        all.open = showAll;
        const summary = document.createElement("summary");
        summary.textContent = copy.all;
        all.append(summary);
        area.before(picker, all);
        all.append(area);
    }

    let measuredWidth = 0;
    function measure() {
        const width = box.clientWidth;
        if (!width || width === measuredWidth) return;
        if (all) {
            showAll = all.open;
            all.before(area);
            picker.remove();
            all.remove();
            all = null;
        }
        if (!area.clientWidth) return;
        measuredWidth = width;
        if (area.scrollWidth > area.clientWidth + 1) {
            area.tabIndex = 0;
            if (compactView.matches) createPicker();
        } else area.removeAttribute("tabindex");
    }
    if (window.ResizeObserver) new ResizeObserver(measure).observe(box);
    else window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    measure();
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
            screen_id: document.body.dataset.selectedScreen,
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

    const exercise = document.querySelector("main[data-exercise-slug]");
    window.gtag("event", name, {
        locale: document.body.dataset.locale,
        page_type: document.body.dataset.pageType,
        device_type: getAnalyticsDeviceType(),
        ...(exercise && {
            unit: exercise.dataset.unit,
            layout_version: exercise.dataset.unit === "kg" ? "related_6" : "no_ads"
        }),
        ...parameters
    });
}

// Pass the return context to a same-tab navigation only. Never put a search,
// weight or age in a URL, event or cross-visit profile.
function passToNextPage(pathname, state) {
    try {
        sessionStorage.setItem("shiba-next", JSON.stringify({ pathname, state, time: Date.now() }));
    } catch { /* Private browsing can block sessionStorage. History still works. */ }
}

// Keep only fields this page understands, even when restoring an old history entry.
function navigationState(state) {
    const restored = {};
    if (state?.library) {
        const { path, query, category, y } = state.library;
        if (path === new URL("exercises.html", location.href).pathname &&
            typeof query === "string" && query.length <= 150 &&
            typeof category === "string" && /^(?:all|[a-z-]{1,48}-section)$/.test(category) &&
            Number.isFinite(y)) {
            restored.library = { path, query, category, y };
        }
    }
    if (state?.standards) {
        const { exercise, open, gender, axis } = state.standards;
        if (typeof exercise === "string" && typeof open === "boolean" &&
            typeof gender === "string" && typeof axis === "string") {
            restored.standards = { exercise, open, gender, axis };
        }
    }
    return restored;
}

function readNavigation() {
    let next;
    try {
        const raw = sessionStorage.getItem("shiba-next");
        sessionStorage.removeItem("shiba-next");
        if (raw && raw.length <= 4096) next = JSON.parse(raw);
    } catch { /* Nothing to restore. */ }
    if (next?.pathname === location.pathname && Number.isFinite(next.time)) {
        const age = Date.now() - next.time;
        const shiba = navigationState(next.state);
        if (age >= 0 && age < 60000 && (shiba.library || shiba.standards)) {
            history.replaceState({ ...history.state, shiba }, "");
            return shiba;
        }
    }
    return navigationState(history.state?.shiba);
}

function sameTab(event) {
    return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}

function normalizeLibrarySearchText(value) {
    return String(value || "").normalize("NFKC").toLowerCase()
        .replace(/[ぁ-ゖ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) + 96))
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
        .replace(/[\s‐‑–—・_./-]+/gu, "");
}

function enhanceLibraryPage(root) {
    const input = root.querySelector("[data-library-search]");
    const grid = root.querySelector("[data-library-grid]");
    const result = root.querySelector("[data-library-results]");
    const empty = root.querySelector("[data-library-empty]");
    const callout = root.querySelector(".exercise-library-app-cta");
    const message = empty.querySelector("p");
    const hint = message.textContent;
    const retry = root.querySelector(".try-category");
    const reset = root.querySelector("[data-library-reset]");
    const toggle = root.querySelector(".filter-toggle");
    const panel = root.querySelector("#library-categories");
    const clear = root.querySelector(".clear-category");
    const find = document.querySelector(".find-more");
    const categories = new Map([...panel.querySelectorAll("[data-library-category]")].map((button) => [button.dataset.libraryCategory, button]));
    const normal = normalizeLibrarySearchText;
    const options = JSON.parse(root.dataset.searchOptions);
    const aliases = new Map(Object.entries(options.aliases).map(([a, b]) => [normal(a), normal(b)]));
    const canonical = (value) => aliases.get(value) || value;
    const equipmentFree = new Map(options.equipmentFree.map((slug, index) => [slug, index]));
    const terms = options.terms.map(normal).sort((a, b) => b.length - a.length);
    const cards = [...grid.children].map((element, index) => {
        const card = element.querySelector(".exercise-card");
        const { cardSlug, categoryIds, tags, aliases, primaryMuscles, description } = card.dataset;
        return {
            element, index, slug: cardSlug,
            name: normal(card.querySelector(".name").textContent),
            key: normal(cardSlug),
            categories: categoryIds.split(" "),
            terms: normal([tags, aliases, primaryMuscles, description].join("|"))
        };
    });
    let category = categoryFromHash();
    let previousOrder = "";
    let searchTimer;
    let pendingSearch;
    let recovering = false;

    function categoryFromHash() {
        const value = location.hash.slice(1);
        return categories.has(value) ? value : "all";
    }

    function showCategories(expanded) {
        toggle.hidden = !compactView.matches;
        panel.hidden = compactView.matches && !expanded;
        toggle.setAttribute("aria-expanded", String(!panel.hidden));
    }

    function updateLocation() {
        const url = new URL(location.href);
        url.hash = category === "all" ? "" : category;
        history.replaceState({ ...history.state, shiba: null }, "", url);
    }

    function score(card, key) {
        if (!key || card.name === key || card.key === key) return 0;
        if (card.name.startsWith(key) || card.key.startsWith(key)) return 1;
        if (card.name.includes(key) || card.key.includes(key)) return 2;
        if (key === "アームカール" && card.categories.includes("arm-section") &&
            card.slug.endsWith("curl") && !card.slug.includes("wrist")) return 2;
        return card.terms.includes(key) ? 3 : Infinity;
    }

    function applyFilters() {
        const raw = input.value.trim();
        const query = normal(raw);
        const gear = terms.find((term) => query.includes(term));
        const key = canonical(gear ? query.replace(gear, "") : query);
        const tokens = raw.split(/\s+/).map((word) => canonical(normal(word))).filter(Boolean);
        const exact = key && cards.some((card) => card.name === key || card.key === key);
        const matches = [];
        let count = 0;

        for (const card of cards) {
            let rank = score(card, key);
            if (exact && rank > 2) rank = Infinity;
            if (!exact && !gear && rank === Infinity && tokens.length > 1 &&
                tokens.every((token) => score(card, token) !== Infinity)) rank = 4;
            if (gear && !equipmentFree.has(card.slug)) rank = Infinity;
            if (rank !== Infinity) matches.push({ card, rank });
            const visible = rank !== Infinity && (category === "all" || card.categories.includes(category));
            card.element.hidden = !visible;
            if (visible) count += 1;
        }
        if (raw !== previousOrder) {
            const order = (card) => gear ? equipmentFree.get(card.slug) : card.index;
            matches.sort((a, b) => a.rank - b.rank || order(a.card) - order(b.card));
            const fragment = document.createDocumentFragment();
            for (const { card } of matches) fragment.append(card.element);
            grid.prepend(fragment);
            previousOrder = raw;
        }

        for (const [id, button] of categories) {
            button.classList.toggle("is-active", id === category);
            button.setAttribute("aria-pressed", String(id === category));
        }
        clear.hidden = category === "all";
        clear.firstElementChild.textContent = categories.get(category).querySelector("span").firstChild.textContent.trim();
        root.toggleAttribute("data-filtered", Boolean(query) || !clear.hidden);
        result.textContent = root.dataset.resultTemplate.replace("{count}", count);
        grid.hidden = !count;
        empty.hidden = Boolean(count);
        callout.hidden = !count;
        if (!count) {
            retry.hidden = !matches.length;
            message.textContent = matches.length ? message.dataset.matchMessage.replace("{count}", matches.length) : hint;
        }
        return count;
    }

    function recordSearch() {
        clearTimeout(searchTimer);
        if (!pendingSearch) return;
        trackGrowthEvent("exercise_search", pendingSearch);
        if (!pendingSearch.result_count) recovering = true;
        pendingSearch = null;
    }

    function selectCategory(id) {
        recordSearch();
        category = id;
        updateLocation();
        showCategories(false);
        const count = applyFilters();
        if (compactView.matches) toggle.focus({ preventScroll: true });
        trackGrowthEvent("exercise_filter", { filter_category: id, result_count: count });
    }

    function clearSearch() {
        recordSearch();
        input.value = "";
        const count = applyFilters();
        input.focus();
        trackGrowthEvent("exercise_filter_reset", { result_count: count });
    }

    showCategories(false);
    compactView.addEventListener("change", () => showCategories(false));
    toggle.addEventListener("click", () => {
        if (panel.hidden) trackGrowthEvent("exercise_filter_open");
        showCategories(panel.hidden);
    });
    for (const [id, button] of categories) button.addEventListener("click", () => selectCategory(id));
    clear.addEventListener("click", () => selectCategory("all"));
    retry.addEventListener("click", () => {
        selectCategory("all");
        grid.querySelector("li:not([hidden]) a")?.focus({ preventScroll: true });
        grid.scrollIntoView({ block: "start" });
    });
    reset.addEventListener("click", clearSearch);
    input.addEventListener("input", (event) => {
        const count = applyFilters();
        clearTimeout(searchTimer);
        const length = normal(input.value).length;
        pendingSearch = length && !event.isComposing ? { query_length: length, filter_category: category, result_count: count } : null;
        if (pendingSearch) searchTimer = setTimeout(recordSearch, 600);
    });
    root.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.isComposing) return;
        if (!panel.hidden && compactView.matches) {
            showCategories(false);
            toggle.focus();
        } else if (event.target === input && input.value) {
            clearSearch();
        } else return;
        event.preventDefault();
    });

    const updateFindButton = () => { find.hidden = scrollY < 420; };
    window.addEventListener("scroll", updateFindButton, { passive: true });
    find.addEventListener("click", () => {
        window.scrollTo(0, 0);
        input.focus({ preventScroll: true });
        trackGrowthEvent("library_search_return");
    });
    grid.addEventListener("click", (event) => {
        const link = event.target.closest("a.card-link");
        if (!link) return;
        recordSearch();
        trackGrowthEvent("library_exercise_open", {
            exercise_slug: link.querySelector(".exercise-card").dataset.cardSlug,
            from_search: Boolean(input.value), after_no_results: recovering, filter_category: category
        });
        if (!sameTab(event)) return;
        const library = { path: location.pathname, query: input.value, category, y: scrollY };
        history.replaceState({ ...history.state, shiba: { library } }, "");
        passToNextPage(link.pathname, { library });
    });
    window.addEventListener("hashchange", () => {
        category = categoryFromHash();
        applyFilters();
    });

    const { library } = readNavigation();
    if (library?.path === location.pathname && categories.has(library.category)) {
        input.value = library.query;
        category = library.category;
        updateLocation();
        requestAnimationFrame(() => window.scrollTo(0, library.y));
    }
    applyFilters();
    updateFindButton();
}

function initLibraryReturn(main, library) {
    const link = main.querySelector('.breadcrumb a[href*="exercises.html"]');
    if (!link || !library || link.origin !== location.origin || link.pathname !== library.path) return;
    link.hash = library.category === "all" ? "" : library.category;
    link.textContent = library.query || library.category !== "all" ? main.dataset.returnResults : main.dataset.returnLibrary;
    link.addEventListener("click", (event) => {
        if (sameTab(event)) passToNextPage(library.path, { library });
        trackGrowthEvent("library_return");
    });
}

function initContent() {
    document.querySelector(".recovery")?.addEventListener("click", (event) => {
        const mail = event.currentTarget.protocol === "mailto:";
        trackGrowthEvent(mail ? "support_mail_open" : "recovery_library_open");
    });
    const toc = document.querySelector(".toc");
    toc?.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link || !sameTab(event)) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        toc.open = false;
        location.hash = link.hash;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
    });
    const copy = document.querySelector(".copy-it");
    if (!copy) return;
    const address = copy.previousElementSibling;
    const message = copy.querySelector("span");
    const initial = message.textContent;
    let timer;
    copy.hidden = false;
    copy.addEventListener("click", async () => {
        clearTimeout(timer);
        try {
            await navigator.clipboard.writeText(address.textContent.trim());
            message.textContent = copy.dataset.copied;
            trackGrowthEvent("support_address_copy", { method: "copy" });
        } catch {
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(address);
            selection.removeAllRanges();
            selection.addRange(range);
            message.textContent = copy.dataset.selected;
            trackGrowthEvent("support_address_copy", { method: "selection" });
        }
        timer = setTimeout(() => { message.textContent = initial; }, 3000);
    });
}
