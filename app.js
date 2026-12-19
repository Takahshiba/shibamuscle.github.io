"use strict";

const compactView = window.matchMedia("(max-width: 720px)");

// The trusted page loader can finish on either side of DOMContentLoaded.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage, { once: true });
} else {
    initPage();
}

function initPage() {
    // The local typefaces can paint while the optional language font loads.
    const font = document.getElementById("locale-font");
    if (font) font.media = "all";
    const { body } = document;
    const pageType = body.classList.contains("home-page") ? "home"
        : body.classList.contains("exercise-library-page") ? "library"
        : body.classList.contains("exercise-page") ? "exercise"
        : "content";
    const locale = document.documentElement.lang.toLowerCase();
    body.dataset.pageType = pageType;
    body.dataset.locale = locale;

    if (pageType === "exercise" && document.querySelector("[data-layout-header]")) {
        // The core exercise, both unit links, tables and related links work
        // even if the optional translated controls couldn't be downloaded.
        if (typeof shibaExerciseLayout === "undefined") return;
        attachExerciseLayout(shibaExerciseLayout);
    }
    initGrowthAnalytics(pageType, locale);
    initNavigation();
    initDialogs();
    initExerciseSearch();
    const estimate = document.querySelector("#estimate");
    if (estimate) initEstimate(estimate);

    if (pageType === "home") initPreview();
    if (pageType === "library") enhanceLibraryPage(document.querySelector("main"));
    if (pageType === "exercise") initExercise();
    if (pageType === "content") initContent();
}

function initNavigation() {
    const menus = document.querySelectorAll("[data-dropdown]");
    for (const picker of document.querySelectorAll(".language-picker")) initLanguages(picker);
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

// Search by native name, site language, browser language or locale code.
// Keep all anchors intact so the menu still works without JavaScript.
function initLanguages(picker) {
    if (location.hash === "#languages") picker.open = true;
    const input = picker.querySelector("input");
    const reset = picker.querySelector(".language-reset");
    if (!input || !reset) return;
    input.closest("label").hidden = false;
    const links = [...picker.querySelectorAll("a[data-lang]")];
    const normalize = value => value.normalize("NFKD").toLowerCase()
        .replace(/[\u0300-\u036f\u064b-\u065f]/g, "").replace(/[\s_()-]/g, "");
    let names;
    function filter() {
        const query = normalize(input.value);
        if (query && !names) {
            const languages = new Set(["en", document.documentElement.lang, navigator.language]);
            const lookups = [];
            if (Intl.DisplayNames) for (const lang of languages) {
                try { lookups.push(new Intl.DisplayNames([lang], { type: "language" })); } catch { /* native names remain */ }
            }
            names = links.map(link => normalize([
                link.textContent, link.lang, link.dataset.lang, link.dataset.storeLocale,
                ...lookups.map(lookup => lookup.of(link.lang))
            ].join("|")));
        }
        const byCode = query && (links.find(link => normalize(link.dataset.lang) === query) ||
            links.find(link => [link.dataset.storeLocale, link.lang].some(code => code && normalize(code) === query)));
        links.forEach((link, i) => {
            const family = query.length === 2 && link.dataset.lang.startsWith(query + "-");
            link.hidden = byCode ? link !== byCode && !family : Boolean(query && !names[i].includes(query));
        });
        reset.hidden = links.some(link => !link.hidden);
        picker.querySelector(".dropdown").scrollTop = 0;
    }
    input.addEventListener("input", filter);
    input.addEventListener("keydown", event => {
        if (event.isComposing) return;
        const first = links.find(link => !link.hidden && link.dataset.lang === input.value.trim().toLowerCase()) ||
            links.find(link => !link.hidden);
        if (event.key === "ArrowDown" && first) { event.preventDefault(); first.focus(); }
        if (event.key === "Enter" && first && input.value.trim()) { event.preventDefault(); first.click(); }
        if (event.key === "Escape" && input.value) {
            event.stopPropagation();
            event.preventDefault();
            input.value = "";
            filter();
        }
    });
    reset.addEventListener("click", () => { input.value = ""; filter(); input.focus(); });
    picker.addEventListener("toggle", () => {
        if (!picker.open) {
            input.value = "";
            filter();
        } else if (matchMedia("(pointer:fine)").matches) input.focus({ preventScroll: true });
    });
}

function initPreview() {
    const phone = document.querySelector("#app-preview");
    const screens = [...phone.querySelectorAll("[data-screen]")];
    const buttons = [...document.querySelectorAll(".screen-options [data-select]")];
    const caption = document.querySelector("#screen-caption");
    const benefit = document.querySelector(".app-benefit");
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
        viewer.querySelector(".enlarged-caption").textContent = image.dataset.caption;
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
        benefit.textContent = current.dataset.benefit;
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
        const step = document.dir === "rtl" ? -1 : 1;
        const next = { ArrowRight: index + step, ArrowLeft: index - step, Home: 0, End: screens.length - 1 }[event.key];
        if (next === undefined || event.ctrlKey || event.altKey || event.metaKey) return;
        event.preventDefault();
        select(next, "keyboard");
        if (viewer.open || buttons.includes(event.target)) {
            (viewer.open ? viewerButtons : buttons)[index].focus({ preventScroll: true });
        }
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

}

function initDialogs() {
    // On phones the keyboard can cover part of a fixed dialog while 100dvh
    // stays unchanged. Keep the result list and calculator scrollable above it.
    const viewport = window.visualViewport;
    function fitKeyboard() {
        const current = document.querySelector(".quick-search[open], .estimate-dialog[open]");
        if (!current || !viewport) return;
        const covered = document.documentElement.clientHeight - viewport.height;
        const keyboard = viewport.scale === 1 && covered > 100;
        current.toggleAttribute("data-keyboard", keyboard);
        if (keyboard) {
            current.style.setProperty("--visible-height", `${viewport.height}px`);
            current.style.setProperty("--visible-top", `${viewport.offsetTop}px`);
        }
    }
    viewport?.addEventListener("resize", fitKeyboard);
    viewport?.addEventListener("scroll", fitKeyboard);
    for (const dialog of document.querySelectorAll("dialog")) {
        dialog.addEventListener("focusin", fitKeyboard);
        dialog.addEventListener("close", () => dialog.removeAttribute("data-keyboard"));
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
        onSwipe((dx < 0 ? 1 : -1) * (document.dir === "rtl" ? -1 : 1));
    });
    element.addEventListener("click", (event) => {
        if (!swiped || event.detail === 0) return;
        event.stopImmediatePropagation();
        event.preventDefault();
        swiped = false;
    }, true);
}

// Exercise slugs are the only persistent data. A failed write must not turn a
// bookmark on, even if the browser allowed a read (e.g. a full storage quota).
function createBookmarks(onChange = () => {}) {
    const key = "shiba-saved-v1";
    const buttons = new Map();
    function read() {
        try {
            const slugs = JSON.parse(localStorage.getItem(key));
            return new Set(Array.isArray(slugs) ? slugs.filter((slug) => typeof slug === "string") : []);
        } catch { return new Set(); }
    }
    let saved = read();
    const toast = document.createElement("div");
    toast.className = "save-notice";
    toast.setAttribute("role", "status");
    document.body.append(toast);
    let timer;
    function notify(text) {
        clearTimeout(timer);
        toast.textContent = text;
        timer = setTimeout(() => { toast.textContent = ""; }, 2300);
    }
    function paint(button, slug) {
        button.setAttribute("aria-pressed", String(saved.has(slug)));
        button.title = saved.has(slug) ? button.dataset.saved : button.dataset.save;
    }
    function sync() {
        saved = read();
        for (const [slug, button] of buttons) paint(button, slug);
        onChange();
    }
    window.addEventListener("pageshow", (event) => { if (event.persisted) sync(); });
    window.addEventListener("storage", (event) => {
        if (event.key === key || event.key === null) sync();
    });
    function register(button, slug, name) {
        if (buttons.has(slug)) return;
        buttons.set(slug, button);
        button.setAttribute("aria-label", `${button.dataset.save} · ${name}`);
        button.hidden = false;
        paint(button, slug);
        button.addEventListener("click", () => {
            const next = read();
            const remove = next.has(slug);
            if (remove) next.delete(slug);
            else next.add(slug);
            try {
                if (next.size) localStorage.setItem(key, JSON.stringify([...next]));
                else localStorage.removeItem(key);
            } catch {
                notify(button.dataset.error);
                return;
            }
            notify(remove ? button.dataset.removed : button.dataset.added);
            sync();
        });
    }
    return { register, has: (slug) => saved.has(slug) };
}

function initEstimate(box) {
    const dialog = box.closest("dialog");
    const trigger = document.querySelector(".estimate-trigger");
    const compare = box.querySelector(".use-estimate");
    const load = box.querySelector("#lift-load");
    const count = box.querySelector("#lift-count");
    const output = box.querySelector("output");
    const suffix = box.querySelector("[data-calc-unit]");
    const units = [...box.querySelectorAll(".calc-units button")];
    const formatter = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 });
    // Decimal keyboards may enter one of the local numeral systems.
    const zeroes = [0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50];
    const number = input => input.value.normalize("NFKC").trim().replace(/[,٫]/, ".").replace(/\p{Nd}/gu, digit => {
        const point = digit.codePointAt(0);
        const zero = zeroes.find(start => point >= start && point < start + 10);
        return zero ? String(point - zero) : digit;
    });
    const warning = (input, invalid) => {
        input.setAttribute("aria-invalid", String(invalid));
        document.getElementById(input.getAttribute("aria-describedby")).hidden = !invalid;
    };
    const label = trigger?.textContent.trim();
    function calculate() {
        const mass = number(load);
        const reps = number(count);
        const validLoad = /^(?:\d+\.?\d*|\.\d+)$/.test(mass) && Number(mass) > 0;
        const validCount = /^\d+$/.test(reps) && Number(reps) >= 1 && Number(reps) <= 12;
        warning(load, Boolean(mass && !validLoad));
        warning(count, Boolean(reps && !validCount));
        // Match the published method. A single lift is its own 1RM.
        const value = Number(reps) === 1 ? Number(mass) : Number(mass) * (1 + Number(reps) / 30);
        const valid = validLoad && validCount;
        output.value = valid ? `${value < 0.1 ? "< " + formatter.format(0.1) : formatter.format(value)} ${suffix.textContent}` : "—";
        if (compare) compare.disabled = !valid;
        if (trigger) {
            trigger.lastChild.textContent = valid ? `${box.querySelector('label[for="estimate-value"]').textContent} ${output.value}` : label;
        }
    }
    // Keep the original input through repeated unit switches to avoid accumulating rounding errors.
    let original;
    load.addEventListener("input", () => { original = null; });
    for (const button of units) button.addEventListener("click", () => {
        const unit = button.textContent;
        if (unit === suffix.textContent) return;
        if (load.value && load.getAttribute("aria-invalid") === "false") {
            original ||= { unit: suffix.textContent, text: number(load) };
            const factor = unit === "kg" ? 0.45359237 : 1 / 0.45359237;
            load.value = unit === original.unit ? original.text : String(Number((original.text * factor).toFixed(2)));
        }
        suffix.textContent = unit;
        for (const item of units) item.setAttribute("aria-pressed", String(item === button));
        calculate();
    });
    box.addEventListener("input", (event) => { if (!event.isComposing) calculate(); });
    box.addEventListener("compositionend", calculate);
    box.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" || event.isComposing || !event.target.matches("input")) return;
        event.preventDefault();
        if (event.target === load) count.focus();
        else if (output.value !== "—" && compare) compare.click();
        else event.target.blur();
    });
    if (dialog) {
        if (typeof dialog.showModal !== "function") return;
        compare?.addEventListener("click", () => {
            dialog.close();
            trigger.focus({ preventScroll: true });
            trigger.closest(".summary-table").scrollIntoView({ block: "nearest" });
        });
        trigger.setAttribute("aria-haspopup", "dialog");
        trigger.addEventListener("click", (event) => {
            if (!sameTab(event)) return;
            event.preventDefault();
            dialog.showModal();
            load.focus();
            load.select();
        });
    }
    box.hidden = false;
    calculate();
}

// Shared strings are generated from the same escaped templates as the
// standalone pages. Never insert a URL, query, stored value or input as HTML.
function attachExerciseLayout(layout) {
    const main = document.querySelector("main[data-exercise-slug]");
    const { unit, exerciseSlug: slug, measurementKind: kind } = main.dataset;
    if (!/^(kg|lb)$/.test(unit) || !/^[a-z0-9-]+$/.test(slug)) return;
    const parts = layout[unit];
    Object.assign(main.dataset, layout.messages);
    const replace = (selector, html) => {
        const node = document.querySelector(selector);
        node.insertAdjacentHTML("beforebegin", html);
        node.remove();
    };
    replace("[data-layout-header]", parts.header.replaceAll("@@SLUG@@", slug));
    replace("[data-layout-footer]", parts.footer);

    main.querySelector(".exercise-hero-cta").insertAdjacentHTML("beforeend", layout.ctaArrow);
    main.querySelector(".exercise-title").insertAdjacentHTML("beforeend", layout.bookmark);
    main.querySelector("[data-motion]")?.insertAdjacentHTML("afterend", layout.motion);
    main.querySelector(".average-section-table").insertAdjacentHTML("beforebegin", layout.compare);
    if (kind === "weight") {
        main.querySelector(".exercise-overview").insertAdjacentHTML("afterend", parts.estimate);
        main.querySelector(".estimate-trigger")?.insertAdjacentHTML("afterbegin", layout.calculatorIcon);
    }
    main.querySelector('[data-tab-group="Standards Exercise"]').insertAdjacentHTML("afterbegin", layout.gender);
    main.querySelector('[data-tab-group="By Weight and Age"]').insertAdjacentHTML("afterbegin", layout.axis);
    if (main.querySelector("[data-layout-levels]")) replace("[data-layout-levels]", layout.levels);
    for (const link of main.querySelectorAll(".card-link")) {
        const key = /^(?:kg|lb)_([a-z0-9-]+)\.html$/.exec(link.getAttribute("href"))?.[1];
        if (!key || !Object.hasOwn(layout.cards, key)) continue;
        const [image, responsive, categories] = layout.cards[key];
        const picture = document.createElement("img");
        picture.alt = "";
        picture.setAttribute("aria-hidden", "true");
        picture.loading = "lazy";
        picture.decoding = "async";
        picture.fetchPriority = "low";
        picture.width = picture.height = 512;
        picture.sizes = "auto, (max-width: 720px) 44vw, (max-width: 1080px) 31vw, 288px";
        picture.srcset = responsive + "-144.webp 144w, " + responsive + "-512.webp 512w";
        picture.src = image;
        const card = document.createElement("div");
        card.className = "exercise-card";
        card.dataset.cardSlug = key;
        const details = document.createElement("div");
        details.className = "exercise-details";
        const title = document.createElement("div");
        title.className = "name";
        title.textContent = link.textContent;
        details.append(title);
        details.insertAdjacentHTML("beforeend", categories[main.dataset.categoryId]);
        card.append(picture, details);
        link.replaceChildren(card);
    }
}

function initExercise() {
    const main = document.querySelector("main[data-exercise-slug]");
    const { library, standards } = readNavigation();
    initLibraryReturn(main, library);
    initMotion(main);
    const exercise = main.dataset.exerciseSlug;
    const returning = standards?.exercise === exercise ? standards : null;
    createBookmarks().register(main.querySelector(".bookmark"), exercise, main.querySelector("h1").textContent.trim());
    const group = main.querySelector('[data-tab-group="Standards Exercise"]');
    const disclosure = group.closest("details");
    const units = main.querySelector(".reading-title .toggle-buttons");
    const reps = main.dataset.measurementKind === "reps";
    const genders = [...group.querySelectorAll(".image-group [data-tab]")];
    const axes = [...group.querySelectorAll(".category-group [data-tab]")];
    const panels = [...group.querySelectorAll(".tab")];
    const summary = main.querySelector(".summary-table");
    const cta = main.querySelector(".exercise-app-cta-band");
    const selected = (list) => list.find((item) => item.classList.contains("is-active")).dataset.tab;
    const extraUnits = units.cloneNode(true);
    group.querySelector(".category-group").after(extraUnits);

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
        extraUnits.hidden = reps && selected(axes) === "By Age";
        units.hidden = reps && summary.dataset.view !== "By bodyweight";
    }

    for (const items of [genders, axes]) {
        choose(items, items === genders ? returning?.gender : returning?.axis);
        for (const item of items) {
            item.querySelector("button").addEventListener("click", () => {
                choose(items, item.dataset.tab);
                display();
                trackGrowthEvent("standards_view", { method: items === axes ? "axis" : "group" });
            });
        }
    }
    for (const panel of panels) initFullTable(panel);
    const comparison = initComparison(main, summary, returning, (axis) => {
        if (axis !== "average") choose(axes, axis);
        display();
    });
    // The full table may be on a different axis from the quick comparison.
    // Restore both independently, synchronizing only a new user selection.
    display();

    function showTarget() {
        if (!location.hash) return;
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
        const target = document.getElementById(id);
        const details = target?.closest(".exercise-disclosure");
        if (!details) return;
        details.open = true;
        if (panels.includes(target)) {
            const [gender, axis] = target.id.split("-");
            choose(genders, gender);
            choose(axes, axis);
            display();
        }
        target.scrollIntoView();
    }

    const ctaAnchor = cta.nextElementSibling;
    function arrange() {
        if (compactView.matches) main.append(cta);
        else ctaAnchor.before(cta);
    }
    arrange();
    compactView.addEventListener("change", arrange);
    if (returning?.open) disclosure.open = true;
    disclosure.addEventListener("toggle", () => {
        if (disclosure.open) trackGrowthEvent("standards_open");
    });
    showTarget();
    window.addEventListener("hashchange", showTarget);
    function switchUnit(event) {
        const link = event.target.closest("a");
        if (!link || !sameTab(event)) return;
        if (link.hasAttribute("aria-current")) {
            event.preventDefault();
            return;
        }
        const state = {
            exercise, open: disclosure.open, gender: selected(genders), axis: selected(axes),
            view: summary.dataset.view, full: event.currentTarget === extraUnits,
            row: comparison.selection()
        };
        // The chosen reference row travels only to the requested sibling page.
        passToNextPage(link.pathname, { library, standards: state });
        trackGrowthEvent("exercise_unit_change", { unit: link.textContent.trim(), in_table: state.full });
    }
    units.addEventListener("click", switchUnit);
    extraUnits.addEventListener("click", switchUnit);
    if (returning && !location.hash) {
        requestAnimationFrame(() => {
            const target = returning.full ? disclosure : summary;
            if (returning.full || compactView.matches) target.scrollIntoView({ block: "start" });
            target.querySelector('.toggle-buttons [aria-current]')?.focus({ preventScroll: true });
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

// The compact view is a transposition of two original rows. Match the printed
// row key (never its index): the available bodyweights can differ by sex.
function initComparison(main, summary, returning, changed) {
    const { unit } = main.dataset;
    const copy = JSON.parse(main.dataset.rowCopy);
    const isReps = main.dataset.measurementKind === "reps";
    const tabs = summary.querySelector(".compare-tabs");
    const views = [...tabs.querySelectorAll("button")];
    const picker = summary.querySelector(".compare-picker");
    const select = picker.querySelector("select");
    const steppers = [...picker.querySelectorAll("button")];
    const average = summary.querySelector("table");
    const example = summary.querySelector(".example");
    const table = average.cloneNode(true);
    const notice = document.createElement("p");
    notice.className = "data-source-note compare-notice";
    const live = document.createElement("span");
    live.className = "sr-only";
    live.setAttribute("role", "status");
    live.setAttribute("aria-atomic", "true");
    average.after(table, notice, live);
    const sources = new Map();
    for (const panel of main.querySelectorAll(".tab")) {
        const rows = new Map();
        for (const row of panel.querySelector("tbody").rows) rows.set(Number(row.cells[0].textContent), row);
        sources.set(panel.id, { rows, note: panel.querySelector(".data-source-note")?.textContent });
    }
    const choices = { "By bodyweight": unit === "kg" ? 70 : 150, "By Age": 30 };
    // Keep the original reference through a round trip, even where the two
    // tables have different steps. Choosing a new row replaces the reference.
    let reference = returning?.row?.view === "By bodyweight" ? returning.row : null;
    let marked = [];
    function clearMarks() {
        for (const row of marked) row.removeAttribute("aria-current");
        marked = [];
    }
    const format = (value, suffix) => {
        if (value === "—") return value;
        const space = /^[\u3000-\u9fff\uac00-\ud7a3]/.test(suffix) ? "" : " ";
        return value + space + suffix;
    };
    function paint() {
        const view = summary.dataset.view;
        const key = Number(select.value);
        choices[view] = key;
        const notes = new Set();
        clearMarks();
        if (view === "By bodyweight" && reference && reference.unit !== unit) {
            notes.add(copy.closest.replace("{from}", format(reference.value, reference.unit)));
        }
        ["Male", "Female"].forEach((gender, column) => {
            const source = sources.get(gender + "-" + view);
            const row = source.rows.get(key);
            if (row) {
                row.setAttribute("aria-current", "true");
                marked.push(row);
            }
            if (!row) notes.add(copy.missing);
            if (row && source.note) notes.add(source.note);
            [...table.tBodies[0].rows].forEach((line, i) => {
                const text = row?.cells[i + 1].textContent.trim() || "—";
                const reps = copy.single && (text === "1" || text === "< 1") ? copy.single : copy.reps;
                line.cells[column + 1].textContent = format(text, isReps ? reps : unit);
            });
        });
        notice.textContent = [...notes].join(" ");
        notice.hidden = !notes.size;
        steppers[0].disabled = select.selectedIndex <= 0;
        steppers[1].disabled = select.selectedIndex === select.length - 1;
        const selection = select.selectedOptions[0].textContent;
        if (example) example.hidden = view !== "By bodyweight" || key !== 70;
        const label = picker.querySelector("label").textContent + " " + selection;
        table.setAttribute("aria-label", label);
        const middle = [...table.tBodies[0].rows[2].cells];
        live.textContent = [label, middle[0].textContent, ...middle.slice(1).map((cell, i) =>
            table.tHead.rows[0].cells[i + 1].textContent + " " + cell.textContent)].join(" · ");
    }
    function show(view, row) {
        const overall = view === "average";
        summary.dataset.view = view;
        for (const button of views) button.setAttribute("aria-pressed", String(button.dataset.view === view));
        average.hidden = !overall;
        if (example) example.hidden = true;
        picker.hidden = table.hidden = overall;
        notice.hidden = true;
        if (!overall) {
            const keys = [...new Set(["Male", "Female"].flatMap((gender) =>
                [...sources.get(gender + "-" + view).rows.keys()]))].sort((a, b) => a - b);
            const suffix = view === "By Age" ? copy.years : unit;
            const label = views.find((button) => button.dataset.view === view).textContent;
            picker.querySelector("label").textContent = label;
            select.replaceChildren(...keys.map((value) => new Option(format(value, suffix), value)));
            let target = choices[view];
            if (row && row.view === view) {
                // Switching units can change the available steps. Select a real
                // row and always show its actual weight, never interpolate cells.
                target = view === "By Age" || row.unit === unit ? row.value
                    : row.value * (unit === "kg" ? 0.45359237 : 1 / 0.45359237);
            }
            select.value = String(keys.reduce((a, b) => Math.abs(a - target) <= Math.abs(b - target) ? a : b));
            paint();
        } else {
            clearMarks();
            live.textContent = "";
        }
    }
    function chooseRow() {
        if (summary.dataset.view === "By bodyweight") reference = null;
        paint();
    }
    select.addEventListener("change", chooseRow);
    for (const button of steppers) button.addEventListener("click", () => {
        select.selectedIndex += Number(button.dataset.offset);
        chooseRow();
    });
    for (const button of views) button.addEventListener("click", () => {
        show(button.dataset.view);
        changed(button.dataset.view);
        trackGrowthEvent("standards_view", { method: "compact" });
    });
    tabs.hidden = false;
    show(views.some((button) => button.dataset.view === returning?.view) ? returning.view : "average", returning?.row);
    return {
        selection() {
            const view = summary.dataset.view;
            if (view === "By bodyweight" && reference) return reference;
            return view === "average" ? null : { view, value: choices[view], unit };
        }
    };
}

function initFullTable(panel) {
    const area = panel.querySelector(".table-container");
    area.setAttribute("role", "region");
    area.setAttribute("aria-label", panel.querySelector(".subtitle-standards").textContent.trim());
    area.addEventListener("scroll", () => area.classList.toggle("shifted", Math.abs(area.scrollLeft) > 0), { passive: true });
    function measure() {
        if (area.scrollWidth > area.clientWidth + 1) area.tabIndex = 0;
        else area.removeAttribute("tabindex");
    }
    if (window.ResizeObserver) new ResizeObserver(measure).observe(area);
    else window.addEventListener("resize", measure);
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
    const validSlug = (value) => typeof value === "string" && /^[a-z0-9-]{1,128}$/.test(value);
    const axes = ["By bodyweight", "By Age"];
    if (state?.library) {
        const { path, query, category, y, noEquipment, savedOnly, limit, slug } = state.library;
        if (path === new URL("exercises.html", location.href).pathname &&
            typeof query === "string" && query.length <= 150 &&
            typeof category === "string" && /^(?:all|[a-z-]{1,48}-section)$/.test(category) &&
            Number.isFinite(y)) {
            restored.library = { path, query, category, y };
            if (noEquipment === true) restored.library.noEquipment = true;
            if (savedOnly === true) restored.library.savedOnly = true;
            if (Number.isSafeInteger(limit) && limit > 0) restored.library.limit = limit;
            if (validSlug(slug)) restored.library.slug = slug;
        }
    }
    if (state?.standards) {
        const { exercise, open, gender, axis, view, row, full } = state.standards;
        if (validSlug(exercise) && typeof open === "boolean" &&
            ["Male", "Female"].includes(gender) && axes.includes(axis)) {
            restored.standards = { exercise, open, gender, axis };
            if (view === "average" || axes.includes(view)) restored.standards.view = view;
            if (full === true) restored.standards.full = true;
            if (axes.includes(view) && row?.view === view && ["kg", "lb"].includes(row.unit) &&
                Number.isFinite(row.value) && row.value > 0) {
                restored.standards.row = { view, unit: row.unit, value: row.value };
            }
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
        .replace(/[’‘ʼ']/g, "").replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/ø/g, "o")
        .replace(/ي/g, "ی").replace(/ك/g, "ک")
        .replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ς/g, "σ").replace(/đ/g, "d").replace(/ł/g, "l")
        .replace(/[\u0640\u064b-\u065f\u200c\u200d]/g, "").replace(/[أإآ]/g, "ا")
        .replace(/[ぁ-ゖ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) + 96))
        .replace(/マシーン/g, "マシン").replace(/(?:ロウ|ローイング)$/g, "ロー")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
        .replace(/[\s‐‑–—・_./-]+/gu, "");
}

// Both surfaces rank the same catalog. Keep name matches ahead of muscle tags,
// with support for local aliases, kana, spaces and accent-insensitive queries.
function makeSearch(options, items) {
    const normal = normalizeLibrarySearchText;
    // Prefer the letters the user typed before trying an accent-free match.
    // In Vietnamese “tạ đơn” and “tạ đòn” describe different equipment.
    const precise = value => value.normalize("NFKC").toLowerCase().replace(/\s+/gu, " ").trim();
    const aliases = new Map(Object.entries(options.aliases).map(([a, b]) => [normal(a), normal(b)]));
    const canonical = (value) => aliases.get(value) || value;
    const free = new Map(options.equipmentFree.map((slug, index) => [slug, index]));
    const gearTerms = options.terms.map(normal).sort((a, b) => b.length - a.length);
    const index = items.map((item, order) => ({
        item, order, precise: precise(item.name), name: normal(item.name), slug: normal(item.slug),
        terms: normal(item.terms + "|" + (options.extraTerms?.[item.slug] || ""))
    }));
    function score(row, key) {
        if (!key || row.name === key || row.slug === key) return 0;
        if (row.name.startsWith(key) || row.slug.startsWith(key)) return 1;
        if (row.name.includes(key) || row.slug.includes(key)) return 2;
        return row.terms.includes(key) ? 3 : Infinity;
    }
    return function search(raw, noEquipment = false) {
        const query = normal(raw);
        const typed = precise(raw);
        const exactName = typed && index.some(row => row.precise === typed);
        const gear = !exactName && gearTerms.find((term) => query.includes(term));
        const key = canonical(gear ? query.replace(gear, "") : query);
        const tokens = raw.trim().split(/\s+/).map((word) => canonical(normal(word))).filter(Boolean);
        const exact = key && index.some((row) => row.name === key || row.slug === key);
        const matches = [];
        for (const row of index) {
            if ((gear || noEquipment) && !free.has(row.item.slug)) continue;
            let rank = score(row, key);
            if (typed && row.precise === typed) rank = -1;
            else if (rank === 1 || rank === 2) rank -= row.precise.includes(typed) ? 0.5 : 0;
            if (exact && rank > 2) continue;
            if (rank === Infinity && !gear && tokens.length > 1 &&
                tokens.every((token) => score(row, token) !== Infinity)) rank = 4;
            if (rank !== Infinity) {
                matches.push({ item: row.item, rank, order: gear || noEquipment ? free.get(row.item.slug) : row.order });
            }
        }
        return matches.sort((a, b) => a.rank - b.rank || a.order - b.order).map(({ item }) => item);
    };
}

function initExerciseSearch() {
    const dialog = document.querySelector("#quick-search");
    const field = document.querySelector("[data-library-search]");
    const triggers = document.querySelectorAll("[data-open-search]");
    const keyboard = (event) => {
        if (event.isComposing || event.defaultPrevented || document.querySelector("dialog[open]") ||
            event.target.closest("input, select, textarea, [contenteditable]")) return;
        if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
        if (field) field.focus();
        else if (triggers.length) triggers[0].click();
        else return;
        event.preventDefault();
    };
    document.addEventListener("keydown", keyboard);
    if (!dialog || typeof dialog.showModal !== "function") return;
    const input = dialog.querySelector("input");
    const list = dialog.querySelector("ul");
    const status = dialog.querySelector(".quick-status");
    const empty = dialog.querySelector(".quick-empty");
    const library = dialog.querySelector(".quick-library");
    const libraryLabel = library.firstChild.textContent;
    const base = new URL(library.href);
    const unit = document.querySelector("main[data-unit]")?.dataset.unit || "kg";
    let search, request;
    function render() {
        if (!search) return;
        const query = input.value.trim();
        const matches = search(query);
        const fragment = document.createDocumentFragment();
        for (const item of matches.slice(0, 8)) {
            const li = document.createElement("li");
            const link = document.createElement("a");
            link.href = new URL(`${unit}_${item.slug}.html`, base);
            link.dataset.googleVignette = "false";
            const image = new Image(56, 56);
            image.alt = "";
            image.src = new URL(item.image, base);
            const text = document.createElement("span");
            const category = document.createElement("small");
            category.textContent = item.category;
            text.append(item.name, category);
            link.append(image, text);
            li.append(link);
            fragment.append(li);
        }
        list.replaceChildren(fragment);
        list.scrollTop = 0;
        status.textContent = query ? dialog.dataset.count.replace("{count}", matches.length) : dialog.dataset.picks;
        library.firstChild.textContent = query && matches.length > 8
            ? dialog.dataset.results.replace("{count}", matches.length)
            : libraryLabel;
        empty.hidden = matches.length !== 0;
    }

    async function open() {
        dialog.showModal();
        input.focus();
        input.select();
        if (search) return;
        status.textContent = dialog.dataset.loading;
        try {
            const signal = window.AbortSignal?.timeout?.(8000);
            request ||= fetch(dialog.dataset.source, { signal }).then((response) => {
                if (!response.ok) throw new Error("Search index unavailable");
                return response.json();
            });
            const { options, items } = await request;
            search = makeSearch(options, items);
            render();
        } catch {
            request = null;
            // The full library is a working fallback, including on file://.
            status.textContent = dialog.dataset.error;
        }
    }
    for (const link of triggers) {
        link.setAttribute("aria-haspopup", "dialog");
        link.setAttribute("aria-controls", dialog.id);
        link.addEventListener("click", (event) => {
            if (!sameTab(event)) return;
            event.preventDefault();
            open();
        });
    }
    input.addEventListener("input", render);
    dialog.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        if (event.key === "Enter" && event.target === input) {
            event.preventDefault();
            (list.querySelector("a") || library).click();
            return;
        }
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        const items = [input, ...list.querySelectorAll("a"), library];
        const index = items.indexOf(event.target);
        if (index < 0) return;
        event.preventDefault();
        items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    });
    dialog.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        if (!link || !sameTab(event)) return;
        const context = { path: base.pathname, query: input.value, category: "all", y: 0 };
        passToNextPage(link.pathname, { library: context });
        dialog.close();
    });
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
    const gear = root.querySelector("[data-no-equipment]");
    const saved = root.querySelector("[data-saved-only]");
    const resetAll = root.querySelector(".reset-filters");
    const template = root.querySelector("#bookmark-template");
    const more = root.querySelector(".library-more");
    const next = more.querySelector(".more-exercises");
    const categories = new Map([...panel.querySelectorAll("[data-library-category]")].map((button) => [button.dataset.libraryCategory, button]));
    const cards = [...grid.children].map((element) => {
        const card = element.querySelector(".exercise-card");
        const { cardSlug, categoryIds, tags, aliases, primaryMuscles, description } = card.dataset;
        return {
            element, slug: cardSlug,
            name: card.querySelector(".name").textContent,
            categories: categoryIds.split(" "),
            terms: [tags, aliases, primaryMuscles, description].join("|")
        };
    });
    const search = makeSearch(JSON.parse(root.dataset.searchOptions), cards);
    const batchSize = 24;
    const { library } = readNavigation();
    const restore = library?.path === location.pathname && categories.has(library.category);
    let category = restore ? library.category : categoryFromHash();
    let limit = Math.min((restore && library.limit) || batchSize, cards.length);
    let noEquipment = Boolean(restore && library.noEquipment);
    let savedOnly = Boolean(restore && library.savedOnly);
    let previousOrder = "";
    let matches = [];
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

    function updateSaved() {
        saved.querySelector("span").textContent = cards.filter((item) => bookmarks.has(item.slug)).length;
        if (!savedOnly) return;
        const active = document.activeElement;
        const index = matches.findIndex(({ element }) => element.contains(active));
        applyFilters();
        if (index >= 0 && active.closest("li")?.hidden) {
            const following = matches[Math.min(index, matches.length - 1)]?.element;
            (following?.querySelector(".bookmark") || saved).focus();
        }
    }
    const bookmarks = createBookmarks(updateSaved);

    function renderBatch() {
        const visible = new Set(matches.slice(0, limit));
        for (const item of cards) {
            const { element, name, slug } = item;
            element.hidden = !visible.has(item);
            if (element.hidden || element.querySelector(".bookmark")) continue;
            const button = template.content.firstElementChild.cloneNode(true);
            bookmarks.register(button, slug, name);
            element.append(button);
        }
        const remaining = matches.length - limit;
        more.hidden = remaining <= 0;
        next.querySelector("span").textContent = next.dataset.more.replace("{count}", Math.min(batchSize, Math.max(0, remaining)));
        more.querySelector(".show-all").hidden = remaining <= batchSize;
    }

    function applyFilters() {
        const raw = input.value.trim();
        const found = search(raw, noEquipment).filter((card) => !savedOnly || bookmarks.has(card.slug));
        // Reorder only when ranking changes. Moving a focused card on save
        // would lose keyboard focus, even when it stays in the results.
        const order = raw + ":" + noEquipment + ":" + savedOnly;
        if (order !== previousOrder) {
            const fragment = document.createDocumentFragment();
            for (const card of found) fragment.append(card.element);
            grid.prepend(fragment);
            previousOrder = order;
        }
        const byCategory = (id, item) => id === "all" || item.categories.includes(id);
        matches = found.filter((item) => byCategory(category, item));
        const count = matches.length;
        renderBatch();
        for (const [id, button] of categories) {
            button.classList.toggle("is-active", id === category);
            button.setAttribute("aria-pressed", String(id === category));
            button.querySelector(".exercise-library-filter-count").textContent = " " + found.filter((item) => byCategory(id, item)).length;
        }
        saved.setAttribute("aria-pressed", String(savedOnly));
        gear.setAttribute("aria-pressed", String(noEquipment));
        clear.hidden = category === "all";
        clear.firstElementChild.textContent = categories.get(category).querySelector("span").firstChild.textContent.trim();
        resetAll.hidden = !raw && clear.hidden && !savedOnly && !noEquipment;
        root.toggleAttribute("data-filtered", !resetAll.hidden);
        result.textContent = root.dataset.resultTemplate.replace("{count}", count);
        grid.hidden = !count;
        empty.hidden = Boolean(count);
        callout.hidden = !count;
        if (!count) {
            retry.hidden = !found.length;
            const nothingSaved = savedOnly && !cards.some((card) => bookmarks.has(card.slug));
            message.textContent = found.length ? message.dataset.matchMessage.replace("{count}", found.length)
                : nothingSaved ? message.dataset.savedEmpty : hint;
            reset.hidden = !raw;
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
        limit = batchSize;
        updateLocation();
        showCategories(false);
        const count = applyFilters();
        if (compactView.matches) toggle.focus({ preventScroll: true });
        trackGrowthEvent("exercise_filter", { filter_category: id, result_count: count });
    }

    function clearSearch() {
        recordSearch();
        input.value = "";
        limit = batchSize;
        const count = applyFilters();
        input.focus();
        trackGrowthEvent("exercise_filter_reset", { result_count: count });
    }

    root.querySelector(".library-tools").hidden = false;
    for (const option of [saved, gear]) {
        option.addEventListener("click", () => {
            recordSearch();
            if (option === saved) savedOnly = !savedOnly;
            else noEquipment = !noEquipment;
            limit = batchSize;
            showCategories(false);
            applyFilters();
        });
    }
    more.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        const firstNew = matches[limit]?.element;
        limit = button === next ? limit + batchSize : cards.length;
        renderBatch();
        if (firstNew) {
            firstNew.querySelector("a").focus({ preventScroll: true });
            firstNew.scrollIntoView({ block: "start" });
        }
    });
    resetAll.addEventListener("click", () => {
        category = "all";
        savedOnly = noEquipment = false;
        updateLocation();
        showCategories(false);
        clearSearch();
    });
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
        matches[0]?.element.querySelector("a").focus({ preventScroll: true });
        grid.scrollIntoView({ block: "start" });
    });
    reset.addEventListener("click", clearSearch);
    function filterInput(event) {
        if (event.isComposing) return;
        limit = batchSize;
        const count = applyFilters();
        clearTimeout(searchTimer);
        const length = normalizeLibrarySearchText(input.value).length;
        pendingSearch = length ? { query_length: length, filter_category: category, result_count: count } : null;
        if (pendingSearch) searchTimer = setTimeout(recordSearch, 600);
    }
    input.addEventListener("input", filterInput);
    input.addEventListener("compositionend", filterInput);
    root.addEventListener("keydown", (event) => {
        if (event.isComposing) return;
        if (event.key === "Enter" && event.target === input && matches.length) {
            event.preventDefault();
            matches[0].element.querySelector("a").focus();
            return;
        }
        if (event.key !== "Escape") return;
        if (!panel.hidden && compactView.matches) {
            showCategories(false);
            toggle.focus();
        } else if (event.target === input && input.value) {
            clearSearch();
        } else return;
        event.preventDefault();
    });

    const updateFindButton = () => { find.hidden = scrollY < 320; };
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
        const slug = link.querySelector(".exercise-card").dataset.cardSlug;
        trackGrowthEvent("library_exercise_open", {
            exercise_slug: slug, from_search: Boolean(input.value), after_no_results: recovering, filter_category: category
        });
        if (!sameTab(event)) return;
        const library = { path: location.pathname, query: input.value, category, y: scrollY, noEquipment, savedOnly, limit, slug };
        history.replaceState({ ...history.state, shiba: { library } }, "");
        passToNextPage(link.pathname, { library });
    });
    window.addEventListener("hashchange", () => {
        category = categoryFromHash();
        limit = batchSize;
        applyFilters();
    });

    if (restore) {
        input.value = library.query;
        if (categoryFromHash() !== category) updateLocation();
        requestAnimationFrame(() => {
            const target = matches.find((item) => item.slug === library.slug)?.element;
            target?.querySelector("a").focus({ preventScroll: true });
            window.scrollTo(0, library.y);
            if (target && (target.getBoundingClientRect().bottom < 90 || target.getBoundingClientRect().top > innerHeight)) {
                target.scrollIntoView({ block: "center" });
            }
        });
    }
    updateSaved();
    if (!savedOnly) applyFilters();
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
