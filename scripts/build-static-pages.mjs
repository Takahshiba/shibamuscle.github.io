#!/usr/bin/env node

import { appBadge, baseLanguage, dictionary, labels, languageTag, translationSources } from "./i18n.mjs";
import { createHash } from "node:crypto";
import { icon, interfaceCopy } from "./interface.mjs";
import { renderBookmark, renderEstimate } from "./training-tools.mjs";
import { cardImage, cardSources } from "./card-images.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import {
    escapeAttribute,
    escapeHtml,
    getAppStoreUrl,
    iconAssetHref,
    imageSizeAttributes,
    renderBreadcrumb,
    renderCard,
    renderDocument,
    renderStaticFooter,
    renderStaticHeader
} from "./site-template.mjs";
import {
    absoluteUrlForFile,
    assetHref,
    buildLocalizedCard,
    buildOutputPath,
    getGeneratedLocales,
    getExerciseName,
    getCategoryLabel,
    getStaticContentOgImageAlt,
    getUiText,
    localizeStaticPage
} from "./localization.mjs";
import {
    ASSETS_ROOT,
    CATALOG_PATH,
    PAGES_ROOT,
    SRC_ROOT,
    readJson,
    ensureDirectory,
    getSourceCreatedIso,
    getSourceLastmodIso,
    loadCatalog,
    loadPages
} from "./source-data.mjs";

const catalog = loadCatalog();
const search = readJson(join(SRC_ROOT, "library-search.json"));
const libraryRecords = buildUniqueLibraryRecords(catalog);
const pages = loadPages();
const staticPageByFile = new Map(pages.map((page) => [page.file, page]));
const locales = getGeneratedLocales();
const SITE_ORIGIN = "https://shibamuscle.com";
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/app/shiba-favicon.png`;
const previews = [
    { key: "analytics", id: "analytics", icon: "analytics" },
    { key: "logging", id: "lift", icon: "log" },
    { key: "today", id: "today", icon: "plan" },
    { key: "heatmap", id: "heatmap", icon: "heatmap" },
    { key: "overview", id: "summary", icon: "overview" },
    { key: "shareCard", id: "share", icon: "share" }
];
if (!locales.length) throw new Error("No matching locales");

let generatedPages = 0;
ensureDirectory(join(ASSETS_ROOT, "search"));
for (const locale of locales) writeSearchIndex(locale.code);

for (const locale of locales) {
    if (locale.outputDir) {
        ensureDirectory(join(process.cwd(), locale.outputDir));
    }

    for (const sourcePage of pages) {
        const page = localizeStaticPage(sourcePage, locale.code);
        let html = "";

        if (page.kind === "home") {
            html = renderHomePage(page, catalog, locale.code);
        } else if (page.kind === "library") {
            html = renderLibraryPage(page, catalog, locale.code);
        } else if (page.kind === "content") {
            html = renderContentPage(page, locale.code);
        } else {
            throw new Error(`Unsupported page kind "${page.kind}" in ${page.file}`);
        }

        const outputPath = buildOutputPath(page.file, locale.code);
        ensureDirectory(dirname(outputPath));
        writeFileSync(outputPath, html);
        generatedPages += 1;
    }
}

// The original Japanese link remains usable. Only / is canonical for Japanese.
const japaneseHomeAlias = join(process.cwd(), "ja", "index.html");
ensureDirectory(dirname(japaneseHomeAlias));
writeFileSync(japaneseHomeAlias, renderHomePage(localizeStaticPage(staticPageByFile.get("index.html"), "ja"), catalog, "ja", {
    resourceLocale: "en",
    redirectTo: "/",
    robots: "noindex,follow,noarchive"
}));

console.log(`Generated ${generatedPages} localized static pages from src/pages/.`);

function previewUrl(file, locale) {
    const hash = createHash("sha256").update(readFileSync(join(ASSETS_ROOT, file))).digest("hex").slice(0, 10);
    return `${assetHref(file, locale)}?v=${hash}`;
}

function renderHomePage(page, catalogData, locale, { resourceLocale = locale, robots = null, redirectTo = null } = {}) {
    const textLocale = locale === "ja" && page.textLocale ? page.textLocale : locale;
    const canonicalUrl = absoluteUrlForFile(page.file, locale);
    const datePublished = getStaticPageDatePublished(page.file);
    const dateModified = getStaticPageDateModified(page.file, locale);
    const appImages = page.appImages;
    const body = `${renderStaticHeader({ pageType: "home", locale, textLocale, resourceLocale })}

    <main class="page-main" id="main">
${renderAppLanding(page, catalogData, locale, textLocale, resourceLocale)}
    </main>

${renderStaticFooter(page.file, textLocale, resourceLocale)}
`;

    return renderDocument({
        title: page.title,
        stylesheets: ["styles.css"],
        body,
        locale,
        seo: {
            file: page.file,
            description: page.description,
            ogImage: page.ogImage,
            ogImageAlt: getStaticContentOgImageAlt(page, locale, textLocale),
            type: "website",
            twitterCard: "summary_large_image",
            appleAppId: "6785443075",
            includeAlternates: !robots,
            redirectTo,
            ...(robots ? { robots } : {}),
            webPageType: "CollectionPage",
            preloadImages: [previewUrl(appImages[previews[0].key], resourceLocale)],
            structuredData: buildHomeStructuredData({
                page,
                catalogData,
                locale,
                textLocale,
                canonicalUrl
            }),
            mainEntity: [
                { "@id": `${canonicalUrl}#application` },
                { "@id": `${canonicalUrl}#exercise-preview-list` }
            ],
            datePublished,
            dateModified
        },
        enableAds: page.ads !== false,
        resourceLocale,
        bodyClass: "home-page",
        htmlLang: locale === "ja" ? page.htmlLang || null : null,
        fontLocale: locale === "ja" ? page.htmlLang || null : null,
        generatedComment: "<!-- Generated by scripts/build-static-pages.mjs. Edit src/pages/*.json and src/catalog.json instead of editing this file directly. -->"
    });
}

function buildHomeStructuredData({ page, catalogData, locale, textLocale, canonicalUrl }) {
    const previewCards = buildHomePreviewCards(catalogData, textLocale, page.unit || "kg", locale).slice(0, 4);
    const itemListId = `${canonicalUrl}#exercise-preview-list`;

    return [
        {
            "@type": "SoftwareApplication",
            "@id": `${canonicalUrl}#application`,
            name: "Shiba",
            description: page.description || "Workout logging and training analytics for iPhone.",
            url: canonicalUrl,
            downloadUrl: getAppStoreUrl(textLocale),
            applicationCategory: "HealthApplication",
            operatingSystem: "iOS",
            // The webpage and its list have a locale. The app's supported UI
            // languages are managed independently in the App Store.
            image: absoluteStructuredDataAssetUrl(page.ogImage || DEFAULT_OG_IMAGE),
            featureList: previews.map(({ key }) => page.screens[key].alt),
            screenshot: previews.map(({ key }) => absoluteStructuredDataAssetUrl(`assets/${page.appImages[key]}`)),
            publisher: { "@id": `${SITE_ORIGIN}/#organization` }
        },
        {
            "@type": "ItemList",
            "@id": itemListId,
            name: getUiText(textLocale, "exerciseLibrary"),
            description: page.libraryAction.replace("{count}", String(new Set(catalogData.sections.flatMap(({ cards }) => cards.map(({ slug }) => slug))).size)),
            url: `${canonicalUrl}#library`,
            inLanguage: getGeneratedLocaleHreflang(locale),
            numberOfItems: previewCards.length,
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            publisher: { "@id": `${SITE_ORIGIN}/#organization` },
            publishingPrinciples: absoluteUrlForFile("methodology.html", locale),
            itemListElement: previewCards.map((card, index) => {
                const itemUrl = absoluteUrlForFile(card.href, locale);

                return {
                    "@type": "ListItem",
                    position: index + 1,
                    url: itemUrl,
                    item: {
                        "@type": "WebPage",
                        "@id": `${itemUrl}#webpage`,
                        url: itemUrl,
                        name: card.name,
                        image: absoluteStructuredDataAssetUrl(card.image)
                    }
                };
            })
        }
    ];
}

function absoluteStructuredDataAssetUrl(href) {
    if (/^https?:\/\//.test(href)) {
        return href;
    }

    return `${SITE_ORIGIN}/${href.replace(/^(\.\.\/|\.\/)+/, "")}`;
}


function renderAppLanding(page, catalogData, locale, textLocale, assetLocale) {
    const copy = interfaceCopy(textLocale);
    const previewCards = buildHomePreviewCards(catalogData, textLocale, page.unit, assetLocale).slice(0, 4);
    const exerciseCount = new Set(catalogData.sections.flatMap((section) => section.cards.map((card) => card.slug))).size;
    const libraryAction = page.libraryAction.replace("{count}", String(exerciseCount));
    const asset = (name) => assetHref(name, assetLocale);
    const background = asset(page.appImages.lcp);
    const [before, accent, after] = page.outcome;
    const qr = asset(`app/qr/${textLocale}.png`);
    const phoneScreens = previews.map(({ key, id }, index) => {
        const file = page.appImages[key];
        const src = asset(file);
        const priority = index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" fetchpriority="low"';
        return `                            <img data-screen="${id}" src="${escapeAttribute(previewUrl(file, assetLocale))}" data-caption="${escapeAttribute(page.screens[key].caption)}" data-benefit="${escapeAttribute(page.screens[key].benefit)}" alt="${escapeAttribute(page.screens[key].alt)}"${imageSizeAttributes(src)} ${priority} decoding="async"${index ? ' hidden' : ''}>`;
    }).join("\n");
    const controls = previews.map(({ key, id, icon: glyph }, index) => {
        return `                        <button type="button" id="${id}" data-select="${id}" aria-pressed="${index === 0}" aria-controls="app-preview">${icon(glyph)}<span>${escapeHtml(page.screens[key].label)}</span></button>`;
    }).join("\n");
    const closeButton = `<form method="dialog"><button class="close-dialog" aria-label="${escapeAttribute(copy.close)}">${icon("close")}</button></form>`;
    const libraryCards = previewCards.map((card) => `                    <a class="featured-lift" href="${absoluteUrlForFile(card.href, locale)}">
                        <div class="lift-art"><img src="${escapeAttribute(card.image)}" ${cardSources(card.image)} alt="" aria-hidden="true" loading="lazy" fetchpriority="low" decoding="async"${imageSizeAttributes(card.image)}></div>
                        <h3>${escapeHtml(card.name)}${icon("arrow")}</h3>
                        <span>${escapeHtml(card.category)}</span>
                    </a>`).join("\n");
    const shortcuts = catalogData.sections.map((section) =>
        `<a href="${absoluteUrlForFile("exercises.html", textLocale)}#${section.id}">${escapeHtml(getCategoryLabel(section, textLocale))}</a>`
    ).join("\n                        ");

    return `        <div class="app-home-shell" id="top">
            <section class="showcase" id="screenshots" aria-labelledby="app-title">
                <div class="showcase-backdrop" aria-hidden="true" style="--plates: url(${escapeAttribute(background)})"></div>
                <div class="wrapper showcase-body">
                    <div class="showcase-copy">
                        <h1 id="app-title">
                            <span class="kicker" id="screenshots-heading"><span class="sr-only">Shiba </span>${escapeHtml(page.heading)}</span>
                            <span class="headline">${escapeHtml(page.intro)}<br>${escapeHtml(before)}<em>${escapeHtml(accent)}</em>${escapeHtml(after)}</span>
                        </h1>
                        <p class="app-benefit">${escapeHtml(page.screens.analytics.benefit)}</p>
                        <div class="store-actions" id="app-store">
                            ${renderAppStoreBadge(textLocale, "hero", assetLocale)}
                            <button type="button" class="qr-trigger" data-show-qr aria-label="${escapeAttribute(copy.qr)}" title="${escapeAttribute(copy.qr)}" aria-haspopup="dialog" aria-controls="download-code">${icon("qr")}</button>
                        </div>
                        <span class="store-note">${icon("check")}${escapeHtml(page.free)}</span>
                    </div>
                    <div class="phone-scene">
                        <button class="device" id="app-preview" type="button" aria-haspopup="dialog" aria-label="${escapeAttribute(copy.zoom)}" aria-describedby="screen-caption">
                            <span class="device-glass">
${phoneScreens}
                            </span>
                            <span class="device-side" aria-hidden="true"></span>
                        </button>
                        <span class="zoom-trigger" data-zoom aria-hidden="true">${icon("zoom")}</span>
                        <span id="screen-caption" class="sr-only" role="status">${escapeHtml(page.screens.analytics.alt)}</span>
                    </div>
                </div>
                <div class="screen-picker">
                    <div class="screen-arrows" role="group" aria-label="${escapeAttribute(copy.screens)}">
                        <button type="button" data-step="-1" aria-label="${escapeAttribute(copy.previous)}" aria-controls="app-preview">${icon("previous")}</button>
                        <div class="feature-name" aria-hidden="true">
                            <strong>${escapeHtml(page.screens.analytics.caption)}</strong>
                            <span><b>1</b> / ${previews.length}</span>
                        </div>
                        <button type="button" data-step="1" aria-label="${escapeAttribute(copy.next)}" aria-controls="app-preview">${icon("next")}</button>
                    </div>
                    <div class="wrapper screen-options" role="group" aria-label="${escapeAttribute(page.preview)}">
${controls}
                    </div>
                </div>
            </section>
            <dialog class="qr-dialog" id="download-code" aria-labelledby="qr-title">
                ${closeButton}
                <h2 id="qr-title">${escapeHtml(copy.scan)}</h2>
                <img src="${qr}" alt="${escapeAttribute(copy.qr)}" loading="lazy" fetchpriority="low" decoding="async"${imageSizeAttributes(qr)}>
                ${renderAppStoreBadge(textLocale, "qr", assetLocale)}
            </dialog>
            <dialog class="screen-dialog" aria-label="${escapeAttribute(copy.screens)}">
                ${closeButton}
                <div class="enlarged-screen"></div>
                <p class="enlarged-caption" role="status"></p>
                <div class="lightbox-controls" role="group" aria-label="${escapeAttribute(copy.screens)}"></div>
            </dialog>
            <section class="featured-section" id="library" aria-labelledby="library-title">
                <div class="wrapper">
                    <div class="section-head">
                        <h2 id="library-title">${escapeHtml(page.browse)}</h2>
                        <a class="button library-link" href="${absoluteUrlForFile("exercises.html", textLocale)}">${escapeHtml(libraryAction)}${icon("arrow")}</a>
                    </div>
                    <nav class="home-shortcuts" aria-label="${escapeAttribute(copy.find)}">
                        <a data-open-search href="${absoluteUrlForFile("exercises.html", textLocale)}">${icon("search")}${escapeHtml(copy.search)}</a>
                        ${shortcuts}
                    </nav>
                    <div class="featured-grid">
${libraryCards}
                    </div>
                </div>
            </section>
            <section class="install" id="privacy" aria-labelledby="install-title">
                <div class="wrapper install-inner">
                    <img class="install-icon" src="${iconAssetHref("icon-384x384.png", assetLocale)}" alt="" aria-hidden="true" width="384" height="384" loading="lazy" fetchpriority="low" decoding="async">
                    <div class="install-copy">
                        <h2 id="install-title">${escapeHtml(page.install)}</h2>
                        <p>${escapeHtml(page.privacy)}</p>
                        ${renderAppStoreBadge(textLocale, "final_cta", assetLocale)}
                        <details id="premium">
                            <summary>Shiba Premium ${icon("plus")}</summary>
                            <p><strong>${escapeHtml(copy.priceNote)}</strong><br>${escapeHtml(page.premium)}</p>
                        </details>
                    </div>
                </div>
            </section>
        </div>`;
}

function renderAppStoreBadge(locale, placement, assetLocale) {
    const badge = assetHref(appBadge(locale), assetLocale);
    return `<a href="${getAppStoreUrl(locale)}" class="store-badge" target="_blank" rel="noopener noreferrer external" data-analytics-link="app-store" data-analytics-placement="${placement}"><img src="${badge}" alt="${escapeAttribute(interfaceCopy(locale).store)}" decoding="async"${imageSizeAttributes(badge)}></a>`;
}

function resolveStaticPageHref(file, locale = "ja", { absolute = false } = {}) {
    if (file === "index.html") {
        return absoluteUrlForFile(file, locale);
    }

    const page = staticPageByFile.get(file);
    if (page?.englishOnly === true && locale !== "ja") {
        return absolute ? absoluteUrlForFile(file, "ja") : `../${file}`;
    }

    return absolute ? absoluteUrlForFile(file, locale) : file;
}

function resolveContentHref(href, locale = "ja") {
    if (!href || href.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(href)) {
        return href || "";
    }

    const [file, hash = ""] = href.split("#");
    const resolvedFile = resolveStaticPageHref(file, locale);
    return hash ? `${resolvedFile}#${hash}` : resolvedFile;
}

function buildHomePreviewCards(catalogData, locale, unit, assetLocale = locale) {
    const preferredSlugs = ["bench-press", "squat", "deadlift", "lat-pulldown", "dumbbell-curl", "leg-press"];
    const allCards = catalogData.sections.flatMap((section) => {
        const sectionTitle = locale === "ja" ? section.titles.ja : getCategoryLabel(section, locale);
        return section.cards.map((card) => ({ card, section, sectionTitle }));
    });
    const bySlug = new Map();
    for (const item of allCards) {
        if (!bySlug.has(item.card.slug)) {
            bySlug.set(item.card.slug, item);
        }
    }
    const picked = [];
    const seenSlugs = new Set();
    const seenNames = new Set();
    const addCard = (item) => {
        if (!item || picked.length >= 6 || seenSlugs.has(item.card.slug)) {
            return;
        }
        const localizedCard = buildLocalizedCard(item.card, item.section, locale);
        const name = locale === "en"
            ? titleFromSlug(item.card.slug) || localizedCard.names?.en || localizedCard.names?.ja || ""
            : localizedCard.names?.[locale] || localizedCard.names?.ja || titleFromSlug(item.card.slug) || "";
        const normalizedName = normalizePreviewName(name);
        if (normalizedName && seenNames.has(normalizedName)) {
            return;
        }
        picked.push({ ...item, localizedCard, name });
        seenSlugs.add(item.card.slug);
        seenNames.add(normalizedName);
    };
    preferredSlugs.forEach((slug) => addCard(bySlug.get(slug)));
    allCards.forEach(addCard);

    return picked.map(({ card, section, sectionTitle, localizedCard, name }) => {
        return {
            href: `${unit}_${card.slug}.html`,
            image: assetHref(card.image, assetLocale),
            name,
            category: locale === "en"
                ? englishCategoryLabel(section.id)
                : localizedCard.categories?.[locale] || localizedCard.categories?.ja || sectionTitle || englishCategoryLabel(section.id)
        };
    });
}

function normalizePreviewName(name) {
    return String(name || "").replace(/\s+/g, "").toLowerCase();
}

function titleFromSlug(slug) {
    const smallWords = new Set(["and", "or", "to"]);
    return slug.split("-").map((part, index) => {
        if (index > 0 && smallWords.has(part)) {
            return part;
        }
        return part.charAt(0).toUpperCase() + part.slice(1);
    }).join(" ");
}

function englishCategoryLabel(sectionId) {
    const labels = {
        "whole-body-section": "Full Body",
        "chest-section": "Chest",
        "back-section": "Back",
        "shoulder-section": "Shoulders",
        "arm-section": "Arms",
        "leg-section": "Legs",
        "core-section": "Core"
    };

    return labels[sectionId] || "Exercise";
}

function searchOptions(locale) {
    // Search can include another trained area without moving the exercise
    // out of its catalog category. Only arm exercises count as arm curls.
    const back = catalog.sections.find((section) => section.id === "back-section");
    const extraTerms = { superman: getCategoryLabel(back, locale) };
    const category = new Map(catalog.sections.map(section => [section.id, getCategoryLabel(section, locale)]));
    for (const { card, sectionIds } of libraryRecords) {
        if (sectionIds.length > 1) {
            extraTerms[card.slug] = sectionIds.map(id => category.get(id)).join("|");
        }
        if (locale === "ja" && sectionIds.includes("arm-section") && card.slug.endsWith("curl") && !card.slug.includes("wrist")) {
            extraTerms[card.slug] = [extraTerms[card.slug], "アームカール"].filter(Boolean).join("|");
        }
    }
    return {
        extraTerms,
        aliases: locale === "ja" ? search.aliases : { bp: "bench press", dl: "deadlift", sq: "squat" },
        equipmentFree: search.equipmentFree,
        terms: [...new Set([
            interfaceCopy(locale).noEquipment,
            ...(search.equipmentFreeTerms[baseLanguage(locale)] || [labels(locale).noEquipment, labels(locale).withoutEquipment]),
            ...search.equipmentFreeTerms.en
        ].filter(Boolean))]
    };
}

// Fetched only when someone opens quick search. The library itself already has
// these fields in its HTML and can filter without a second request.
function writeSearchIndex(locale) {
    const items = libraryRecords.map(({ card, section }) => {
        const info = buildLocalizedCard(card, section, locale);
        const terms = [...new Set([...info.tags[locale], ...info.aliases[locale], ...info.primaryMuscles[locale], info.description[locale]])];
        return {
            slug: card.slug, name: info.names[locale], category: info.categories[locale],
            image: cardImage(assetHref(card.image, locale), 144), terms: terms.join("|")
        };
    });
    const index = { options: searchOptions(locale), items };
    writeFileSync(join(ASSETS_ROOT, "search", locale + ".json"), JSON.stringify(index) + "\n");
}

function renderLibraryPage(page, catalogData, locale) {
    const records = libraryRecords;
    const copy = interfaceCopy(locale);
    const options = searchOptions(locale);
    const unit = page.unit || "kg";
    const canonicalUrl = absoluteUrlForFile(page.file, locale);
    const datePublished = getStaticPageDatePublished(page.file);
    const dateModified = getStaticPageDateModified(page.file, locale);
    const breadcrumbs = [
        { label: getUiText(locale, "home"), href: absoluteUrlForFile("index.html", locale) },
        { label: page.heading }
    ];
    const categoryPreviews = {
        "whole-body-section": "deadlift",
        "chest-section": "bench-press",
        "back-section": "pull-up",
        "shoulder-section": "dumbbell-lateral-raise",
        "arm-section": "dumbbell-curl",
        "leg-section": "squat",
        "core-section": "sit-up"
    };
    const categoryButtons = catalogData.sections.map((section) => {
        const sample = section.cards.find((card) => card.slug === categoryPreviews[section.id]) || section.cards[0];
        const image = assetHref(sample.image, locale);
        const label = locale === "ja" ? section.titles.ja : getCategoryLabel(section, locale);
        return `                        <button type="button" id="${escapeAttribute(section.id)}" class="exercise-library-filter" data-library-category="${escapeAttribute(section.id)}" aria-pressed="false" aria-controls="exercise-library-grid">
                            <img class="filter-art" src="${escapeAttribute(image)}" srcset="${cardImage(image, 144)} 1x" alt="" aria-hidden="true" loading="lazy" fetchpriority="low" decoding="async"${imageSizeAttributes(image)}>
                            <span>${escapeHtml(label)}<span class="exercise-library-filter-count"> ${section.cards.length}</span></span>
                        </button>`;
    }).join("\n");
    const cards = records.map(({ card, section, sectionIds }) => {
        return `                <li class="exercise-library-item">\n${renderCard({ ...card, sectionIds }, unit, locale, section)}\n                </li>`;
    }).join("\n");
    const resultText = String(page.resultTemplate || "{count}").replace("{count}", String(records.length));
    const body = `${renderStaticHeader({ pageType: "library", locale, file: page.file })}

    <main class="page-main" id="main" data-exercise-library data-search-options="${escapeAttribute(JSON.stringify(options))}" data-result-template="${escapeAttribute(page.resultTemplate || "{count}")}">
${renderBreadcrumb(breadcrumbs, locale)}
        <div class="container exercise-library-hero">
            <div>
                <div class="library-title"><h1>${escapeHtml(page.heading)}</h1></div>
                <p class="avg-note">${escapeHtml(page.intro.join(" "))} <a href="${absoluteUrlForFile("methodology.html", locale)}">${escapeHtml(copy.guide)}</a> · <a href="${absoluteUrlForFile("methodology.html", locale)}#estimate">${escapeHtml(copy.calc)}</a></p>
            </div>
            <div class="exercise-library-search-row">
                <label class="exercise-library-search" for="exercise-library-search">
                    ${icon("search")}<span class="sr-only">${escapeHtml(page.searchLabel || "Search")}</span>
                    <input id="exercise-library-search" type="search" enterkeyhint="search" maxlength="150" data-library-search aria-controls="exercise-library-grid" autocomplete="off" placeholder="${escapeAttribute(page.searchPlaceholder || "")}">
                </label>
                <button type="button" class="filter-toggle" aria-controls="library-categories" aria-label="${escapeAttribute(copy.area)} · ${escapeAttribute(page.categoryLabel)}" hidden>${icon("filters")}<span>${escapeHtml(copy.area)}</span></button>
            </div>
        </div>
        <section class="container exercise-library-index" aria-labelledby="exercise-library-title">
            <h2 class="sr-only" id="exercise-library-title">${escapeHtml(page.libraryHeading || page.heading)}</h2>
            <div class="exercise-library-controls">
                <fieldset id="library-categories" class="exercise-library-filter-fieldset">
                    <legend class="sr-only">${escapeHtml(page.categoryLabel || "Categories")}</legend>
                    <div class="exercise-library-filter-group">
                        <button type="button" class="exercise-library-filter is-active" data-library-category="all" aria-pressed="true" aria-controls="exercise-library-grid">
                            ${icon("grid")}
                            <span>${escapeHtml(page.allCategories || "All")}<span class="exercise-library-filter-count"> ${records.length}</span></span>
                        </button>
${categoryButtons}
                    </div>
                </fieldset>
            </div>
            <div class="library-tools" hidden>
                <button type="button" data-no-equipment aria-pressed="false" aria-controls="exercise-library-grid">${icon("person")}${escapeHtml(copy.noEquipment)}</button>
                <button type="button" data-saved-only aria-pressed="false" aria-controls="exercise-library-grid">${icon("bookmark")}${escapeHtml(copy.saved)} <span></span></button>
                <template id="bookmark-template">${renderBookmark(locale)}</template>
            </div>
            <div class="library-status">
                <button type="button" class="clear-category" hidden><span></span>${icon("close")}<span class="sr-only">${escapeHtml(page.allCategories)}</span></button>
                <p class="exercise-library-results" data-library-results role="status" aria-live="polite" aria-atomic="true">${escapeHtml(resultText)}</p>
                <button type="button" class="reset-filters" hidden>${escapeHtml(copy.resetFilters)}</button>
            </div>
            <ul id="exercise-library-grid" class="exercise-cards-container exercise-library-grid" data-library-grid>
${cards}
            </ul>
            <div class="library-more" hidden>
                <button type="button" class="button more-exercises" data-more="${escapeAttribute(copy.more)}" aria-controls="exercise-library-grid">${icon("plus")}<span></span></button>
                <button type="button" class="show-all" aria-controls="exercise-library-grid">${escapeHtml(copy.showAll)}</button>
            </div>
            <div class="exercise-library-empty" data-library-empty hidden>
                <h3>${escapeHtml(page.emptyHeading || "No exercises found")}</h3>
                <p data-match-message="${escapeAttribute(copy.matches)}" data-saved-empty="${escapeAttribute(copy.savedEmpty)}">${escapeHtml(page.emptyText)}</p>
                <button type="button" class="try-category" hidden>${escapeHtml(copy.retryCategory)}</button>
                <button type="button" class="exercise-library-reset" data-library-reset>${escapeHtml(copy.clearText)}</button>
            </div>
        </section>
${renderLibraryAppCta(locale)}
    </main>

${renderStaticFooter(page.file, locale)}
`;

    return renderDocument({
        title: page.title,
        stylesheets: ["styles.css"],
        body,
        locale,
        seo: {
            file: page.file,
            description: page.description,
            ogImage: page.ogImage,
            ogImageAlt: getStaticContentOgImageAlt(page, locale),
            type: "website",
            twitterCard: "summary_large_image",
            appleAppId: "6785443075",
            webPageType: "CollectionPage",
            breadcrumbs,
            mainEntity: { "@id": `${canonicalUrl}#exercise-list` },
            datePublished,
            dateModified,
            structuredData: [buildLibraryStructuredData(records, unit, locale, canonicalUrl, page)]
        },
        enableAds: false,
        bodyClass: "exercise-library-page",
        generatedComment: "<!-- Generated by scripts/build-static-pages.mjs. Edit src/pages/exercises.json and src/catalog.json instead of editing this file directly. -->"
    });
}

function renderLibraryAppCta(locale) {
    const dict = dictionary(locale);
    const copy = dict ? {
        title: dict.interface.recordWorkout, text: dict.home.lead, cta: dict.home.install
    } : {
        ja: { title: "見つけた種目を、そのまま記録", text: "Shibaなら重量・回数をすばやく残し、推定1RMや筋力の現在地まで確認できます。", cta: "Shibaを無料で始める" },
        ko: { title: "찾은 운동을 바로 기록하세요", text: "Shiba에서 중량과 반복 횟수를 빠르게 남기고, 추정 1RM과 현재 근력 수준까지 확인할 수 있습니다.", cta: "Shiba 무료로 시작" },
        "zh-hant": { title: "找到動作後，直接開始記錄", text: "使用 Shiba 快速記下重量與次數，並查看估算 1RM 與目前肌力位置。", cta: "免費開始使用 Shiba" },
        "zh-hans": { title: "找到动作后，直接开始记录", text: "使用 Shiba 快速记录重量与次数，并查看估算 1RM 和当前力量位置。", cta: "免费开始使用 Shiba" },
        es: { title: "Encuentra el ejercicio y regístralo", text: "Con Shiba puedes guardar peso y repeticiones rápido y revisar tu 1RM estimado y nivel de fuerza.", cta: "Empezar gratis con Shiba" },
        fr: { title: "Trouve l’exercice, puis enregistre-le", text: "Avec Shiba, saisis vite charge et répétitions, puis consulte ton 1RM estimé et ton niveau de force.", cta: "Commencer Shiba gratuitement" },
        de: { title: "Übung finden und direkt loggen", text: "Mit Shiba erfasst du Gewicht und Wiederholungen schnell und siehst geschätztes 1RM und Kraftniveau.", cta: "Shiba kostenlos starten" },
        id: { title: "Temukan latihan, lalu langsung catat", text: "Dengan Shiba, simpan beban dan repetisi dengan cepat lalu lihat estimasi 1RM dan level kekuatanmu.", cta: "Mulai Shiba gratis" },
        "pt-br": { title: "Encontre um exercício e registre na hora", text: "Com Shiba, você salva carga e repetições rapidamente e revisa o 1RM estimado e seu nível de força.", cta: "Começar Shiba grátis" },
        en: { title: "Find an exercise, then log it", text: "Shiba lets you save weight and reps quickly, then review estimated 1RM and your current strength level.", cta: "Start Shiba free" }
    }[baseLanguage(locale)];

    return `        <section class="container exercise-app-cta-band exercise-library-app-cta">
            <div>
                <h2>${escapeHtml(copy.title)}</h2>
                <p>${escapeHtml(copy.text)}</p>
            </div>
            <a href="${escapeAttribute(getAppStoreUrl(locale))}" class="exercise-app-cta-button" target="_blank" rel="noopener noreferrer external" data-analytics-link="app-store" data-analytics-placement="library_hero">${escapeHtml(copy.cta)}</a>
        </section>`;
}

function buildUniqueLibraryRecords(catalogData) {
    const recordsBySlug = new Map();

    catalogData.sections.forEach((section) => {
        section.cards.forEach((card) => {
            const existing = recordsBySlug.get(card.slug);
            const sectionIds = existing ? [...existing.sectionIds] : [];
            if (!sectionIds.includes(section.id)) {
                sectionIds.push(section.id);
            }
            recordsBySlug.set(card.slug, { card, section, sectionIds });
        });
    });

    return Array.from(recordsBySlug.values());
}

function buildLibraryStructuredData(records, unit, locale, canonicalUrl, page) {
    return {
        "@type": "ItemList",
        "@id": `${canonicalUrl}#exercise-list`,
        name: page.heading,
        description: page.description,
        url: canonicalUrl,
        inLanguage: getGeneratedLocaleHreflang(locale),
        numberOfItems: records.length,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        publishingPrinciples: absoluteUrlForFile("methodology.html", locale),
        itemListElement: records.map(({ card, section }, index) => {
            const localizedCard = buildLocalizedCard(card, section, locale);
            const name = localizedCard.names?.[locale]
                || localizedCard.names?.ja
                || titleFromSlug(card.slug);
            const file = `${unit}_${card.slug}.html`;
            const itemUrl = absoluteUrlForFile(file, locale);

            return {
                "@type": "ListItem",
                position: index + 1,
                url: itemUrl,
                item: {
                    "@type": "WebPage",
                    "@id": `${itemUrl}#webpage`,
                    url: itemUrl,
                    name,
                    image: absoluteStructuredDataAssetUrl(card.image)
                }
            };
        })
    };
}

function renderContentActions(page, locale) {
    const copy = interfaceCopy(locale);
    const go = (href, label, className = "") => `<a${className ? ` class="${className}"` : ""} href="${absoluteUrlForFile(href, locale)}">${escapeHtml(label)}${icon("next")}</a>`;
    if (page.file === "shiba-privacy-policy.html" && baseLanguage(locale) !== "en") {
        return `<p><a class="original-policy" href="${absoluteUrlForFile(page.file, "en")}" hreflang="en">${escapeHtml(labels(locale).originalPolicy)}</a></p>`;
    }
    if (page.file === "404.html") return go("exercises.html", copy.openLibrary, "button recovery");
    if (page.file === "about.html") {
        return `<div class="more-ways">${go("exercises.html", copy.find)}${go("methodology.html", copy.guide)}</div>`;
    }
    if (page.email) {
        return `<a class="button recovery" href="mailto:${escapeAttribute(page.email)}">${escapeHtml(copy.write)}${icon("next")}</a>
                <div class="support-mail">
                    <span>${escapeHtml(page.email)}</span>
                    <button type="button" class="copy-it" hidden data-copied="${escapeAttribute(copy.copied)}" data-selected="${escapeAttribute(copy.selected)}" aria-live="polite">${icon("copy")}<span>${escapeHtml(copy.copy)}</span></button>
                </div>`;
    }
    if (page.file === "methodology.html") {
        const comparisons = page.comparisonSlugs.map(slug => {
            const card = libraryRecords.find(record => record.card.slug === slug)?.card;
            if (card?.measurementKind !== "weight") throw new Error(`Invalid 1RM comparison: ${slug}`);
            return go(`kg_${slug}.html#reference-standards`, getExerciseName(card, locale));
        });
        return `${renderEstimate(locale, "kg", { example: true })}
                <dl class="data-gloss">
                    <div><dt>1RM</dt><dd>${escapeHtml(copy.strength.replace(/\s*[（(]1RM[）)]/i, ""))}</dd></div>
                    <div><dt>${escapeHtml(copy.repetitions)}</dt><dd>${escapeHtml(copy.perSet)}</dd></div>
                </dl>
                <nav class="content-card" aria-labelledby="comparison-heading">
                    <h2 id="comparison-heading">${escapeHtml(copy.standards)} <bdi>(kg)</bdi></h2>
                    <div class="more-ways">${comparisons.join("")}${go("exercises.html", copy.library)}</div>
                </nav>`;
    }
    return "";
}

function renderContents(page, locale) {
    const sections = page.sections || [];
    if (sections.length < 4) return "";
    const title = interfaceCopy(locale).toc;
    const links = sections.map((section, i) => section.heading
        ? `                        <a href="#section-${i + 1}">${escapeHtml(section.heading)}</a>`
        : "").join("\n");
    return `<details class="toc">
                    <summary>${escapeHtml(title)}${icon("next")}</summary>
                    <nav aria-label="${escapeAttribute(title)}">
${links}
                    </nav>
                </details>`;
}

function renderContentPage(page, locale) {
    const appShell = page.appShell === true;
    const englishOnly = page.englishOnly === true;
    const duplicateEnglishOnly = englishOnly && locale !== "ja";
    const explicitNoindex = page.noindex === true;
    const isIndexablePage = !duplicateEnglishOnly && !explicitNoindex;
    const canonicalLocale = englishOnly ? "ja" : locale;
    const canonicalUrl = absoluteUrlForFile(page.file, canonicalLocale);
    const datePublished = getStaticPageDatePublished(page.file);
    const dateModified = getStaticPageDateModified(page.file, locale);
    const textLocale = page.textLocale || (appShell && page.htmlLang === "en" ? "en" : locale);
    const breadcrumbs = [
        { label: getUiText(locale, "home"), href: absoluteUrlForFile("index.html", locale) },
        { label: page.heading }
    ];
    const content = `        <section class="container content-shell ${escapeAttribute(page.shellClass || "")}">
            <div class="content-intro">
                <h1>${escapeHtml(page.heading)}</h1>
${(page.intro || []).map((paragraph) => `                <p>${escapeHtml(paragraph)}</p>`).join("\n")}
                ${renderContentActions(page, textLocale)}
                ${renderContents(page, textLocale)}
            </div>

${(page.sections || []).map((section, index) => renderContentSection(section, locale, index)).join("\n\n")}
        </section>`;
    const navFile = englishOnly || page.noindex ? "index.html" : page.file;
    const body = `${renderStaticHeader({ pageType: "content", file: navFile, locale, textLocale })}

    <main class="page-main" id="main">
${appShell ? "" : renderBreadcrumb(breadcrumbs, locale)}
${content}
    </main>

${renderStaticFooter(page.file, textLocale, locale)}
`;

    return renderDocument({
        title: page.title,
        stylesheets: ["styles.css"],
        body,
        locale,
        htmlLang: appShell ? page.htmlLang || null : (locale === "ja" ? page.htmlLang : null),
        fontLocale: appShell ? textLocale : (locale === "ja" ? page.htmlLang : null),
        seo: {
            file: page.file,
            description: page.description || (page.intro || []).join(" "),
            ogImage: page.ogImage,
            ogImageAlt: getStaticContentOgImageAlt(page, locale, textLocale),
            ogLocale: appShell && page.htmlLang === "en" ? "en_US" : undefined,
            type: "article",
            twitterCard: "summary",
            webPageType: getStaticWebPageType(page.file),
            canonicalLocale,
            includeAlternates: !englishOnly && !explicitNoindex,
            robots: isIndexablePage ? undefined : "noindex,follow,noarchive",
            breadcrumbs,
            mainEntity: isIndexablePage ? { "@id": `${canonicalUrl}#article` } : null,
            datePublished: isIndexablePage ? datePublished : null,
            dateModified,
            articlePublishedTime: isIndexablePage ? datePublished : null,
            articleModifiedTime: isIndexablePage ? dateModified : null,
            articleSection: isIndexablePage ? page.heading : null,
            structuredData: buildStaticContentStructuredData({
                page,
                canonicalUrl,
                locale,
                datePublished,
                dateModified,
                isIndexablePage
            })
        },
        enableAds: page.ads !== false && isIndexablePage,
        bodyClass: appShell ? "content-page app-content-page" : "content-page",
        generatedComment: "<!-- Generated by scripts/build-static-pages.mjs. Edit src/pages/*.json instead of editing this file directly. -->"
    });
}

function buildStaticContentStructuredData({ page, canonicalUrl, locale, datePublished, dateModified, isIndexablePage }) {
    if (!isIndexablePage) {
        return [];
    }

    const language = page.htmlLang || getGeneratedLocaleHreflang(locale);
    const imageUrl = page.ogImage || DEFAULT_OG_IMAGE;
    const publisher = { "@id": `${SITE_ORIGIN}/#organization` };
    const publishingPrinciplesLocale = language === "en" ? "en" : locale;
    const publishingPrinciplesUrl = absoluteUrlForFile("methodology.html", publishingPrinciplesLocale);

    return [
        {
            "@type": "Article",
            "@id": `${canonicalUrl}#article`,
            headline: page.heading,
            name: page.heading,
            description: page.description || (page.intro || []).join(" "),
            url: canonicalUrl,
            inLanguage: language,
            datePublished,
            dateModified,
            image: [imageUrl],
            mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
            articleSection: page.heading,
            keywords: buildStaticContentKeywords(page).join(", "),
            author: publisher,
            publisher,
            publishingPrinciples: publishingPrinciplesUrl,
            isAccessibleForFree: true
        }
    ];
}

function buildStaticContentKeywords(page) {
    const values = [
        page.heading,
        ...(page.sections || []).map((section) => section.heading)
    ].filter(Boolean);
    const seen = new Set();

    return values.filter((value) => {
        if (seen.has(value)) {
            return false;
        }
        seen.add(value);
        return true;
    });
}

function getGeneratedLocaleHreflang(locale) {
    return languageTag(locale);
}

function getStaticWebPageType(file) {
    const types = {
        "about.html": "AboutPage",
        "contact.html": "ContactPage"
    };

    return types[file] || "WebPage";
}

function getStaticPageDateModified(file, locale) {
    const sourceFile = file === "index.html" ? "home.json" : file.replace(/\.html$/, ".json");
    const sourceFiles = [join(PAGES_ROOT, sourceFile)];

    if (file === "index.html" || file === "exercises.html" || file === "methodology.html") {
        sourceFiles.push(CATALOG_PATH);
    }

    return getSourceLastmodIso([...sourceFiles, ...translationSources(locale, file)]);
}

function getStaticPageDatePublished(file) {
    const sourceFile = file === "index.html" ? "home.json" : file.replace(/\.html$/, ".json");

    return getSourceCreatedIso(join(PAGES_ROOT, sourceFile));
}

function renderContentSection(section, locale, index) {
    const blocks = [
        ...(section.paragraphs || []).map((text) => ({ type: "paragraph", text })),
        ...(section.blocks || [])
    ];

    return `            <section class="${escapeAttribute(section.className || "content-card")}">
${section.heading ? `                <h2 id="section-${index + 1}" tabindex="-1">${escapeHtml(section.heading)}</h2>\n` : ""}${blocks.map((block) => renderContentBlock(block, locale)).join("\n")}
            </section>`;
}

function renderContentBlock(block, locale = "ja") {
    if (block.type === "paragraph") {
        return `                <p>${escapeHtml(block.text)}</p>`;
    }

    if (block.type === "subheading") {
        return `                <h3>${escapeHtml(block.text)}</h3>`;
    }

    if (block.type === "list") {
        return `                <ul>
${block.items.map((item) => `                    <li>${escapeHtml(item)}</li>`).join("\n")}
                </ul>`;
    }

    if (block.type === "email") {
        const mailto = block.mailto || block.value;
        return `                <p class="${escapeAttribute(block.className || "email")}">
                    ${escapeHtml(block.label || "Email")}: <a href="mailto:${escapeAttribute(mailto)}">${escapeHtml(block.value)}</a>
                </p>`;
    }

    if (block.type === "link") {
        const href = resolveContentHref(block.href, locale);
        const external = /^https?:\/\//i.test(block.href) && !block.href.startsWith(`${SITE_ORIGIN}/`);
        const attributes = external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `                <p class="${escapeAttribute(block.className || "content-link")}">
                    ${block.label ? `<span>${escapeHtml(block.label)}:</span> ` : ""}<a href="${escapeAttribute(href)}"${attributes}>${escapeHtml(block.text || block.href)}</a>
                </p>`;
    }

    throw new Error(`Unsupported content block type "${block.type}"`);
}
