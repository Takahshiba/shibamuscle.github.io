#!/usr/bin/env node

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { readBuildHtml } from "./build-html.mjs";
import { standardExample } from "./standards-examples.mjs";
import { cardImage } from "./card-images.mjs";
import { interfaceCopy } from "./interface.mjs";
import { baseLanguage, dictionary, fontFamily, languageTag } from "./i18n.mjs";
import { escapeAttribute } from "./site-template.mjs";

import {
    JAPANESE_LEFTOVER_PATTERNS,
    absoluteUrlForFile,
    assetHref,
    getGeneratedLocales,
    getExerciseName,
    getLocaleConfig,
    getMeasurementCopy,
    getOgLocale,
    getUiText,
    localizeExerciseHtml,
    localizeStaticPage,
    stripIntentionalLanguageSwitchText
} from "./localization.mjs";
import { buildExerciseFileIndex, getBaseSlugFromFile, loadCatalog, loadExercises, loadPages, loadSlugAliases } from "./source-data.mjs";
import { adSlotScript, pageSecurity, scriptHash } from "./site-security.mjs";

// "audit-site" is also useful on a fresh checkout of the deployed tree.
// The full build calls this audit before extracting shared controls.
if (readBuildHtml("kg_bench-press.html").includes("data-layout-header")) {
    await import("./audit-locales.mjs");
    await import("./audit-public.mjs");
    process.exit(0);
}

const ROOT = process.cwd();
const ANALYTICS_ID = "G-D9K58THBFM";
const ADSENSE_CLIENT_ID = "ca-pub-2819086765117537";
const ADS_TXT_LINE = "google.com, pub-2819086765117537, DIRECT, f08c47fec0942fa0";
const SITE_ORIGIN = "https://shibamuscle.com";
const APP_STORE_ID = "6785443075";

const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/app/shiba-favicon.png`;
const MANIFEST_DESCRIPTION = "Shibaは筋トレの計画、セット記録、進捗分析、種目選びを一つの流れで管理できるiPhone向けワークアウトアプリです。";
const THEME_COLOR = "#ff6a00";
const BACKGROUND_COLOR = "#030303";
const CATEGORY_SECTION_IDS = [
    "whole-body-section",
    "chest-section",
    "back-section",
    "shoulder-section",
    "arm-section",
    "leg-section",
    "core-section"
];
const INDEXABLE_ROBOTS = "index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1";
const PUBLIC_DATE_FUTURE_TOLERANCE_MS = 5 * 60 * 1000;
const MAX_REPORTED_ERRORS = process.env.SHIBA_AUDIT_VERBOSE === "1" ? 100000 : 300;
const htmlEntries = listHtmlEntries();
const availableHtml = new Set(htmlEntries.map((entry) => entry.relativePath));
const sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
const sitemapUrls = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => match[1]));
const sitemapLastmods = Array.from(sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)).map((match) => match[1]);
const sitemapUrlBlocks = Array.from(sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g));
const sitemapBlocksByUrl = new Map(sitemapUrlBlocks.map((match) => [match[1], match[0]]));
const sitemapLastmodByUrl = new Map(sitemapUrlBlocks.map((match) => {
    return [match[1], match[0].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || ""];
}));
const sitemapAlternateLinkCount = (sitemap.match(/<xhtml:link\b/g) || []).length;
const staticPageByFile = new Map(loadPages().map((page) => [page.file, page]));
const exerciseFileIndex = buildExerciseFileIndex(loadExercises());
const catalogSections = loadCatalog().sections;
const cardImages = new Map(catalogSections.flatMap(({ cards }) =>
    cards.map(({ slug, image }) => [slug, image])));
const slugAliases = loadSlugAliases();
const localFileExistsCache = new Map();
const headCache = new Map();
const htmlIdCache = new Map();
const standardStructure = new Map();
const imageDimensionsCache = new Map();
const englishOnlySitemapUrls = new Set(Array.from(staticPageByFile.values())
    .filter((page) => page.englishOnly === true)
    .map((page) => absoluteUrlForFile(page.file, "ja")));
const englishOnlyDuplicatePaths = new Set(Array.from(staticPageByFile.values())
    .filter((page) => page.englishOnly === true)
    .flatMap((page) => getGeneratedLocales()
        .filter((locale) => locale.code !== "ja")
        .map((locale) => `${locale.outputDir}/${page.file}`)));
const noindexHtmlTargets = new Set(htmlEntries
    .filter(isNoindexHtmlEntry)
    .map((entry) => entry.relativePath));
const expectedSitemapAlternateLinkCount = Array.from(sitemapUrls)
    .filter((url) => !englishOnlySitemapUrls.has(url) && !url.includes("/kg_")).length * (getGeneratedLocales().length + 1);
const indexableMetadata = [];
const errors = [];
let suppressedErrorCount = 0;
const searchFiles = auditSearchFiles();

assert(!/https:\/\/(?:ko|zh-hant|zh-hans|es|fr|de|id|pt-br|en)\.shibamuscle\.com/i.test(sitemap), "sitemap.xml: old locale subdomain URL remains");
assert(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'), "sitemap.xml: xhtml namespace for hreflang alternates is missing");
assert(sitemap.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'), "sitemap.xml: image namespace is missing");
assert(sitemapUrlBlocks.length === sitemapUrls.size, "sitemap.xml: duplicate or malformed url entries are present");
auditSitemapProtocolLimits();
auditSitemapUrlOrdering();
auditSitemapLocTargets();
auditSitemapIndexableCoverage();
assert(sitemapLastmods.length === sitemapUrls.size, "sitemap.xml: every URL should have one lastmod");
assert(new Set(sitemapLastmods).size > 1, "sitemap.xml: lastmod values should reflect source changes, not one build timestamp");
sitemapLastmods.forEach((lastmod) => {
    assert(isValidSitemapLastmod(lastmod), `sitemap.xml: invalid lastmod value ${lastmod}`);
    assert(isNotFuturePublicDate(lastmod), `sitemap.xml: future lastmod value ${lastmod}`);
});
assert(sitemapAlternateLinkCount === expectedSitemapAlternateLinkCount, "sitemap.xml: hreflang alternate link count is incomplete");
auditCanonicalHostConfig();
auditRobotsTxt();
auditAdsTxt();
auditAssetStylesheetFiles();
auditWebAppMetadataFiles();
auditStaticPageSourceLocalization();
auditStaticPageSourceSocialImages();
auditOgSvgAssetReferences();
auditImageSitemapMarkup();
auditSitemapImageFiles();

for (const entry of htmlEntries) {
    const html = readBuildHtml(entry.path);
    if (entry.file === "404.html") console.log("Checking rendered pages: " + entry.locale);
    const sourceStaticPage = staticPageByFile.get(entry.file);
    const localizedStaticPage = sourceStaticPage ? localizeStaticPageForAudit(sourceStaticPage, entry.locale) : null;
    const legacyCanonicalSlug = slugAliases[getBaseSlugFromFile(entry.file)];
    const isLegacyAliasPage = Boolean(legacyCanonicalSlug);
    const isExercisePage = /^(kg|lb)_/.test(entry.file) && !isLegacyAliasPage;
    const isSecondaryUnitPage = entry.file.startsWith("lb_");
    const isHomePage = entry.file === "index.html";
    const isToolPage = entry.file === "Shift2ics.html";
    const isAppHomePage = isHomePage && html.includes("app-home-shell");
    const isAppShellPage = html.includes("app-policy-shell");
    const isAppPage = isAppHomePage || isAppShellPage;
    const isEnglishOnlyPage = sourceStaticPage?.englishOnly === true;
    const isEnglishOnlyDuplicate = isEnglishOnlyPage && entry.locale !== "ja";
    const isNoindexStaticPage = sourceStaticPage?.noindex === true;
    const isJapaneseHomeAlias = entry.relativePath === "ja/index.html";
    const isNoindexPage = isNoindexStaticPage || isJapaneseHomeAlias;
    const isIndexablePage = !isToolPage && !isSecondaryUnitPage && !isEnglishOnlyDuplicate && !isNoindexPage && !isLegacyAliasPage;
    const localeConfig = getLocaleConfig(entry.locale);
    const expectedHtmlLang = localizedStaticPage?.htmlLang || languageTag(entry.locale);
    const expectedHtmlDir = localeConfig.dir || "ltr";
    const canonicalFile = isLegacyAliasPage
        ? `kg_${legacyCanonicalSlug}.html`
        : isSecondaryUnitPage ? entry.file.replace(/^lb_/, "kg_") : entry.file;
    const canonicalUrl = absoluteUrlForFile(canonicalFile, isEnglishOnlyPage ? "ja" : entry.locale);
    const pageUrl = isJapaneseHomeAlias ? `${SITE_ORIGIN}/ja/` : absoluteUrlForFile(entry.file, entry.locale);

    assert(/^<!DOCTYPE html>/i.test(html), `${entry.relativePath}: HTML5 doctype is missing`);
    assert(!/https:\/\/(?:ko|zh-hant|zh-hans|es|fr|de|id|pt-br|en)\.shibamuscle\.com/i.test(localeConfig.origin), `${entry.locale}: old locale subdomain origin remains`);
    assert(!/https:\/\/(?:ko|zh-hant|zh-hans|es|fr|de|id|pt-br|en)\.shibamuscle\.com/i.test(html), `${entry.relativePath}: old locale subdomain link remains`);
    assert(!html.includes("precaonnect"), `${entry.relativePath}: precaonnect typo is still present`);
    assert(!html.includes("G-ZPM6B2KLSV"), `${entry.relativePath}: legacy GA id is still present`);
    auditBrowserSecurity(entry, html, {
        isToolPage,
        ads: isExercisePage && !isSecondaryUnitPage,
        redirectTo: isJapaneseHomeAlias ? "/" : isLegacyAliasPage
            ? `${isSecondaryUnitPage ? "lb" : "kg"}_${legacyCanonicalSlug}.html` : null
    });
    assert(html.includes(`<html lang="${expectedHtmlLang}"`), `${entry.relativePath}: html lang is incorrect`);
    assert(html.includes(`<html lang="${expectedHtmlLang}" dir="${expectedHtmlDir}">`), `${entry.relativePath}: html dir is incorrect`);
    auditFontLoadingHints(entry, html, expectedHtmlLang, isToolPage);
    auditHtmlAppIconMetadata(entry, html);
    auditSingletonHeadMetadata(entry, html);
    auditHeadUrlMetadata(entry, html);
    const refreshTags = html.match(/<meta\b[^>]*\bhttp-equiv=["']refresh["'][^>]*>/gi) || [];
    if (isLegacyAliasPage || isJapaneseHomeAlias) {
        const target = isJapaneseHomeAlias ? "/" : `${isSecondaryUnitPage ? "lb" : "kg"}_${legacyCanonicalSlug}.html`;
        assert(refreshTags.length === 1 && extractHtmlAttribute(refreshTags[0], "content") === `0; url=${target}`,
            `${entry.relativePath}: legacy URL should immediately redirect to ${target} without JavaScript`);
        assert(html.includes(`window.location.replace("${target}" + window.location.search + window.location.hash)`),
            `${entry.relativePath}: legacy redirect should preserve query and fragment`);
        assert(availableHtml.has(resolveLocalCrawlPath(entry.relativePath, target)),
            `${entry.relativePath}: missing legacy redirect target ${target}`);
    } else if (isIndexablePage) {
        assert(refreshTags.length === 0, `${entry.relativePath}: indexable pages should not redirect`);
    }
    const expectedAlternates = isToolPage || isSecondaryUnitPage || isEnglishOnlyPage || isNoindexPage || isLegacyAliasPage ? 0 : getGeneratedLocales().length + 1;
    assert((html.match(/<link rel="alternate" hreflang="/g) || []).length === expectedAlternates, `${entry.relativePath}: hreflang set is incomplete`);
    assert(html.includes(`<link rel="canonical" href="${canonicalUrl}">`), `${entry.relativePath}: canonical is missing or malformed`);
    auditCanonicalTarget(entry, canonicalUrl, {
        isToolPage,
        isNoindexStaticPage: isNoindexPage || isLegacyAliasPage
    });
    auditAdsenseMetadata(entry, html, isIndexablePage);
    auditRobotsMeta(entry, html, {
        isIndexablePage,
        isToolPage,
        isSecondaryUnitPage,
        isEnglishOnlyDuplicate,
        isNoindexStaticPage: isNoindexPage || isLegacyAliasPage
    });
    assert(/<title>[^<]+<\/title>/.test(html), `${entry.relativePath}: title is missing`);
    assert(/<meta name="description" content="[^"]+">/.test(html), `${entry.relativePath}: meta description is missing`);
    auditSocialMetadataConsistency(entry, html, canonicalUrl);
    if (isAppHomePage) {
        auditAppHomeDescription(entry, html);
        auditAppHomeLocalizedImages(entry, html, sourceStaticPage);
    }
    if (isAppPage) {
        auditAppTrustNavigation(entry, html, expectedHtmlLang);
    }
    if (isIndexablePage) {
        indexableMetadata.push({
            locale: entry.locale,
            path: entry.relativePath,
            canonicalUrl,
            title: detach(extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i)),
            description: detach(extractFirstGroup(html, /<meta name="description" content="([^"]+)">/i))
        });
    }
    assertSocialImageMetadata(entry, html, isToolPage);
    auditStaticSocialImageAlt(entry, html, {
        isIndexablePage,
        isExercisePage,
        sourceStaticPage
    });
    auditImagePreloadHints(entry, html, {
        isIndexablePage,
        isHomePage,
        isExercisePage,
        sourceStaticPage
    });
    auditOpenGraphUpdatedTime(entry, html, isIndexablePage);
    auditSitemapLastmodConsistency(entry, html, canonicalUrl, isIndexablePage);
    auditArticleOpenGraphDates(entry, html, isIndexablePage);
    auditNoFutureMetaDates(entry, html);
    auditHeadingStructure(entry, html, isIndexablePage, isToolPage);
    auditMainLandmark(entry, html, isToolPage);
    auditTitleHeadingConsistency(entry, html, isIndexablePage, isToolPage, isAppHomePage);
    if (isEnglishOnlyDuplicate) {
        assert(!sitemapUrls.has(pageUrl), `${entry.relativePath}: duplicate English-only page should not be in sitemap`);
        assert(html.includes('<meta name="robots" content="noindex,follow,noarchive">'), `${entry.relativePath}: duplicate English-only page should be noindex`);
    } else if (isNoindexPage || isLegacyAliasPage) {
        assert(!sitemapUrls.has(pageUrl), `${entry.relativePath}: noindex static page should not be in sitemap`);
        assert(html.includes('<meta name="robots" content="noindex,follow,noarchive">'), `${entry.relativePath}: noindex static page robots meta is incorrect`);
    } else if (!isToolPage && !isSecondaryUnitPage) {
        assert(sitemapUrls.has(canonicalUrl), `${entry.relativePath}: sitemap is missing ${canonicalUrl}`);
        if (isEnglishOnlyPage || canonicalFile.startsWith("kg_")) {
            auditNoSitemapAlternates(entry, canonicalUrl);
        } else {
            auditSitemapAlternates(entry, canonicalFile, canonicalUrl);
            auditHreflangReciprocity(entry, canonicalFile, canonicalUrl);
        }
        auditSitemapImages(entry, canonicalFile, canonicalUrl);
    } else if (isSecondaryUnitPage) {
        assert(!sitemapUrls.has(pageUrl), `${entry.relativePath}: secondary lb page should not be in sitemap`);
        assert(html.includes('<meta name="robots" content="noindex,follow,noarchive">'), `${entry.relativePath}: secondary lb page should be noindex`);
        assert(!html.includes("pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"), `${entry.relativePath}: secondary lb page should not load AdSense script`);
        assert(!html.includes("ins class=\"adsbygoogle\""), `${entry.relativePath}: secondary lb page should not render ad slots`);
    } else {
        assert(!sitemapUrls.has(canonicalUrl), `${entry.relativePath}: noindex tool page should not be in sitemap`);
    }

    auditStructuredData(entry, html, {
        canonicalUrl,
        isIndexable: isIndexablePage,
        isHomePage,
        isExercisePage,
        isStaticContentPage: sourceStaticPage?.kind === "content",
        expectedWebPageTypes: getExpectedWebPageTypes(entry, sourceStaticPage, isExercisePage),
        expectedLanguage: expectedHtmlLang,
        hasVisibleBreadcrumb: /<nav class="breadcrumb" aria-label="/.test(html)
    });

    if (!isToolPage && !isSecondaryUnitPage && !isEnglishOnlyPage && !isNoindexPage && !isLegacyAliasPage) getGeneratedLocales().forEach((locale) => {
        assert(html.includes(`<link rel="alternate" hreflang="${locale.hreflang}" href="${absoluteUrlForFile(canonicalFile, locale.code)}">`), `${entry.relativePath}: ${locale.code} hreflang target is incorrect`);
    });
    if (!isToolPage && !isSecondaryUnitPage && !isEnglishOnlyPage && !isNoindexPage && !isLegacyAliasPage) {
        assert(html.includes(`<link rel="alternate" hreflang="x-default" href="${absoluteUrlForFile(canonicalFile, "en")}">`), `${entry.relativePath}: x-default hreflang target is incorrect`);
        auditOpenGraphLocaleAlternates(entry, html, expectedHtmlLang);
        getGeneratedLocales().forEach((locale) => {
            assert(html.includes(`href="${absoluteUrlForFile(canonicalFile, locale.code)}" data-lang="${locale.code}"`), `${entry.relativePath}: language link for ${locale.code} is incorrect`);
        });
    }

    auditInternalLinks(entry, html, isIndexablePage);
    auditInternalFragmentLinks(entry, html);
    auditDuplicateHtmlIds(entry, html);
    auditCanonicalHomeLinks(entry, html);
    auditTargetBlankLinks(entry, html);
    auditExternalAnchorLinks(entry, html);
    auditLocalAssetReferences(entry, html);
    auditImageAltText(entry, html);
    auditImageDimensions(entry, html);
    auditImageFetchPriority(entry, html);
    auditImageDecoding(entry, html);
    auditDuplicateLinkedImageAlt(entry, html);
    auditNoLinksToEnglishOnlyDuplicates(entry, html, isIndexablePage);

    if (entry.locale === "ko") {
        auditKoreanHtml(entry, html);
    }

    if (entry.locale === "es") {
        auditSpanishHtml(entry, html);
    }

    if (entry.locale === "fr") {
        auditFrenchHtml(entry, html);
    }

    if (entry.locale === "de") {
        auditGermanHtml(entry, html);
    }

    if (entry.locale === "id") {
        auditIndonesianHtml(entry, html);
    }

    if (entry.locale === "en") {
        auditEnglishHtml(entry, html);
    }

    if (entry.locale === "ja" && sourceStaticPage?.englishOnly !== true) {
        auditJapaneseStaticPageHtml(entry, html, Boolean(sourceStaticPage));
    }

    if (entry.locale !== "ja") {
        auditSectionDrift(entry, html);
    }

    if (isExercisePage || sourceStaticPage?.kind === "library") {
        auditExerciseCards(entry, html);
    }

    if (!isToolPage && sourceStaticPage?.kind !== "library") {
        const code = isEnglishOnlyPage ? "en" : entry.locale;
        const source = extractHtmlAttribute(extractFirstMatch(html, /<dialog class="quick-search"[^>]*>/), "data-source");
        const url = new URL(source || "", SITE_ORIGIN + "/" + entry.relativePath);
        assert(url.origin === SITE_ORIGIN && url.pathname + url.search === searchFiles.get(code),
            `${entry.relativePath}: quick search should load the current ${code} exercise index`);
    }

    if (isExercisePage) {
        assert(/<main class="page-main"/.test(html), `${entry.relativePath}: static main wrapper is missing`);
        assert(/<nav class="breadcrumb" aria-label="/.test(html), `${entry.relativePath}: static breadcrumb is missing`);
        assert(html.includes('id="other-workouts"'), `${entry.relativePath}: other workouts section is missing`);
        auditExerciseTitleLocalization(entry, html);
        auditExercisePrimaryImageAlt(entry, html);
        const weight = exerciseFileIndex.byFile.get(entry.file).exercise.metadata.measurementKind === "weight";
        assert(count(html, /<button type="button" data-view=/g) === 3 &&
            html.includes('id="compare-row"') && html.includes('class="bookmark"'),
            `${entry.relativePath}: missing exercise comparison or bookmark controls`);
        assert(html.includes('class="estimate-trigger"') === weight && html.includes('id="estimate-value"') === weight,
            `${entry.relativePath}: only weight exercises should offer a 1RM estimate`);
        auditRecordImageLoading(entry, html);
        assert(count(html, /<li\b[^>]*\bdata-tab="[^"]+"><button type="button" aria-pressed="(?:true|false)">/g) === 4,
            `${entry.relativePath}: missing keyboard-accessible standards filters`);
        auditExerciseCategoryLinks(entry, html);
        auditExerciseUnitDisplay(entry, html);
        auditRenderedTables(entry, html);
        auditExerciseGrowthFeatures(entry, html, isIndexablePage);
        assert(!/<h1 class="section-title"/.test(html), `${entry.relativePath}: section heading is still h1`);
        assert(html.includes("/assets/og/exercises/"), `${entry.relativePath}: dedicated exercise OG image is missing`);
        if (isSecondaryUnitPage) {
            auditNoExerciseArticleOpenGraph(entry, html);
        } else {
            auditExerciseArticleOpenGraph(entry, html);
        }

        const { exercise, unit } = exerciseFileIndex.byFile.get(entry.file);
        const name = getExerciseName(exercise, entry.locale);
        const description = extractFirstGroup(html, /<meta name="description" content="([^"]+)">/i);
        assert(description.includes(escapeAttribute(name)) && !/[{}]/.test(description),
            entry.relativePath + ": missing exercise name or unresolved description placeholder");
        if (dictionary(entry.locale) || baseLanguage(entry.locale) !== entry.locale) {
            assert(description.endsWith("(" + unit + ")"), entry.relativePath + ": missing localized unit in metadata");
        } else {
            const title = extractFirstGroup(html, /<title>([^<]+)<\/title>/);
            const repetition = {
                ja: "1セット", ko: "한 세트", "zh-hans": "每组", "zh-hant": "每組", en: "one set",
                es: "una serie", fr: "une série", de: "pro Satz", id: "satu set", "pt-br": "uma série"
            }[entry.locale];
            assert(weight ? description.includes(unit) && /1RM|one-rep max/.test(description)
                : description.includes(repetition) && !/1RM|one-rep max|(?:kg|lb)表/.test(description),
                entry.relativePath + ": description must distinguish a one-rep max from reps per set");
            if (entry.locale === "ja") {
                const metric = weight ? "平均重量" : "平均回数";
                assert(title.includes(metric) && description.includes(metric) && description.includes("主働筋") &&
                    ["体重別", "年齢別"].every(label => title.includes(label) && description.includes(label)),
                    entry.relativePath + ": missing Japanese comparison details");
                if (unit === "kg") assert(description.includes(standardExample(exercise, "ja")),
                    entry.relativePath + ": bodyweight example must use the displayed reference row");
            }
        }
    }

    if (isHomePage && !isAppHomePage) {
        assert((html.match(/<h2 id="[^"]+-section" class="section-title">/g) || []).length === 7, `${entry.relativePath}: homepage category sections are incomplete`);
    }

    if (!isHomePage && !isToolPage && !isAppShellPage) {
        assert(/<nav class="breadcrumb" aria-label="/.test(html), `${entry.relativePath}: breadcrumb is missing`);
    }

    if (!isExercisePage && sourceStaticPage?.kind !== "library") {
        auditNoCategorySubNav(entry, html);
    }
}

auditIndexableMetadataQuality();
auditIndexableInternalReachability();

if (errors.length) {
    console.error("Site audit failed:\n");
    errors.forEach((error) => console.error(`- ${error}`));
    if (suppressedErrorCount) {
        console.error(`- ... ${suppressedErrorCount} additional errors omitted`);
    }
    process.exit(1);
}

console.log(`Site audit passed for ${htmlEntries.length} HTML files.`);

function auditExerciseCategoryLinks(entry, html) {
    const currentCategoryId = exerciseFileIndex.byFile.get(entry.file)?.exercise?.categoryId || "";

    assert(Boolean(currentCategoryId), `${entry.relativePath}: source exercise category is missing`);
    if (currentCategoryId) {
        assert(html.includes(`id="${currentCategoryId}"`), `${entry.relativePath}: related ${currentCategoryId} section is missing`);
    }

    CATEGORY_SECTION_IDS.forEach((sectionId) => {
        assert(html.includes(`href="exercises.html#${sectionId}"`), `${entry.relativePath}: ${sectionId} category link does not target the exercise library`);
        assert(!html.includes(`href="#${sectionId}"`), `${entry.relativePath}: ${sectionId} category link should not target the long detail-page catalog`);
        assert(!html.includes(`href="index.html#${sectionId}"`), `${entry.relativePath}: ${sectionId} category link still points to the homepage`);
    });
}

function auditSearchFiles() {
    const versions = new Map();
    for (const { code } of getGeneratedLocales()) {
        const path = `assets/search/${code}.json`;
        const raw = readFileSync(join(ROOT, path), "utf8");
        const { items, options } = JSON.parse(raw);
        const hash = createHash("sha256").update(raw).digest("hex").slice(0, 10);
        versions.set(code, `/${path}?v=${hash}`);
        const slugs = new Set(items.map(item => item.slug));
        assert(slugs.size === cardImages.size && items.length === slugs.size, `${path}: expected one result per exercise`);
        assert(options.equipmentFree.length && options.equipmentFree.every(slug => slugs.has(slug)),
            `${path}: invalid equipment-free exercise list`);
        for (const item of items) {
            const image = cardImages.get(item.slug);
            assert(image && item.name && item.category && item.terms &&
                item.image === cardImage(assetHref(image, code), 144),
                `${path}: missing search text or incorrect thumbnail for ${item.slug}`);
        }
    }
    for (const image of cardImages.values()) {
        for (const width of [144, 512]) {
            const file = cardImage(image, width);
            assert(existsSync(join(ROOT, file)), `Missing responsive image: ${file}`);
        }
    }
    return versions;
}

function auditExerciseCards(entry, html) {
    const detailPage = exerciseFileIndex.byFile.get(entry.file);
    const unit = detailPage?.unit || staticPageByFile.get(entry.file)?.unit || "kg";
    if (!detailPage) {
        const filters = new Map(Array.from(html.matchAll(/<button\b[^>]*data-library-category="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g),
            ([, id, content]) => [id, extractHtmlAttribute(extractFirstMatch(content, /<img\b[^>]*>/i), "src")]));
        for (const section of catalogSections) {
            const image = filters.get(section.id);
            assert(section.cards.some((card) => image === assetHref(card.image, entry.locale)),
                `${entry.relativePath}: ${section.id} needs an image from that exercise group`);
        }
    }
    const expectedCount = detailPage ? 12 : exerciseFileIndex.bySlug.size;
    const seen = new Set();
    for (const [anchor, href] of html.matchAll(/<a class="card-link" href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)) {
        const slug = extractHtmlAttribute(anchor, "data-card-slug");
        const image = cardImages.get(slug);
        const tag = extractFirstMatch(anchor, /<img\b[^>]*>/i);
        const label = `${entry.relativePath}: exercise card ${href}`;
        if (detailPage && unit === "kg") {
            assert(extractHtmlAttribute(anchor.split(">")[0], "data-google-vignette") === "false",
                `${label} must allow uninterrupted exercise navigation`);
        }
        assert(exerciseFileIndex.bySlug.has(slug) && href === `${unit}_${slug}.html` && href !== entry.file, `${label} links to the wrong workout or unit`);
        assert(/<div class="name">\s*[^\s<]/.test(anchor), `${label} is missing its accessible name`);
        assert(image && extractHtmlAttribute(tag, "src") === assetHref(image, entry.locale), `${label} needs its catalog image`);
        if (image) {
            const src = assetHref(image, entry.locale);
            assert(extractHtmlAttribute(tag, "srcset") === `${cardImage(src, 144)} 144w, ${cardImage(src, 512)} 512w`,
                `${label} needs responsive versions of the catalog image`);
        }
        assert(extractHtmlAttribute(tag, "loading") === "lazy", `${label} should load its image lazily`);
        assert(!seen.has(slug), `${label} appears twice`);
        seen.add(slug);
    }
    assert(seen.size === expectedCount, `${entry.relativePath}: expected ${expectedCount} distinct exercise cards`);
}

function auditExerciseGrowthFeatures(entry, html, isIndexablePage) {
    const storefront = getLocaleConfig(entry.locale).storefront || "";
    const appStoreUrl = `https://apps.apple.com/${storefront}/app/id${APP_STORE_ID}`;
    const calculatorCount = (html.match(/<section\b(?=[^>]*\bdata-strength-level-tool(?:\s|=|>))[^>]*>/gi) || []).length;
    const smartAppBanners = Array.from(extractHeadMarkup(html).matchAll(/<meta\b(?=[^>]*\bname="apple-itunes-app")[^>]*>/gi), (match) => match[0]);
    const appStoreLinks = Array.from(html.matchAll(/<a\b[^>]*>/gi), (match) => match[0]).filter((tag) => {
        return extractHtmlAttribute(tag, "href").startsWith("https://apps.apple.com/");
    });
    const expectedPlacements = ["exercise_hero", "exercise_mid"];
    if (entry.locale === "ja" && exerciseFileIndex.byFile.get(entry.file).exercise.metadata.measurementKind === "weight") {
        expectedPlacements.push("exercise_result");
    }

    assert(Boolean(storefront), `${entry.relativePath}: App Store storefront is not configured for ${entry.locale}`);
    assert(Buffer.byteLength(html, "utf8") <= 180_000, `${entry.relativePath}: full pre-export exercise HTML exceeds 180 KB (120 KB public budget checked at export)`);
    assert(appStoreLinks.length === expectedPlacements.length, `${entry.relativePath}: direct App Store CTA count is incorrect`);
    appStoreLinks.forEach((tag) => {
        assert(extractHtmlAttribute(tag, "href") === appStoreUrl, `${entry.relativePath}: App Store CTA should use localized URL ${appStoreUrl}`);
        assert(extractHtmlAttribute(tag, "data-analytics-link") === "app-store", `${entry.relativePath}: App Store CTA analytics link is missing`);
        assert(Boolean(extractHtmlAttribute(tag, "data-analytics-placement")), `${entry.relativePath}: App Store CTA analytics placement is missing`);
    });
    expectedPlacements.forEach((placement) => {
        assert(html.includes(`data-analytics-placement="${placement}"`), `${entry.relativePath}: ${placement} App Store analytics placement is missing`);
    });
    assert(!/href="[^"]*#app-store"/i.test(html), `${entry.relativePath}: App Store CTA still detours through the homepage`);
    assert(calculatorCount === 0, `${entry.relativePath}: exercise page should not expose the strength-level calculator`);

    if (isIndexablePage) {
        assert(smartAppBanners.length === 1, `${entry.relativePath}: indexable exercise page should have exactly one Smart App Banner`);
        if (smartAppBanners[0]) {
            assert(extractHtmlAttribute(smartAppBanners[0], "content") === `app-id=${APP_STORE_ID}`, `${entry.relativePath}: Smart App Banner app id is incorrect`);
        }
        const placements = [...html.matchAll(/data-ad-placement-key="([^"]+)"/g)];
        assert(placements.map((match) => match[1]).join(",") === "after-muscles,after-details,before-footer",
            `${entry.relativePath}: expected the original three placements`);
        for (const [index, slot] of placements.entries()) {
            const tag = html.slice(slot.index, html.indexOf(">", slot.index));
            const label = getUiText(entry.locale, "ad");
            assert(extractHtmlAttribute(tag, "aria-label") === `${label} ${index + 1} / 3` &&
                extractHtmlAttribute(tag, "data-ad-label") === label, `${entry.relativePath}: missing ad position or label`);
        }
        const [upper, middle, last] = placements.map((slot) => slot.index);
        const countCards = (from, to) => (html.slice(from, to).match(/<a class="card-link"/g) || []).length;
        assert(upper > html.indexOf('id="Female-By Age"') && upper < html.indexOf('id="about-table"'),
            `${entry.relativePath}: upper placement moved`);
        assert(countCards(upper, middle) === 6 && countCards(middle, last) === 6 &&
            middle > html.indexOf('id="other-workouts"') && last > html.indexOf('class="exercise-library-all"'),
            `${entry.relativePath}: middle placement should be between cards 6 and 7 and last below the list`);
        assert((html.match(/data-ad-slot="3763544828"/g) || []).length === 3 &&
            (html.match(/class="adsbygoogle"/g) || []).length === 3, `${entry.relativePath}: ad unit mismatch`);
        const formats = [...html.matchAll(/<ins class="adsbygoogle"[^>]*>/g)]
            .map(([tag]) => extractHtmlAttribute(tag, "data-ad-format"));
        assert(formats.join(",") === "horizontal,horizontal,auto",
            `${entry.relativePath}: expected two horizontal units followed by one automatic unit`);
        assert(/<body class="[^"]*\bgoogle-anno-skip\b/.test(html) && !html.includes("data-overlays="),
            `${entry.relativePath}: exercise pages should exclude ad intents and respect anchor settings`);
        const navigation = extractFirstMatch(html, /<header\b[\s\S]*?<\/header>/);
        const languages = [...navigation.matchAll(/<a\b[^>]*data-lang=[^>]*>/g)].map(([tag]) => tag);
        const controls = extractFirstMatch(html, /<div class="reading-title">[\s\S]*?<\/div>/);
        const units = [...controls.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag);
        assert(languages.length === getGeneratedLocales().length && units.length === 2 &&
            units[0].includes(`href="${entry.file}"`) && units[0].includes('aria-current="page"') &&
            units[1].includes(`href="${entry.file.replace(/^kg_/, "lb_")}"`) &&
            [...languages, ...units].every(tag => extractHtmlAttribute(tag, "data-google-vignette") === "false"),
            `${entry.relativePath}: unit and language changes should skip full-screen ads`);
        const returns = html.match(/<a\b[^>]*href="[^"]*exercises\.html(?:#[^"]*)?"[^>]*>/g) || [];
        assert(returns.length > 0 && returns.every(tag => extractHtmlAttribute(tag, "data-google-vignette") === "false"),
            `${entry.relativePath}: returning to the library should skip full-screen ads`);
    } else {
        assert(smartAppBanners.length === 0, `${entry.relativePath}: noindex secondary-unit page should not have a Smart App Banner`);
    }
}

function auditRenderedTables(entry, html) {
    const exercise = exerciseFileIndex.byFile.get(entry.file).exercise;
    const unit = entry.file.startsWith("kg_") ? "kg" : "lb";
    const variant = exercise.variants[unit];
    const average = (text) => text.match(/<table class="average-section-table">([\s\S]*?)<\/table>/)?.[1] || "";
    const cells = (text) => [...text.matchAll(/<td>([^<]*)<\/td>/g)].map((match) => match[1]).join("|");
    assert(cells(average(html)) === cells(average(variant.averageBlock)), `${entry.relativePath}: average values changed`);
    assert(average(html).includes('scope="row"') && average(html).includes('scope="col"'),
        `${entry.relativePath}: missing average table headers`);
    const body = (text, id) => text.split(`id="${id}"`)[1]?.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] || "";
    for (const gender of ["Male", "Female"]) {
        for (const axis of ["bodyweight", "Age"]) {
            const id = `${gender}-By ${axis}`;
            const actual = body(html, id);
            const expected = body(variant.standardsBlock, id);
            // Source consistency, missing data and tier ordering are checked
            // independently by audit-standards.mjs before any pages are built.
            const raw = actual.replaceAll('<th scope="row">', "<td>").replaceAll("</th>", "</td>");
            assert(expected && actual.includes('scope="row"') && cells(raw) === cells(expected),
                `${entry.relativePath}: ${id} headers, rows or numbers changed during rendering`);
        }
    }
    assert((html.match(/<small class="head-unit">/g) || []).length === 2, `${entry.relativePath}: missing bodyweight units`);
    if (exercise.image.src.endsWith("-gif.webp")) {
        assert(html.includes('media="(prefers-reduced-motion: reduce)" srcset=') && html.includes('class="motion-toggle"'),
            `${entry.relativePath}: moving example needs a still option`);
    }
}

function auditRecordImageLoading(entry, html) {
    Array.from(html.matchAll(/<img\b[^>]*(?:official-icon|profile-photo|countryflags\.com)[^>]*>/gi)).forEach((match) => {
        const tag = match[0];

        assert(/\sloading="lazy"/i.test(tag), `${entry.relativePath}: record image should use native lazy loading`);
        assert(/\sdecoding="async"/i.test(tag), `${entry.relativePath}: record image should use async decoding`);
    });
}

function auditRobotsTxt() {
    const robotsPath = join(ROOT, "robots.txt");
    assert(existsSync(robotsPath), "robots.txt: file is missing");
    if (!existsSync(robotsPath)) {
        return;
    }

    const robots = readFileSync(robotsPath, "utf8");
    assert(/User-agent:\s*\*/i.test(robots), "robots.txt: default User-agent rule is missing");
    const allowLines = Array.from(robots.matchAll(/^Allow:\s*(\S+)\s*$/gmi)).map((match) => match[1]);
    assert(allowLines.length === 1 && allowLines[0] === "/", "robots.txt: canonical Allow: / rule is missing or duplicated");
    const sitemapLines = Array.from(robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gmi)).map((match) => match[1]);
    assert(sitemapLines.length === 1 && sitemapLines[0] === `${SITE_ORIGIN}/sitemap.xml`, "robots.txt: canonical sitemap URL is missing or duplicated");
    assert(!/^Disallow:/gmi.test(robots), "robots.txt: site should not publish Disallow rules");
}

function auditCanonicalHostConfig() {
    const cnamePath = join(ROOT, "CNAME");
    assert(existsSync(cnamePath), "CNAME: file is missing");
    if (!existsSync(cnamePath)) {
        return;
    }

    const lines = readFileSync(cnamePath, "utf8")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
    const expectedHost = new URL(SITE_ORIGIN).hostname;

    assert(lines.length === 1, "CNAME: expected exactly one canonical host");
    assert(lines[0] === expectedHost, `CNAME: canonical host should be ${expectedHost}`);
    assert(!/^https?:\/\//i.test(lines[0] || "") && !/\//.test(lines[0] || ""), "CNAME: host should not include protocol or path");
}

function auditAdsTxt() {
    const adsPath = join(ROOT, "ads.txt");

    assert(existsSync(adsPath), "ads.txt: file is missing");
    if (!existsSync(adsPath)) {
        return;
    }

    const sellerLines = readFileSync(adsPath, "utf8")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#"));

    assert(sellerLines.length === 1, "ads.txt: expected exactly one authorized seller line");
    assert(sellerLines[0] === ADS_TXT_LINE, "ads.txt: AdSense seller line should match the site client id");
}

function auditBrowserSecurity(entry, html, { isToolPage, ads, redirectTo }) {
    const check = (condition, message) => assert(condition, `${entry.relativePath}: ${message}`);
    const policy = extractFirstGroup(html, /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    const referrer = isToolPage ? "no-referrer" : "strict-origin-when-cross-origin";
    check(/<head>\s*<meta charset="UTF-8">\s*<meta http-equiv="Content-Security-Policy"/.test(html) &&
        count(html, /<meta\b[^>]*content-security-policy/gi) === 1, "CSP must follow the charset before all resources");
    check(html.includes(`<meta name="referrer" content="${referrer}">`) &&
        count(html, /<meta\b[^>]*name=["']referrer["']/gi) === 1, "unexpected referrer policy");
    check(!/<[a-z][^>]*\son[a-z]+\s*=/i.test(html), "inline event handler");
    check(!/\s(?:href|src|action)\s*=\s*["']?\s*(?:javascript:|data:|http:|\/\/)/i.test(html), "unexpected resource or link scheme");
    if (isToolPage) {
        check(!/<(?:script|input|form|iframe)\b/i.test(html), "inactive PDF page must not accept data or run scripts");
        check(["default-src 'none'", "script-src 'none'", "form-action 'none'", "base-uri 'none'"]
            .every(rule => policy.split("; ").includes(rule)), "inactive PDF page policy is incomplete");
        return;
    }

    const expected = pageSecurity({ ads, redirectTo, file: entry.file, nested: entry.relativePath.includes("/") });
    check(policy === expected.policy, "browser policy differs from the page template");
    if (!ads) {
        const collector = "https://stats.g.doubleclick.net/g/collect";
        const connections = policy.split("; ").find(rule => rule.startsWith("connect-src "))?.split(" ") || [];
        check(connections.includes(collector) && !connections.includes("https:") &&
            policy.split(/[;\s]+/).filter(value => value.includes("doubleclick.net")).join(" ") === collector,
            "allow only the Google measurement endpoint via connect-src on non-ad pages");
    }
    const scriptSources = policy.split("; ").find(rule => rule.startsWith("script-src "))?.split(" ") || [];
    check(scriptSources.includes("'strict-dynamic'") && !scriptSources.some(value => value.startsWith("'unsafe-")),
        "script policy must enforce trusted scripts");
    check(html.includes(`gtag/js?id=${ANALYTICS_ID}`), "current GA script is missing");
    const expectedScripts = [expected.redirect || expected.appLoader, expected.bootstrap];
    if (ads) expectedScripts.push(adSlotScript, adSlotScript, adSlotScript);
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
        .filter(([, attrs]) => attrs !== ' type="application/ld+json"');
    check(scripts.length === expectedScripts.length && scripts.every(([, attrs, code], index) =>
        !attrs && code === expectedScripts[index] && scriptSources.includes(scriptHash(code))),
        "unexpected, missing or unapproved script");
}

function auditAdsenseMetadata(entry, html, isIndexablePage) {
    const scriptClients = Array.from(html.matchAll(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=([^"&\s]+)/gi)).map((match) => match[1]);
    const slotClients = Array.from(html.matchAll(/\bdata-ad-client="([^"]+)"/gi)).map((match) => match[1]);
    const adSlots = (html.match(/\bclass="adsbygoogle"/g) || []).length;

    [...scriptClients, ...slotClients].forEach((client) => {
        assert(client === ADSENSE_CLIENT_ID, `${entry.relativePath}: AdSense client id should be ${ADSENSE_CLIENT_ID}`);
    });

    if (!isIndexablePage) {
        assert(scriptClients.length === 0, `${entry.relativePath}: noindex page should not load AdSense script`);
        assert(slotClients.length === 0 && adSlots === 0, `${entry.relativePath}: noindex page should not render AdSense slots`);
        return;
    }

    if (adSlots > 0) {
        assert(scriptClients.length === 1, `${entry.relativePath}: AdSense pages should load exactly one AdSense script`);
        assert(slotClients.length === adSlots, `${entry.relativePath}: every AdSense slot should declare the site client id`);
    }
}

function auditAssetStylesheetFiles() {
    const staleAssetStylesheetPath = join(ROOT, "assets/styles.css");
    if (!existsSync(staleAssetStylesheetPath)) {
        return;
    }

    const content = readFileSync(staleAssetStylesheetPath, "utf8").trimStart();
    assert(!/^<!doctype html/i.test(content) && !/^<html\b/i.test(content), "assets/styles.css: stale HTML document should not be served as CSS");
}

function auditFontLoadingHints(entry, html, expectedHtmlLang, isToolPage) {
    if (isToolPage) {
        return;
    }

    const head = extractHeadMarkup(html);
    const preconnectTags = Array.from(head.matchAll(/<link\b(?=[^>]*\brel="preconnect")[^>]*>/gi)).map((match) => match[0]);
    const googleApis = preconnectTags.filter((tag) => extractHtmlAttribute(tag, "href") === "https://fonts.googleapis.com");
    const googleStatic = preconnectTags.filter((tag) => extractHtmlAttribute(tag, "href") === "https://fonts.gstatic.com");
    const fontStylesheets = Array.from(head.matchAll(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="https:\/\/fonts\.googleapis\.com\/css2\?)[^>]*>/gi)).map((match) => match[0]);
    const expectedFamily = getExpectedFontFamily(entry, expectedHtmlLang);

    assert(googleApis.length === 1, `${entry.relativePath}: expected exactly one Google Fonts preconnect`);
    assert(googleStatic.length === 1, `${entry.relativePath}: expected exactly one Google Fonts static preconnect`);
    if (googleStatic[0]) {
        assert(/\scrossorigin(?:[\s=>]|$)/i.test(googleStatic[0]), `${entry.relativePath}: fonts.gstatic.com preconnect should include crossorigin`);
    }
    assert(fontStylesheets.length === 1, `${entry.relativePath}: expected exactly one Google Fonts stylesheet`);
    if (fontStylesheets[0]) {
        const href = extractHtmlAttribute(fontStylesheets[0], "href");
        assert(href.includes(`family=${expectedFamily}:wght@100..900`), `${entry.relativePath}: Google Fonts family should be ${expectedFamily}`);
        assert(href.includes("display=swap"), `${entry.relativePath}: Google Fonts stylesheet should use display=swap`);
    }
}

function getExpectedFontFamily(entry) {
    return fontFamily(entry.locale);
}

function auditWebAppMetadataFiles() {
    const manifestPaths = ["assets/manifest.json", "assets/site.webmanifest", "site.webmanifest"];
    const manifests = manifestPaths.map((relativePath) => [relativePath, readManifestJson(relativePath)]);
    const referenceManifest = JSON.stringify(manifests[0][1]);

    manifests.forEach(([relativePath, manifest]) => {
        assert(JSON.stringify(manifest) === referenceManifest, `${relativePath}: web app manifest should match assets/manifest.json`);
        assert(manifest.name === "Shiba", `${relativePath}: manifest name should match the current app brand`);
        assert(manifest.short_name === "Shiba", `${relativePath}: manifest short_name should match the current app brand`);
        assert(manifest.description === MANIFEST_DESCRIPTION, `${relativePath}: manifest description should match the current homepage positioning`);
        assert(!String(manifest.description || "").includes("ワークアウトデータベース"), `${relativePath}: legacy database-only manifest description remains`);
        assert(manifest.id === "/", `${relativePath}: manifest id should be canonical root`);
        assert(manifest.start_url === "/", `${relativePath}: manifest start_url should be canonical root`);
        assert(manifest.scope === "/", `${relativePath}: manifest scope should be canonical root`);
        assert(manifest.lang === "ja", `${relativePath}: manifest lang should be ja`);
        assert(manifest.dir === "ltr", `${relativePath}: manifest dir should be ltr`);
        assert(manifest.theme_color === THEME_COLOR, `${relativePath}: manifest theme_color is incorrect`);
        assert(manifest.background_color === BACKGROUND_COLOR, `${relativePath}: manifest background_color is incorrect`);
        assert(manifest.display === "standalone", `${relativePath}: manifest display is incorrect`);
        assert(manifest.orientation === "any", `${relativePath}: manifest orientation is incorrect`);
        assert(Array.isArray(manifest.icons) && manifest.icons.length >= 2, `${relativePath}: manifest icons are missing`);

        (manifest.icons || []).forEach((icon) => {
            assert(/^\/assets\/android-chrome-\d+x\d+\.png$/.test(icon.src || ""), `${relativePath}: manifest icon src is not a canonical asset path`);
            assert(/^\d+x\d+$/.test(icon.sizes || ""), `${relativePath}: manifest icon size is invalid`);
            assert(icon.type === "image/png", `${relativePath}: manifest icon type should be image/png`);
            assert(icon.purpose === "any", `${relativePath}: manifest icon purpose should be any`);
            const resolved = resolveLocalCrawlPath(relativePath, icon.src);
            assert(Boolean(resolved), `${relativePath}: manifest icon cannot be resolved ${icon.src}`);
            if (resolved) {
                assertLocalFileExists(relativePath, resolved, icon.src);
            }
        });
    });

    ["browserconfig.xml", "assets/browserconfig.xml"].forEach((relativePath) => {
        assert(existsSync(join(ROOT, relativePath)), `${relativePath}: browserconfig is missing`);
        if (!existsSync(join(ROOT, relativePath))) {
            return;
        }

        const xml = readFileSync(join(ROOT, relativePath), "utf8");
        assert(!xml.includes("/mstile-"), `${relativePath}: browserconfig references legacy missing mstile assets`);
        [
            "/assets/site-tile-70x70.png",
            "/assets/site-tile-150x150.png",
            "/assets/site-tile-310x150.png",
            "/assets/site-tile-310x310.png"
        ].forEach((asset) => {
            assert(xml.includes(asset), `${relativePath}: browserconfig is missing ${asset}`);
            assertLocalFileExists(relativePath, resolveLocalCrawlPath(relativePath, asset), asset);
        });
        assert(xml.includes(`<TileColor>${THEME_COLOR}</TileColor>`), `${relativePath}: browserconfig TileColor is incorrect`);
    });
}

function auditStaticPageSourceLocalization() {
    const generatedLocales = getGeneratedLocales().filter((locale) => locale.code !== "ja");

    staticPageByFile.forEach((page) => {
        if (page.englishOnly === true) {
            return;
        }
        const sourcePath = `src/pages/${page.file === "index.html" ? "home.json" : page.file.replace(/\.html$/, ".json")}`;

        generatedLocales.forEach((locale) => {
            const localizedPage = localizeStaticPage(page, locale.code);
            assert(Boolean(localizedPage), `${sourcePath}: missing ${locale.code} localization`);
            if (!localizedPage) {
                return;
            }

            ["title", "description", "heading"].forEach((field) => {
                assert(Boolean(String(localizedPage[field] || "").trim()), `${sourcePath}: missing ${locale.code} ${field}`);
            });
        });
    });
}

function auditStaticPageSourceSocialImages() {
    staticPageByFile.forEach((page) => {
        if (page.noindex === true || !["home", "content", "library"].includes(page.kind)) {
            return;
        }

        const sourcePath = `src/pages/${page.file === "index.html" ? "home.json" : page.file.replace(/\.html$/, ".json")}`;
        assert(Boolean(page.ogImage), `${sourcePath}: indexable static page should define a representative ogImage`);
        assert(page.ogImage !== DEFAULT_OG_IMAGE, `${sourcePath}: indexable static page should not use the generic default ogImage`);
        const resolved = resolveLocalCrawlPath(sourcePath, page.ogImage);
        assert(Boolean(resolved), `${sourcePath}: ogImage should resolve to a local crawlable asset`);
        if (resolved) {
            assertLocalFileExists(sourcePath, resolved, page.ogImage);
        }
    });
}

function auditOgSvgAssetReferences() {
    ["assets/og/exercises", "assets/og/discovery"].forEach((relativeDir) => {
        const dir = join(ROOT, relativeDir);
        if (!existsSync(dir)) {
            return;
        }

        readdirSync(dir)
            .filter((file) => file.endsWith(".svg"))
            .forEach((file) => {
                const relativePath = `${relativeDir}/${file}`;
                const svg = readFileSync(join(ROOT, relativePath), "utf8");

                Array.from(svg.matchAll(/<image\b[^>]*\shref="([^"]+)"/gi)).forEach((match) => {
                    const href = match[1];
                    assert(/^https:\/\/shibamuscle\.com\/assets\//.test(href), `${relativePath}: OG SVG image href should be an absolute HTTPS asset URL`);
                    const resolved = resolveLocalCrawlPath(relativePath, href);
                    assert(Boolean(resolved), `${relativePath}: OG SVG image href cannot be resolved ${href}`);
                    if (resolved) {
                        assertLocalFileExists(relativePath, resolved, href);
                    }
                });
            });
    });
}

function readManifestJson(relativePath) {
    assert(existsSync(join(ROOT, relativePath)), `${relativePath}: web app manifest is missing`);
    if (!existsSync(join(ROOT, relativePath))) {
        return {};
    }

    try {
        return JSON.parse(readFileSync(join(ROOT, relativePath), "utf8"));
    } catch (error) {
        assert(false, `${relativePath}: web app manifest is invalid JSON (${error.message})`);
        return {};
    }
}

function auditHtmlAppIconMetadata(entry, html) {
    assert(html.includes(`<meta name="msapplication-TileColor" content="${THEME_COLOR}">`), `${entry.relativePath}: msapplication TileColor should match the app theme`);
    assert(/<meta name="msapplication-config" content="[^"]*assets\/browserconfig\.xml\?v=shiba-4892f51d">/.test(html), `${entry.relativePath}: msapplication browserconfig reference is missing`);
    assert(/<link rel="manifest" href="[^"]*assets\/manifest\.json\?v=shiba-4892f51d">/.test(html), `${entry.relativePath}: web app manifest reference is missing`);
}

function auditSitemapProtocolLimits() {
    assert(sitemapUrls.size <= 50000, "sitemap.xml: sitemap should not contain more than 50,000 URLs");
    assert(Buffer.byteLength(sitemap, "utf8") <= 50 * 1024 * 1024, "sitemap.xml: sitemap should not exceed 50MB uncompressed");
}

function auditSitemapUrlOrdering() {
    const listedUrls = sitemapUrlBlocks.map((match) => match[1]);
    const sortedUrls = [...listedUrls].sort((left, right) => left.localeCompare(right));

    assert(JSON.stringify(listedUrls) === JSON.stringify(sortedUrls), "sitemap.xml: URL entries should be sorted for stable crawl metadata");
}

function auditSitemapLocTargets() {
    sitemapUrls.forEach((url) => {
        const relativePath = resolveSitemapUrlPath(url);
        assert(Boolean(relativePath), `sitemap.xml: invalid or non-canonical URL ${url}`);
        if (!relativePath) {
            return;
        }

        assert(availableHtml.has(relativePath), `sitemap.xml: URL does not map to generated HTML (${url})`);
        assert(!relativePath.endsWith("Shift2ics.html"), `sitemap.xml: noindex tool page should not be listed (${url})`);
        assert(!/(^|\/)lb_[^/]+\.html$/.test(relativePath), `sitemap.xml: secondary lb page should not be listed (${url})`);
    });
}

function auditSitemapIndexableCoverage() {
    const expectedUrls = new Set(htmlEntries
        .filter((entry) => !isNoindexHtmlEntry(entry))
        .map((entry) => {
            const staticPage = staticPageByFile.get(entry.file);
            const locale = staticPage?.englishOnly === true ? "ja" : entry.locale;

            return absoluteUrlForFile(entry.file, locale);
        }));

    assert(sitemapUrls.size === expectedUrls.size, `sitemap.xml: expected ${expectedUrls.size} indexable URLs, found ${sitemapUrls.size}`);
    expectedUrls.forEach((url) => {
        assert(sitemapUrls.has(url), `sitemap.xml: missing indexable URL ${url}`);
    });
    sitemapUrls.forEach((url) => {
        assert(expectedUrls.has(url), `sitemap.xml: URL should not be listed because it is not indexable ${url}`);
    });
}

function resolveSitemapUrlPath(url) {
    try {
        const parsed = new URL(url);
        if (parsed.origin !== SITE_ORIGIN || parsed.search || parsed.hash) {
            return "";
        }

        const pathname = decodeURIComponent(parsed.pathname);
        if (pathname === "/") {
            return "index.html";
        }
        if (/\/$/.test(pathname)) {
            return `${pathname.replace(/^\//, "")}index.html`;
        }
        if (!/\.html$/.test(pathname)) {
            return "";
        }

        return pathname.replace(/^\//, "");
    } catch {
        return "";
    }
}

function readHeadByRelativePath(relativePath) {
    if (!headCache.has(relativePath)) {
        const html = readBuildHtml(join(ROOT, relativePath));
        const headEnd = html.indexOf("</head>");
        headCache.set(relativePath, headEnd === -1 ? html : detach(html.slice(0, headEnd)));
    }

    return headCache.get(relativePath);
}

function auditSitemapImageFiles() {
    Array.from(sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)).forEach((match) => {
        const resolved = resolveLocalCrawlPath("sitemap.xml", match[1]);
        if (resolved) {
            assertLocalFileExists("sitemap.xml", resolved, match[1]);
        }
    });
}

function auditImageSitemapMarkup() {
    ["caption", "geo_location", "title", "license"].forEach((tag) => {
        assert(!sitemap.includes(`<image:${tag}>`), `sitemap.xml: deprecated image sitemap tag image:${tag} should not be emitted`);
    });

    sitemapUrlBlocks.forEach((match) => {
        const url = match[1];
        const block = match[0];
        const imageBlocks = Array.from(block.matchAll(/<image:image>([\s\S]*?)<\/image:image>/g)).map((imageMatch) => imageMatch[1]);
        const imageLocs = imageBlocks.flatMap((imageBlock) => {
            return Array.from(imageBlock.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)).map((locMatch) => locMatch[1]);
        });

        assert(imageBlocks.length <= 1000, `sitemap.xml: ${url} has more than 1000 image entries`);
        assert(new Set(imageLocs).size === imageLocs.length, `sitemap.xml: ${url} image URLs should be unique`);
        imageBlocks.forEach((imageBlock) => {
            const locs = Array.from(imageBlock.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)).map((locMatch) => locMatch[1]);
            assert(locs.length === 1, `sitemap.xml: ${url} image block should contain exactly one image:loc`);
            locs.forEach((imageUrl) => auditSitemapImageLoc(url, imageUrl));
        });
    });
}

function auditSitemapImageLoc(pageUrl, imageUrl) {
    assert(/^https:\/\/shibamuscle\.com\/assets\//.test(imageUrl), `sitemap.xml: ${pageUrl} image URL should be an absolute HTTPS asset URL`);
    let parsed;
    try {
        parsed = new URL(imageUrl);
    } catch {
        assert(false, `sitemap.xml: ${pageUrl} image URL is invalid (${imageUrl})`);
        return;
    }

    assert(parsed.origin === SITE_ORIGIN, `sitemap.xml: ${pageUrl} image URL should use the canonical origin (${imageUrl})`);
    assert(!parsed.search && !parsed.hash, `sitemap.xml: ${pageUrl} image URL should not include query strings or fragments (${imageUrl})`);

    const resolved = resolveLocalCrawlPath("sitemap.xml", imageUrl);
    assert(Boolean(resolved), `sitemap.xml: ${pageUrl} image URL cannot be resolved (${imageUrl})`);
    if (resolved) {
        assertLocalFileExists("sitemap.xml", resolved, imageUrl);
    }
}

function auditImageAltText(entry, html) {
    const bareFlagAlts = new Set([
        "UK",
        "Japan",
        "Korea",
        "Spain",
        "China",
        "France",
        "Germany",
        "Indonesia",
        "Deutschland",
        "Spanien",
        "Frankreich"
    ]);

    Array.from(html.matchAll(/<img\b[^>]*>/gi)).forEach((match) => {
        const tag = match[0];
        const hasAltAttribute = /\salt=(?:"[^"]*"|'[^']*'|[^\s>]+)/i.test(tag);
        const alt = decodeAuditHtml(extractHtmlAttribute(tag, "alt")).trim();
        const src = decodeAuditHtml(extractHtmlAttribute(tag, "src")).trim();

        assert(hasAltAttribute, `${entry.relativePath}: image alt attribute is missing`);
        if (!hasAltAttribute) {
            return;
        }
        if (!alt) {
            assert(isDecorativeImageHidden(tag), `${entry.relativePath}: decorative image with empty alt should be hidden from assistive tech`);
        } else {
            assert(alt !== src, `${entry.relativePath}: image alt should not duplicate the image src`);
            assert(!looksLikeImageFilename(alt), `${entry.relativePath}: image alt should describe the image, not a filename`);
            assert(!/^https?:\/\//i.test(alt), `${entry.relativePath}: image alt should describe the image, not a URL`);
        }
        if (/\blink-icon\b/.test(tag)) {
            assert(alt === "", `${entry.relativePath}: decorative footer link icon alt should be empty`);
            assert(/\saria-hidden="true"/i.test(tag), `${entry.relativePath}: decorative footer link icon should be aria-hidden`);
        }
        if (/\bflag-icon\b/.test(tag)) {
            assert(!bareFlagAlts.has(alt), `${entry.relativePath}: flag image alt should describe the flag, not just "${alt}"`);
            if (/countryflags\.com/i.test(tag)) {
                assert(isDescriptiveFlagAlt(alt), `${entry.relativePath}: external country flag image alt should describe the flag`);
            }
        }
    });
}

function isDecorativeImageHidden(tag) {
    return /\saria-hidden="true"/i.test(tag) || /\srole="(?:presentation|none)"/i.test(tag);
}

function auditImageDimensions(entry, html) {
    Array.from(html.matchAll(/<img\b[^>]*>/gi)).forEach((match) => {
        const tag = match[0];
        const width = tag.match(/\swidth="([^"]+)"/i)?.[1] || "";
        const height = tag.match(/\sheight="([^"]+)"/i)?.[1] || "";

        assert(isPositiveIntegerString(width), `${entry.relativePath}: image width attribute is missing or invalid`);
        assert(isPositiveIntegerString(height), `${entry.relativePath}: image height attribute is missing or invalid`);
        if (!isPositiveIntegerString(width) || !isPositiveIntegerString(height)) {
            return;
        }

        const src = extractHtmlAttribute(tag, "src");
        const resolved = resolveLocalCrawlPath(entry.relativePath, src);
        if (!resolved || !isDimensionAuditableImage(resolved)) {
            return;
        }

        const dimensions = readLocalImageDimensions(resolved);
        assert(Boolean(dimensions), `${entry.relativePath}: image dimensions could not be read for ${src}`);
        if (!dimensions) {
            return;
        }

        assert(Number(width) === dimensions.width, `${entry.relativePath}: image width ${width} does not match ${src} intrinsic width ${dimensions.width}`);
        assert(Number(height) === dimensions.height, `${entry.relativePath}: image height ${height} does not match ${src} intrinsic height ${dimensions.height}`);
    });
}

function auditImageFetchPriority(entry, html) {
    Array.from(html.matchAll(/<img\b[^>]*>/gi)).forEach((match) => {
        const tag = match[0];
        if (/\sloading="lazy"/i.test(tag)) {
            assert(/\sfetchpriority="low"/i.test(tag), `${entry.relativePath}: lazy image should use fetchpriority=low`);
            assert(!/\sfetchpriority="high"/i.test(tag), `${entry.relativePath}: lazy image should not use fetchpriority=high`);
        }

        if (/\sfetchpriority="high"/i.test(tag)) {
            assert(!/\sloading="lazy"/i.test(tag), `${entry.relativePath}: high-priority image should not be lazy-loaded`);
        }
    });
}

function auditImageDecoding(entry, html) {
    Array.from(html.matchAll(/<img\b[^>]*>/gi)).forEach((match) => {
        const tag = match[0];
        if (/\sloading="lazy"/i.test(tag)) {
            assert(/\sdecoding="async"/i.test(tag), `${entry.relativePath}: lazy image should use decoding=async`);
        }
    });
}

function auditDuplicateLinkedImageAlt(entry, html) {
    Array.from(html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)).forEach((match) => {
        const anchor = match[0];
        const imageAlts = Array.from(anchor.matchAll(/<img\b[^>]*\salt="([^"]*)"[^>]*>/gi))
            .map((altMatch) => normalizeAuditText(altMatch[1]))
            .filter(Boolean);
        if (!imageAlts.length) {
            return;
        }

        const visibleText = normalizeAuditText(anchor.replace(/<img\b[^>]*>/gi, " ").replace(/<[^>]+>/g, " "));
        imageAlts.forEach((alt) => {
            assert(alt !== visibleText, `${entry.relativePath}: linked image alt duplicates adjacent link text (${alt})`);
        });
    });
}

function normalizeAuditText(value) {
    return decodeAuditHtml(String(value || ""))
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

function decodeAuditHtml(value) {
    return String(value || "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, "\"")
        .replace(/&#39;/g, "'");
}

function auditImagePreloadHints(entry, html, { isIndexablePage, isHomePage, isExercisePage, sourceStaticPage }) {
    const preloadTags = Array.from(html.matchAll(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*>/gi)).map((match) => match[0]);

    if (!isIndexablePage) {
        assert(preloadTags.length === 0, `${entry.relativePath}: noindex page should not preload LCP images`);
        return;
    }

    const expectedHref = getExpectedLcpImageHref(entry, { isHomePage, isExercisePage, sourceStaticPage });
    if (!expectedHref) {
        assert(preloadTags.length === 0, `${entry.relativePath}: page should not preload non-LCP images`);
        return;
    }

    assert(preloadTags.length === 1, `${entry.relativePath}: expected exactly one LCP image preload`);
    const preloadTag = preloadTags[0] || "";
    assert(preloadTag.includes(`href="${expectedHref}"`), `${entry.relativePath}: LCP image preload href is incorrect`);
    assert(/\bfetchpriority="high"/i.test(preloadTag), `${entry.relativePath}: LCP image preload should use fetchpriority=high`);
    assert(hasHighPriorityImage(html, expectedHref), `${entry.relativePath}: preloaded LCP image should match a high-priority img tag`);
}

function getExpectedLcpImageHref(entry, { isHomePage, isExercisePage, sourceStaticPage }) {
    if (isHomePage) {
        const resourceLocale = entry.relativePath === "ja/index.html"
            ? "en"
            : entry.relativePath === "index.html"
                ? "ja"
                : entry.locale;
        const localizedPage = sourceStaticPage
            ? localizeStaticPageForAudit(sourceStaticPage, entry.locale)
            : null;
        const file = localizedPage.appImages.analytics;
        const hash = createHash("sha256").update(readFileSync(join(ROOT, "assets", file))).digest("hex").slice(0, 10);
        return `${assetHref(file, resourceLocale)}?v=${hash}`;
    }

    if (isExercisePage && entry.file.startsWith("kg_")) {
        const exercise = exerciseFileIndex.byFile.get(entry.file)?.exercise;
        return exercise?.image?.src ? assetHref(exercise.image.src, entry.locale) : "";
    }

    return "";
}

function hasHighPriorityImage(html, expectedHref) {
    return Array.from(html.matchAll(/<img\b[^>]*>/gi)).some((match) => {
        const tag = match[0];
        return tag.includes(`src="${expectedHref}"`) && /\bfetchpriority="high"/i.test(tag);
    });
}

function isDescriptiveFlagAlt(value) {
    return /flag|国旗|國旗|국기|Bandera|Drapeau|Flagge|Bendera|Bandeira/i.test(value);
}

function auditIndexableMetadataQuality() {
    auditUniqueMetadataField("title");
    auditUniqueMetadataField("description");
    indexableMetadata.forEach((page) => {
        const titleLength = countCharacters(page.title);
        const descriptionLength = countCharacters(page.description);
        assert(titleLength >= 12 && titleLength <= 75, `${page.path}: title length should stay between 12 and 75 characters`);
        assert(descriptionLength >= 45 && descriptionLength <= 180, `${page.path}: description length should stay between 45 and 180 characters`);
        assert(page.title !== page.description, `${page.path}: title and description should not be identical`);
        if (page.path.endsWith("about.html")) {
            assert((page.title.match(/Shiba Muscle/g) || []).length === 1, page.path + ": About title should name Shiba Muscle once");
        } else {
            assert(hasBrandedTitleShape(page.title), `${page.path}: title should combine page-specific copy with Shiba or Shiba Muscle branding`);
        }
        assert(!containsRawUrl(page.title), `${page.path}: title should not contain a raw URL`);
        assert(!containsRawUrl(page.description), `${page.path}: description should not contain a raw URL`);
        assert(!containsImageFilename(page.title), `${page.path}: title should not contain an image filename`);
        assert(!containsImageFilename(page.description), `${page.path}: description should not contain an image filename`);
    });
}

function hasBrandedTitleShape(title) {
    const parts = String(title || "").split(/\s+\|\s+/).map((part) => part.trim());

    return parts.length === 2
        && parts.every(Boolean)
        && parts.some((part) => part === "Shiba" || part === "Shiba Muscle");
}

function containsRawUrl(value) {
    return /https?:\/\//i.test(value || "");
}

function containsImageFilename(value) {
    return /(?:^|[\s/])[\w.-]+\.(?:png|jpe?g|webp|gif|svg)(?:$|[\s?#])/i.test(value || "");
}

function auditIndexableInternalReachability() {
    const indexablePages = htmlEntries
        .filter((entry) => !isNoindexHtmlEntry(entry))
        .map((entry) => {
            const html = readBuildHtml(entry.path);
            const canonicalUrl = extractFirstGroup(html, /<link rel="canonical" href="([^"]+)">/i);
            return {
                ...entry,
                canonicalPath: resolveLocalCrawlPath(entry.relativePath, canonicalUrl)
            };
        })
        .filter((entry) => entry.canonicalPath);
    const indexablePaths = new Set(indexablePages.map((entry) => entry.canonicalPath));
    const incomingLinks = new Map(Array.from(indexablePaths, (entryPath) => [entryPath, new Set()]));

    indexablePages.forEach((entry) => {
        const html = readBuildHtml(entry.path);
        let match;
        const anchorPattern = /<a\b[^>]*>/gi;

        while ((match = anchorPattern.exec(html))) {
            const tag = match[0];
            if (hasHtmlRelToken(tag, "nofollow")) {
                continue;
            }

            const target = resolveLocalCrawlPath(entry.relativePath, extractHtmlAttribute(tag, "href"));
            if (!target || !indexablePaths.has(target) || target === entry.canonicalPath) {
                continue;
            }

            incomingLinks.get(target)?.add(entry.canonicalPath);
        }
    });

    incomingLinks.forEach((sources, targetPath) => {
        if (targetPath === "index.html") {
            return;
        }

        assert(sources.size >= 3, `${targetPath}: indexable page should have at least 3 followed internal inlinks, found ${sources.size}`);
    });
}

function auditAppHomeDescription(entry, html) {
    const description = extractFirstGroup(html, /<meta name="description" content="([^"]+)">/i);
    const requiredPatterns = {
        ja: [/筋トレ/, /計画/, /セット記録/, /進捗分析/, /種目選び/],
        ko: [/근력 운동 계획/, /세트 기록/, /진행 분석/, /운동 선택/],
        "zh-hant": [/規劃訓練/, /記錄組數/, /查看進度/, /選擇下一個動作/],
        "zh-hans": [/规划训练/, /记录组数/, /查看进度/, /选择下一个动作/],
        es: [/planificar entrenamientos de fuerza/i, /registrar series/i, /revisar progreso/i, /elegir ejercicios/i],
        fr: [/planifier .*séances de musculation/i, /noter les séries/i, /suivre les progrès/i, /choisir les exercices/i],
        de: [/Krafttrainings zu planen/, /Sätze zu loggen/, /Fortschritt zu prüfen/, /Übungen/],
        id: [/merencanakan latihan beban/i, /mencatat set/i, /melihat progres/i, /memilih latihan/i],
        "pt-br": [/planejar treinos de força/i, /registrar séries/i, /acompanhar progresso/i, /escolher exercícios/i],
        en: [/plan strength workouts/i, /log sets/i, /review progress/i, /choose exercises/i]
    };
    const patterns = requiredPatterns[entry.locale] || [];
    const source = localizeStaticPage(staticPageByFile.get("index.html"), entry.locale);
    assert(description && description === escapeAttribute(source.description), entry.relativePath + ": homepage description doesn't match the localized source");

    patterns.forEach((pattern) => {
        assert(pattern.test(description), `${entry.relativePath}: app homepage description is missing ${pattern}`);
    });
}

function auditAppHomeLocalizedImages(entry, html, sourceStaticPage) {
    const page = localizeStaticPageForAudit(sourceStaticPage, entry.locale);
    const resourceLocale = entry.relativePath === "ja/index.html" ? "en" : entry.locale;
    const expected = { today: "today", logging: "lift", analytics: "analytics", heatmap: "heatmap", overview: "summary", shareCard: "share" };
    const screens = Array.from(html.matchAll(/<img\b[^>]*\bdata-screen="([^"]+)"[^>]*>/g));
    const controls = Array.from(html.matchAll(/<button\b[^>]*\bdata-select="([^"]+)"[^>]*>/g));
    assert(screens.length === Object.keys(expected).length, `${entry.relativePath}: app preview should show each screen once`);
    assert(screens.map(([, key]) => key).join(",") === "analytics,lift,today,heatmap,summary,share",
        `${entry.relativePath}: unexpected preview sequence`);
    assert(controls[0]?.[1] === "analytics" && controls[0][0].includes('aria-pressed="true"'),
        `${entry.relativePath}: analytics must be the initial screen`);
    assert(html.includes('data-step="-1"') && html.includes('data-step="1"'), `${entry.relativePath}: missing preview arrows`);
    assert(controls.length === screens.length, `${entry.relativePath}: preview controls do not match the screenshots`);
    assert(controls.filter(([tag]) => tag.includes('aria-pressed="true"')).length === 1, `${entry.relativePath}: there must be one active preview`);

    for (const [key, id] of Object.entries(expected)) {
        const file = page.appImages[key];
        const screen = screens.find(([, value]) => value === id)?.[0] || "";
        const src = extractHtmlAttribute(screen, "src");
        const alt = extractHtmlAttribute(screen, "alt");
        const imageLanguage = dictionary(entry.locale) ? "en" : baseLanguage(entry.locale);
        const prefix = imageLanguage === "en" ? "app/website/" : "app/website/" + imageLanguage + "/";
        assert(file?.startsWith(prefix), `${entry.relativePath}: missing localized asset for ${id}`);
        assert(src.split("?")[0] === assetHref(file, resourceLocale), `${entry.relativePath}: incorrect image for ${id}`);
        assert(alt && page.screens[key]?.label, `${entry.relativePath}: missing localized alt text or label for ${id}`);
        assert(controls.some(([, value]) => value === id), `${entry.relativePath}: missing preview control for ${id}`);
        assert(Number(extractHtmlAttribute(screen, "height")) > Number(extractHtmlAttribute(screen, "width")), `${entry.relativePath}: ${id} should be a portrait screenshot`);
        if (key === "analytics") {
            const unit = imageLanguage === "en" ? "lb" : "kg";
            assert(alt.includes(unit), `${entry.relativePath}: analytics screen should use ${unit}`);
        }
    }
    assert(!/assets\/app\/(?:screenshots|share-cards)\//.test(html), `${entry.relativePath}: localized LP should not mix legacy screenshot sets`);
}

function auditAppTrustNavigation(entry, html, expectedLanguage) {
    const homeHref = buildExpectedLocalizedStaticHref("index.html", entry.locale, expectedLanguage);
    const aboutHref = buildExpectedLocalizedStaticHref("about.html", entry.locale, expectedLanguage);
    const methodologyHref = buildExpectedLocalizedStaticHref("methodology.html", entry.locale, expectedLanguage);
    const dataTermsHref = buildExpectedLocalizedStaticHref("data-terms.html", entry.locale, expectedLanguage);
    const contactHref = buildExpectedLocalizedStaticHref("contact.html", entry.locale, expectedLanguage);

    [
        [homeHref, "Home"],
        [`${homeHref}#analytics`, "Features"],
        [aboutHref, "About"],
        [methodologyHref, "Methodology"],
        [dataTermsHref, "Data Usage Terms"],
        [contactHref, "Contact"]
    ].forEach(([href, label]) => {
        assert(html.includes(`href="${href}"`), `${entry.relativePath}: app navigation should link to ${label}`);
    });
}

function buildExpectedLocalizedStaticHref(file, locale = "ja", language = getLocaleConfig(locale).hreflang) {
    const targetLocale = getNavigationLocaleForLanguage(locale, language);
    if (file === "index.html") {
        return absoluteUrlForFile(file, targetLocale);
    }

    return absoluteUrlForFile(file, targetLocale);
}

function auditUniqueMetadataField(field) {
    const values = new Map();

    indexableMetadata.forEach((page) => {
        const value = page[field] ? page.locale + " / " + page[field] : "";
        if (!value) {
            assert(false, `${page.path}: ${field} should not be empty`);
            return;
        }

        if (!values.has(value)) {
            values.set(value, []);
        }
        values.get(value).push(page);
    });

    values.forEach((pages, value) => {
        if (pages.length <= 1) {
            return;
        }

        assert(false, `indexable metadata duplicate ${field} "${value}" appears on ${pages.map((page) => page.path).join(", ")}`);
    });
}

function auditSitemapAlternates(entry, canonicalFile, canonicalUrl) {
    const block = sitemapBlocksByUrl.get(canonicalUrl);
    assert(Boolean(block), `${entry.relativePath}: sitemap url block is missing`);
    if (!block) {
        return;
    }

    getGeneratedLocales().forEach((locale) => {
        const targetUrl = absoluteUrlForFile(canonicalFile, locale.code);
        const expected = buildExpectedSitemapAlternateLink(locale.hreflang, targetUrl);
        assert(block.includes(expected), `${entry.relativePath}: sitemap ${locale.code} hreflang target is incorrect`);
        auditSitemapAlternateTarget(entry, targetUrl);
    });

    const defaultUrl = absoluteUrlForFile(canonicalFile, "en");
    const expectedDefault = buildExpectedSitemapAlternateLink("x-default", defaultUrl);
    assert(block.includes(expectedDefault), `${entry.relativePath}: sitemap x-default hreflang target is incorrect`);
    auditSitemapAlternateTarget(entry, defaultUrl);
}

function auditSitemapAlternateTarget(entry, targetUrl) {
    const targetPath = resolveSitemapUrlPath(targetUrl);
    assert(Boolean(targetPath), `${entry.relativePath}: sitemap hreflang target URL is invalid (${targetUrl})`);
    if (!targetPath) {
        return;
    }

    assert(availableHtml.has(targetPath), `${entry.relativePath}: sitemap hreflang target is not generated (${targetUrl})`);
    const targetHead = readHeadByRelativePath(targetPath);
    assert(targetHead.includes(`<link rel="canonical" href="${targetUrl}">`), `${entry.relativePath}: sitemap hreflang target ${targetPath} does not canonicalize to itself`);
}

function auditHreflangReciprocity(entry, canonicalFile, canonicalUrl) {
    const sourceHreflang = getLocaleConfig(entry.locale).hreflang;

    getGeneratedLocales().forEach((targetLocale) => {
        const targetUrl = absoluteUrlForFile(canonicalFile, targetLocale.code);
        const targetPath = resolveSitemapUrlPath(targetUrl);
        assert(Boolean(targetPath), `${entry.relativePath}: hreflang target URL is invalid (${targetUrl})`);
        if (!targetPath) {
            return;
        }

        assert(availableHtml.has(targetPath), `${entry.relativePath}: hreflang target is not generated (${targetUrl})`);
        const targetHead = readHeadByRelativePath(targetPath);
        assert(targetHead.includes(`<link rel="canonical" href="${targetUrl}">`), `${entry.relativePath}: hreflang target ${targetPath} does not canonicalize to itself`);
        assert(targetHead.includes(`<link rel="alternate" hreflang="${sourceHreflang}" href="${canonicalUrl}">`), `${entry.relativePath}: hreflang target ${targetPath} does not link back to ${canonicalUrl}`);
        assert(targetHead.includes(`<link rel="alternate" hreflang="x-default" href="${absoluteUrlForFile(canonicalFile, "en")}">`), `${entry.relativePath}: hreflang target ${targetPath} has incorrect x-default`);
    });
}

function auditOpenGraphLocaleAlternates(entry, html, expectedHtmlLang) {
    const expectedPrimary = getExpectedOpenGraphLocale(entry, expectedHtmlLang);
    const actualPrimary = extractFirstGroup(html, /<meta property="og:locale" content="([^"]+)">/i);
    const actualAlternates = Array.from(html.matchAll(/<meta property="og:locale:alternate" content="([^"]+)">/gi)).map((match) => match[1]);
    const expectedAlternates = getGeneratedLocales()
        .map((locale) => getOgLocale(locale.code))
        .filter((locale) => locale !== expectedPrimary);

    assert(actualPrimary === expectedPrimary, `${entry.relativePath}: og:locale should be ${expectedPrimary}`);
    assert(actualAlternates.length === expectedAlternates.length, `${entry.relativePath}: og:locale:alternate set is incomplete`);
    assert(new Set(actualAlternates).size === actualAlternates.length, `${entry.relativePath}: og:locale:alternate values should be unique`);
    expectedAlternates.forEach((locale) => {
        assert(actualAlternates.includes(locale), `${entry.relativePath}: og:locale:alternate is missing ${locale}`);
    });
    actualAlternates.forEach((locale) => {
        assert(expectedAlternates.includes(locale), `${entry.relativePath}: unexpected og:locale:alternate ${locale}`);
    });
}

function getExpectedOpenGraphLocale(entry, expectedHtmlLang) {
    const matchingLocale = getGeneratedLocales().find((locale) => {
        return languageTag(locale.code).toLowerCase() === String(expectedHtmlLang || "").toLowerCase();
    });
    if (matchingLocale) {
        return getOgLocale(matchingLocale.code);
    }
    if (String(expectedHtmlLang || "").toLowerCase().startsWith("en")) {
        return "en_US";
    }

    return getOgLocale(entry.locale);
}

function auditCanonicalTarget(entry, canonicalUrl, { isToolPage, isNoindexStaticPage }) {
    const targetPath = resolveLocalCrawlPath(entry.relativePath, canonicalUrl);

    assert(Boolean(targetPath), `${entry.relativePath}: canonical URL cannot be resolved (${canonicalUrl})`);
    if (!targetPath) {
        return;
    }

    assert(availableHtml.has(targetPath), `${entry.relativePath}: canonical URL target is not generated (${canonicalUrl})`);
    if (!isToolPage && !isNoindexStaticPage) {
        assert(!noindexHtmlTargets.has(targetPath), `${entry.relativePath}: canonical URL should not target a noindex page (${canonicalUrl})`);
    }
}

function auditNoSitemapAlternates(entry, canonicalUrl) {
    const block = sitemapBlocksByUrl.get(canonicalUrl);
    assert(Boolean(block), `${entry.relativePath}: sitemap url block is missing`);
    if (!block) {
        return;
    }

    assert(!block.includes("<xhtml:link"), `${entry.relativePath}: unexpected duplicate hreflang set in sitemap`);
}

function auditSitemapImages(entry, canonicalFile, canonicalUrl) {
    const expectedImages = getExpectedSitemapImageUrls(canonicalFile, entry.locale);
    if (!expectedImages.length) {
        return;
    }

    const block = sitemapBlocksByUrl.get(canonicalUrl);
    assert(Boolean(block), `${entry.relativePath}: sitemap url block is missing`);
    if (!block) {
        return;
    }

    expectedImages.forEach((imageUrl) => {
        assert(block.includes(`<image:loc>${imageUrl}</image:loc>`), `${entry.relativePath}: sitemap image is missing ${imageUrl}`);
    });
}

function getExpectedSitemapImageUrls(file, locale = "ja") {
    const urls = new Set();
    const sourceStaticPage = staticPageByFile.get(file);
    const staticPage = sourceStaticPage ? localizeStaticPageForAudit(sourceStaticPage, locale) : null;
    if (staticPage) {
        addExpectedSitemapImageUrl(urls, staticPage.ogImage || DEFAULT_OG_IMAGE);
        if (file === "index.html" && staticPage.appImages) {
            Object.values(staticPage.appImages).forEach((image) => addExpectedSitemapImageUrl(urls, image));
        }
        return Array.from(urls);
    }

    const exerciseMatch = exerciseFileIndex.byFile.get(file);
    if (exerciseMatch?.unit === "kg") {
        addExpectedSitemapImageUrl(urls, exerciseMatch.exercise.image?.src);
    }

    return Array.from(urls);
}

function addExpectedSitemapImageUrl(urls, image) {
    if (!image) {
        return;
    }

    urls.add(absoluteAssetUrl(image));
}

function absoluteAssetUrl(file) {
    if (/^https?:\/\//i.test(file || "")) {
        return file;
    }

    return `${SITE_ORIGIN}/assets/${String(file || "").replace(/^\.?\/?assets\//, "")}`;
}

function buildExpectedSitemapAlternateLink(hreflang, href) {
    return `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`;
}

function isValidSitemapLastmod(value) {
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp)) {
        return false;
    }

    return new Date(timestamp).toISOString() === value;
}

function isNotFuturePublicDate(value) {
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) && timestamp <= Date.now() + PUBLIC_DATE_FUTURE_TOLERANCE_MS;
}

function isChronologicalDateRange(start, end) {
    const startTimestamp = Date.parse(start);
    const endTimestamp = Date.parse(end);

    return Number.isFinite(startTimestamp) && Number.isFinite(endTimestamp) && startTimestamp <= endTimestamp;
}

function auditNoFutureMetaDates(entry, html) {
    Array.from(html.matchAll(/<meta property="(og:updated_time|article:published_time|article:modified_time)" content="([^"]+)">/gi)).forEach((match) => {
        assert(isNotFuturePublicDate(match[2]), `${entry.relativePath}: ${match[1]} should not be in the future`);
    });
}

function auditNoFutureStructuredDataDates(entry, graph) {
    graph.forEach((node) => {
        ["datePublished", "dateModified"].forEach((field) => {
            if (node?.[field]) {
                assert(isNotFuturePublicDate(node[field]), `${entry.relativePath}: ${node["@id"] || node["@type"] || "JSON-LD"} ${field} should not be in the future`);
            }
        });
    });
}

function auditStructuredDataGraphIdentity(entry, graph) {
    const ids = new Set();

    graph.forEach((node) => {
        const id = node?.["@id"];
        assert(Boolean(id), `${entry.relativePath}: JSON-LD node ${node?.["@type"] || "unknown"} is missing @id`);
        if (!id) {
            return;
        }

        assert(!ids.has(id), `${entry.relativePath}: duplicate JSON-LD @id ${id}`);
        ids.add(id);
        assert(isCanonicalStructuredDataUrl(id), `${entry.relativePath}: JSON-LD @id should use the canonical site origin (${id})`);

        ["url", "identifier", "publishingPrinciples"].forEach((field) => {
            const value = node?.[field];
            if (typeof value === "string" && /^https?:\/\//i.test(value)) {
                assert(isCanonicalStructuredDataUrl(value), `${entry.relativePath}: JSON-LD ${field} should use the canonical site origin (${value})`);
            }
        });
    });
}

function isCanonicalStructuredDataUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.origin === SITE_ORIGIN;
    } catch {
        return false;
    }
}

function auditRobotsMeta(entry, html, { isIndexablePage, isToolPage, isSecondaryUnitPage, isEnglishOnlyDuplicate, isNoindexStaticPage }) {
    const robots = extractFirstGroup(html, /<meta name="robots" content="([^"]+)">/i);

    if (isIndexablePage) {
        assert(robots === INDEXABLE_ROBOTS, `${entry.relativePath}: indexable page robots meta should allow full snippets and previews`);
        return;
    }

    if (isToolPage) {
        assert(robots === "noindex,nofollow,noarchive", `${entry.relativePath}: noindex tool page robots meta is incorrect`);
        return;
    }

    if (isSecondaryUnitPage || isEnglishOnlyDuplicate || isNoindexStaticPage) {
        assert(robots === "noindex,follow,noarchive", `${entry.relativePath}: duplicate/noindex page robots meta is incorrect`);
    }
}

function auditSingletonHeadMetadata(entry, html) {
    const head = extractHeadMarkup(html);
    const requiredSingletons = [
        ["charset", /<meta\b(?=[^>]*\bcharset=)[^>]*>/gi],
        ["viewport", /<meta\b(?=[^>]*\bname="viewport")[^>]*>/gi],
        ["title", /<title\b[\s\S]*?<\/title>/gi],
        ["meta description", /<meta\b(?=[^>]*\bname="description")[^>]*>/gi],
        ["author meta", /<meta\b(?=[^>]*\bname="author")[^>]*>/gi],
        ["robots meta", /<meta\b(?=[^>]*\bname="robots")[^>]*>/gi],
        ["theme-color meta", /<meta\b(?=[^>]*\bname="theme-color")[^>]*>/gi],
        ["canonical link", /<link\b(?=[^>]*\brel="canonical")[^>]*>/gi],
        ["og:type", /<meta\b(?=[^>]*\bproperty="og:type")[^>]*>/gi],
        ["og:site_name", /<meta\b(?=[^>]*\bproperty="og:site_name")[^>]*>/gi],
        ["og:locale", /<meta\b(?=[^>]*\bproperty="og:locale")[^>]*>/gi],
        ["og:title", /<meta\b(?=[^>]*\bproperty="og:title")[^>]*>/gi],
        ["og:description", /<meta\b(?=[^>]*\bproperty="og:description")[^>]*>/gi],
        ["og:url", /<meta\b(?=[^>]*\bproperty="og:url")[^>]*>/gi],
        ["og:image", /<meta\b(?=[^>]*\bproperty="og:image")[^>]*>/gi],
        ["og:image:secure_url", /<meta\b(?=[^>]*\bproperty="og:image:secure_url")[^>]*>/gi],
        ["og:image:type", /<meta\b(?=[^>]*\bproperty="og:image:type")[^>]*>/gi],
        ["og:image:width", /<meta\b(?=[^>]*\bproperty="og:image:width")[^>]*>/gi],
        ["og:image:height", /<meta\b(?=[^>]*\bproperty="og:image:height")[^>]*>/gi],
        ["og:image:alt", /<meta\b(?=[^>]*\bproperty="og:image:alt")[^>]*>/gi],
        ["twitter:card", /<meta\b(?=[^>]*\bname="twitter:card")[^>]*>/gi],
        ["twitter:title", /<meta\b(?=[^>]*\bname="twitter:title")[^>]*>/gi],
        ["twitter:description", /<meta\b(?=[^>]*\bname="twitter:description")[^>]*>/gi],
        ["twitter:image", /<meta\b(?=[^>]*\bname="twitter:image")[^>]*>/gi],
        ["twitter:image:alt", /<meta\b(?=[^>]*\bname="twitter:image:alt")[^>]*>/gi]
    ];
    const optionalSingletons = [
        ["og:updated_time", /<meta\b(?=[^>]*\bproperty="og:updated_time")[^>]*>/gi],
        ["article:published_time", /<meta\b(?=[^>]*\bproperty="article:published_time")[^>]*>/gi],
        ["article:modified_time", /<meta\b(?=[^>]*\bproperty="article:modified_time")[^>]*>/gi],
        ["article:section", /<meta\b(?=[^>]*\bproperty="article:section")[^>]*>/gi]
    ];

    requiredSingletons.forEach(([label, pattern]) => {
        const count = countMatches(head, pattern);
        assert(count === 1, `${entry.relativePath}: expected exactly one ${label} tag, found ${count}`);
    });
    optionalSingletons.forEach(([label, pattern]) => {
        const count = countMatches(head, pattern);
        assert(count <= 1, `${entry.relativePath}: expected at most one ${label} tag, found ${count}`);
    });

    const charset = extractFirstGroup(head, /<meta\b[^>]*\bcharset=(?:"([^"]+)"|'([^']+)'|([^\s/>]+))/i);
    const viewportTag = head.match(/<meta\b(?=[^>]*\bname="viewport")[^>]*>/i)?.[0] || "";
    const viewport = extractHtmlAttribute(viewportTag, "content");
    const author = extractFirstGroup(head, /<meta name="author" content="([^"]+)">/i);

    assert(charset.toLowerCase() === "utf-8", `${entry.relativePath}: charset should be UTF-8`);
    assert(/^width=device-width,\s*initial-scale=1(?:\.0)?$/.test(viewport), `${entry.relativePath}: viewport should use width=device-width, initial-scale=1.0`);
    assert(author === "Shiba Muscle", `${entry.relativePath}: author meta should be Shiba Muscle`);
}

function auditHeadUrlMetadata(entry, html) {
    const head = extractHeadMarkup(html);

    Array.from(head.matchAll(/<link\b[^>]*>/gi)).forEach((match) => {
        const tag = match[0];
        const href = extractHtmlAttribute(tag, "href");
        if (!href) {
            return;
        }

        auditHeadUrlValue(entry, href, "link href");
        if (hasHtmlRelToken(tag, "canonical") || hasHtmlRelToken(tag, "alternate")) {
            auditCanonicalHeadPageUrl(entry, href, "link href");
        }
    });

    [
        ["og:url", /<meta\b(?=[^>]*\bproperty="og:url")[^>]*>/gi],
        ["og:image", /<meta\b(?=[^>]*\bproperty="og:image")[^>]*>/gi],
        ["og:image:secure_url", /<meta\b(?=[^>]*\bproperty="og:image:secure_url")[^>]*>/gi],
        ["twitter:image", /<meta\b(?=[^>]*\bname="twitter:image")[^>]*>/gi],
        ["msapplication-config", /<meta\b(?=[^>]*\bname="msapplication-config")[^>]*>/gi],
        ["msapplication image", /<meta\b(?=[^>]*\bname="msapplication-(?:square\d+x\d+logo|wide\d+x\d+logo)")[^>]*>/gi]
    ].forEach(([label, pattern]) => {
        Array.from(head.matchAll(pattern)).forEach((match) => {
            const value = extractHtmlAttribute(match[0], "content");
            auditHeadUrlValue(entry, value, label);
            if (label === "og:url") {
                auditCanonicalHeadPageUrl(entry, value, label);
            }
        });
    });
}

function auditHeadUrlValue(entry, value, label) {
    assert(Boolean(value), `${entry.relativePath}: ${label} URL should not be empty`);
    assert(!/[\s<>]/.test(value || ""), `${entry.relativePath}: ${label} URL should not contain spaces or angle brackets (${value})`);
    assert(!/^http:\/\//i.test(value || ""), `${entry.relativePath}: ${label} URL should use HTTPS or a local asset path (${value})`);
    assert(!String(value || "").startsWith("//"), `${entry.relativePath}: ${label} URL should not be protocol-relative (${value})`);
}

function auditCanonicalHeadPageUrl(entry, value, label) {
    try {
        const parsed = new URL(value);
        assert(parsed.origin === SITE_ORIGIN, `${entry.relativePath}: ${label} should use the canonical site origin (${value})`);
        assert(!parsed.search && !parsed.hash, `${entry.relativePath}: ${label} should not include query strings or fragments (${value})`);
    } catch {
        assert(false, `${entry.relativePath}: ${label} should be an absolute canonical URL (${value})`);
    }
}

function auditSocialMetadataConsistency(entry, html, canonicalUrl) {
    const title = decodeAuditHtml(extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i));
    const description = decodeAuditHtml(extractFirstGroup(html, /<meta name="description" content="([^"]+)">/i));
    const canonical = extractFirstGroup(html, /<link rel="canonical" href="([^"]+)">/i);
    const ogTitle = decodeAuditHtml(extractFirstGroup(html, /<meta property="og:title" content="([^"]+)">/i));
    const ogDescription = decodeAuditHtml(extractFirstGroup(html, /<meta property="og:description" content="([^"]+)">/i));
    const ogUrl = extractFirstGroup(html, /<meta property="og:url" content="([^"]+)">/i);
    const twitterTitle = decodeAuditHtml(extractFirstGroup(html, /<meta name="twitter:title" content="([^"]+)">/i));
    const twitterDescription = decodeAuditHtml(extractFirstGroup(html, /<meta name="twitter:description" content="([^"]+)">/i));
    const ogSiteName = extractFirstGroup(html, /<meta property="og:site_name" content="([^"]+)">/i);
    const ogType = extractFirstGroup(html, /<meta property="og:type" content="([^"]+)">/i);
    const twitterCard = extractFirstGroup(html, /<meta name="twitter:card" content="([^"]+)">/i);

    assert(canonical === canonicalUrl, `${entry.relativePath}: canonical URL should match the resolved canonical URL`);
    assert(ogUrl === canonical, `${entry.relativePath}: og:url should match canonical URL`);
    assert(ogTitle === title, `${entry.relativePath}: og:title should match the document title`);
    assert(twitterTitle === title, `${entry.relativePath}: twitter:title should match the document title`);
    assert(ogDescription === description, `${entry.relativePath}: og:description should match meta description`);
    assert(twitterDescription === description, `${entry.relativePath}: twitter:description should match meta description`);
    assert(ogSiteName === "Shiba Muscle", `${entry.relativePath}: og:site_name should be Shiba Muscle`);
    assert(["website", "article"].includes(ogType), `${entry.relativePath}: og:type should be website or article`);
    assert(["summary", "summary_large_image"].includes(twitterCard), `${entry.relativePath}: twitter:card is unsupported`);
}

function extractHeadMarkup(html) {
    return html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0] || html;
}

function countMatches(text, pattern) {
    return (text.match(pattern) || []).length;
}

function assertSocialImageMetadata(entry, html, isToolPage) {
    if (isToolPage) {
        return;
    }

    const ogImage = extractFirstGroup(html, /<meta property="og:image" content="([^"]+)">/i);
    const ogSecureImage = extractFirstGroup(html, /<meta property="og:image:secure_url" content="([^"]+)">/i);
    const twitterImage = extractFirstGroup(html, /<meta name="twitter:image" content="([^"]+)">/i);
    const ogImageAlt = extractFirstGroup(html, /<meta property="og:image:alt" content="([^"]+)">/i);
    const twitterImageAlt = extractFirstGroup(html, /<meta name="twitter:image:alt" content="([^"]+)">/i);
    const twitterCard = extractFirstGroup(html, /<meta name="twitter:card" content="([^"]+)">/i);
    const imageType = extractFirstGroup(html, /<meta property="og:image:type" content="([^"]+)">/i);
    const imageWidth = extractFirstGroup(html, /<meta property="og:image:width" content="([^"]+)">/i);
    const imageHeight = extractFirstGroup(html, /<meta property="og:image:height" content="([^"]+)">/i);
    const imageWidthNumber = Number.parseInt(imageWidth, 10);
    const imageHeightNumber = Number.parseInt(imageHeight, 10);

    assert(/^https:\/\/shibamuscle\.com\/assets\//.test(ogImage), `${entry.relativePath}: og:image should be an absolute HTTPS asset URL`);
    assert(ogSecureImage === ogImage, `${entry.relativePath}: og:image:secure_url should match og:image`);
    assert(twitterImage === ogImage, `${entry.relativePath}: twitter:image should match og:image`);
    assert(/^image\/(?:svg\+xml|png|jpe?g|webp)$/.test(imageType), `${entry.relativePath}: og:image:type is missing or invalid`);
    assert(isPositiveIntegerString(imageWidth), `${entry.relativePath}: og:image:width is missing or invalid`);
    assert(isPositiveIntegerString(imageHeight), `${entry.relativePath}: og:image:height is missing or invalid`);
    if (twitterCard === "summary_large_image") {
        const ratio = imageWidthNumber / imageHeightNumber;
        assert(imageWidthNumber >= 600 && imageHeightNumber >= 315, `${entry.relativePath}: summary_large_image should use an image at least 600x315`);
        assert(ratio >= 1.7 && ratio <= 2.1, `${entry.relativePath}: summary_large_image should use a landscape image close to 1.91:1`);
    }
    assert(Boolean(ogImageAlt), `${entry.relativePath}: og:image:alt is missing`);
    assert(Boolean(twitterImageAlt), `${entry.relativePath}: twitter:image:alt is missing`);
    assert(isUsefulSocialImageAlt(ogImageAlt, ogImage), `${entry.relativePath}: og:image:alt should describe the image, not the asset URL or filename`);
    assert(isUsefulSocialImageAlt(twitterImageAlt, twitterImage), `${entry.relativePath}: twitter:image:alt should describe the image, not the asset URL or filename`);
    if (ogImage.endsWith("/assets/app/shiba-social-card.png")) {
        assert(!/\bToday\b/i.test(ogImageAlt), `${entry.relativePath}: app social card alt should describe the composite preview, not only Today`);
        assert(!/\bToday\b/i.test(twitterImageAlt), `${entry.relativePath}: app social card Twitter alt should describe the composite preview, not only Today`);
    }

    const resolved = resolveLocalCrawlPath(entry.relativePath, ogImage);
    if (resolved) {
        assertLocalFileExists(entry.relativePath, resolved, ogImage);
        auditOpenGraphImageIntrinsicDimensions(entry, resolved, ogImage, imageWidth, imageHeight);
    }
}

function isUsefulSocialImageAlt(value, imageUrl) {
    const text = decodeAuditHtml(value).trim();
    return countCharacters(text) >= 2
        && text !== imageUrl
        && !looksLikeImageFilename(text);
}

function auditStaticSocialImageAlt(entry, html, { isIndexablePage, isExercisePage, sourceStaticPage }) {
    if (!isIndexablePage || isExercisePage || !sourceStaticPage) {
        return;
    }

    const ogImageAlt = decodeAuditHtml(extractFirstGroup(html, /<meta property="og:image:alt" content="([^"]+)">/i));
    const twitterImageAlt = decodeAuditHtml(extractFirstGroup(html, /<meta name="twitter:image:alt" content="([^"]+)">/i));
    const title = decodeAuditHtml(extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i));
    const h1 = decodeAuditHtml(htmlToText(extractFirstGroup(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));

    [ogImageAlt, twitterImageAlt].forEach((alt) => {
        assert(alt !== h1, `${entry.relativePath}: social image alt should describe the image instead of duplicating the H1`);
        assert(alt !== title, `${entry.relativePath}: social image alt should describe the image instead of duplicating the title`);
        assert(/\bShiba\b/.test(alt), `${entry.relativePath}: static social image alt should identify the Shiba image context`);
    });
}

function auditOpenGraphImageIntrinsicDimensions(entry, resolved, imageUrl, imageWidth, imageHeight) {
    if (!isDimensionAuditableImage(resolved)) {
        return;
    }

    const dimensions = readLocalImageDimensions(resolved);
    assert(Boolean(dimensions), `${entry.relativePath}: og:image dimensions could not be read for ${imageUrl}`);
    if (!dimensions) {
        return;
    }

    assert(Number(imageWidth) === dimensions.width, `${entry.relativePath}: og:image:width ${imageWidth} does not match ${imageUrl} intrinsic width ${dimensions.width}`);
    assert(Number(imageHeight) === dimensions.height, `${entry.relativePath}: og:image:height ${imageHeight} does not match ${imageUrl} intrinsic height ${dimensions.height}`);
}

function auditOpenGraphUpdatedTime(entry, html, isIndexable) {
    const updatedTime = extractFirstGroup(html, /<meta property="og:updated_time" content="([^"]+)">/i);

    if (!isIndexable) {
        assert(!updatedTime, `${entry.relativePath}: noindex page should not emit og:updated_time`);
        return;
    }

    assert(isValidSitemapLastmod(updatedTime), `${entry.relativePath}: og:updated_time is missing or invalid`);
}

function auditSitemapLastmodConsistency(entry, html, canonicalUrl, isIndexable) {
    if (!isIndexable) {
        return;
    }

    const sitemapLastmod = sitemapLastmodByUrl.get(canonicalUrl);
    const updatedTime = extractFirstGroup(html, /<meta property="og:updated_time" content="([^"]+)">/i);

    assert(Boolean(sitemapLastmod), `${entry.relativePath}: sitemap lastmod is missing for canonical URL`);
    assert(sitemapLastmod === updatedTime, `${entry.relativePath}: sitemap lastmod should match og:updated_time`);
}

function auditHeadingStructure(entry, html, isIndexable, isToolPage) {
    if (isToolPage) {
        return;
    }

    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    const h2Count = (html.match(/<h2[\s>]/gi) || []).length;
    const h1 = decodeAuditHtml(htmlToText(extractFirstGroup(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));
    const h1Length = countCharacters(h1);

    assert(h1Count === 1, `${entry.relativePath}: expected exactly one H1`);
    assert(h1Length >= 2 && h1Length <= 70, `${entry.relativePath}: H1 length should stay between 2 and 70 characters`);
    assert(!containsRawUrl(h1), `${entry.relativePath}: H1 should not contain a raw URL`);
    assert(!containsImageFilename(h1), `${entry.relativePath}: H1 should not contain an image filename`);
    if (isIndexable) {
        assert(h2Count >= 1, `${entry.relativePath}: indexable page should include at least one H2 section`);
    }
}

function auditMainLandmark(entry, html, isToolPage) {
    if (isToolPage) {
        return;
    }

    const mainTags = Array.from(html.matchAll(/<main\b[^>]*>/gi)).map((match) => match[0]);

    assert(mainTags.length === 1, `${entry.relativePath}: expected exactly one main landmark`);
    if (mainTags[0]) {
        assert(/\bclass="[^"]*\bpage-main\b/.test(mainTags[0]), `${entry.relativePath}: main landmark should use the page-main wrapper`);
    }
}

function auditTitleHeadingConsistency(entry, html, isIndexable, isToolPage, isAppHomePage) {
    if (!isIndexable || isToolPage) {
        return;
    }

    const title = decodeAuditHtml(extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i));
    const h1 = decodeAuditHtml(htmlToText(extractFirstGroup(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));

    assert(Boolean(title), `${entry.relativePath}: title should not be empty`);
    assert(Boolean(h1), `${entry.relativePath}: H1 should not be empty`);
    if (isAppHomePage) {
        assert(title.includes("Shiba") && h1.includes("Shiba"), `${entry.relativePath}: app homepage title and H1 should both identify Shiba`);
    } else {
        assert(title.includes(h1), `${entry.relativePath}: document title should include the H1`);
    }
}

function auditArticleOpenGraphDates(entry, html, isIndexable) {
    if (!/<meta property="og:type" content="article">/i.test(html)) {
        return;
    }

    const publishedTime = extractFirstGroup(html, /<meta property="article:published_time" content="([^"]+)">/i);
    const modifiedTime = extractFirstGroup(html, /<meta property="article:modified_time" content="([^"]+)">/i);
    const section = extractFirstGroup(html, /<meta property="article:section" content="([^"]+)">/i);

    if (!isIndexable) {
        [
            "article:published_time",
            "article:modified_time",
            "article:section",
            "article:tag"
        ].forEach((property) => {
            assert(!html.includes(`property="${property}"`), `${entry.relativePath}: noindex article page should not emit ${property}`);
        });
        return;
    }

    const updatedTime = extractFirstGroup(html, /<meta property="og:updated_time" content="([^"]+)">/i);
    assert(isValidSitemapLastmod(publishedTime), `${entry.relativePath}: article:published_time is missing or invalid`);
    assert(isValidSitemapLastmod(modifiedTime), `${entry.relativePath}: article:modified_time is missing or invalid`);
    assert(isChronologicalDateRange(publishedTime, modifiedTime), `${entry.relativePath}: article published time should not be newer than modified time`);
    assert(modifiedTime === updatedTime, `${entry.relativePath}: article:modified_time should match og:updated_time`);
    assert(Boolean(section), `${entry.relativePath}: article:section is missing`);
}

function auditExerciseArticleOpenGraph(entry, html) {
    const publishedTime = extractFirstGroup(html, /<meta property="article:published_time" content="([^"]+)">/i);
    const modifiedTime = extractFirstGroup(html, /<meta property="article:modified_time" content="([^"]+)">/i);
    const section = extractFirstGroup(html, /<meta property="article:section" content="([^"]+)">/i);
    const tags = Array.from(html.matchAll(/<meta property="article:tag" content="([^"]+)">/gi)).map((match) => match[1].trim()).filter(Boolean);

    assert(isValidSitemapLastmod(publishedTime), `${entry.relativePath}: article:published_time is missing or invalid`);
    assert(isValidSitemapLastmod(modifiedTime), `${entry.relativePath}: article:modified_time is missing or invalid`);
    assert(isChronologicalDateRange(publishedTime, modifiedTime), `${entry.relativePath}: article published time should not be newer than modified time`);
    assert(Boolean(section), `${entry.relativePath}: article:section is missing`);
    assert(tags.length >= 1, `${entry.relativePath}: article:tag is missing`);
    assert(new Set(tags).size === tags.length, `${entry.relativePath}: article:tag values should be unique`);
}

function auditNoExerciseArticleOpenGraph(entry, html) {
    [
        "article:published_time",
        "article:modified_time",
        "article:section",
        "article:tag"
    ].forEach((property) => {
        assert(!html.includes(`property="${property}"`), `${entry.relativePath}: noindex exercise page should not emit ${property}`);
    });
}

function auditStructuredData(entry, html, { canonicalUrl, isIndexable, isHomePage, isExercisePage, isStaticContentPage, expectedWebPageTypes = ["WebPage"], expectedLanguage, hasVisibleBreadcrumb }) {
    const scripts = extractJsonLdScripts(entry, html);

    if (!isIndexable) {
        assert(scripts.length === 0, `${entry.relativePath}: noindex page should not emit JSON-LD structured data`);
        return;
    }

    assert(scripts.length === 1, `${entry.relativePath}: expected exactly one JSON-LD script`);
    if (scripts.length !== 1) {
        return;
    }

    const document = scripts[0];
    assert(document["@context"] === "https://schema.org", `${entry.relativePath}: JSON-LD context should be https://schema.org`);

    const graph = Array.isArray(document["@graph"]) ? document["@graph"] : [];
    const documentTitle = decodeAuditHtml(extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i));
    const documentHeading = decodeAuditHtml(htmlToText(extractFirstGroup(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));
    const metaDescription = decodeAuditHtml(extractFirstGroup(html, /<meta name="description" content="([^"]+)">/i));
    assert(graph.length >= 4, `${entry.relativePath}: JSON-LD graph is too small`);
    auditStructuredDataGraphIdentity(entry, graph);
    auditStructuredDataGraphReferences(entry, graph);
    auditStructuredDataAbsoluteUrls(entry, document);
    auditNoFutureStructuredDataDates(entry, graph);
    const organization = graph.find((node) => node?.["@id"] === "https://shibamuscle.com/#organization" && hasType(node, "Organization"));
    const website = graph.find((node) => node?.["@id"] === "https://shibamuscle.com/#website" && hasType(node, "WebSite"));
    assert(Boolean(organization), `${entry.relativePath}: Organization schema is missing`);
    assert(Boolean(website), `${entry.relativePath}: WebSite schema is missing`);

    if (organization) {
        assert(organization.name === "Shiba Muscle", `${entry.relativePath}: Organization name is incorrect`);
        assert(organization.alternateName === "Shiba", `${entry.relativePath}: Organization alternateName is incorrect`);
        assert(Boolean(organization.description), `${entry.relativePath}: Organization description is missing`);
        assert(organization.url === "https://shibamuscle.com", `${entry.relativePath}: Organization URL is incorrect`);
        assert(organization.email === "info@shibamuscle.com", `${entry.relativePath}: Organization support email is missing`);
        assert(organization.publishingPrinciples === "https://shibamuscle.com/methodology.html", `${entry.relativePath}: Organization publishingPrinciples URL is incorrect`);
        assert(organization.logo?.["@type"] === "ImageObject", `${entry.relativePath}: Organization logo should be an ImageObject`);
        assert(organization.logo?.url === "https://shibamuscle.com/assets/app/shiba-favicon.png", `${entry.relativePath}: Organization logo is incorrect`);
        assert(organization.logo?.contentUrl === organization.logo?.url, `${entry.relativePath}: Organization logo contentUrl should match url`);
        assert(organization.logo?.encodingFormat === "image/png", `${entry.relativePath}: Organization logo encodingFormat is incorrect`);
        assert(organization.logo?.width === 1024, `${entry.relativePath}: Organization logo width is incorrect`);
        assert(organization.logo?.height === 1024, `${entry.relativePath}: Organization logo height is incorrect`);
        assert(organization.contactPoint?.["@type"] === "ContactPoint", `${entry.relativePath}: Organization contactPoint is missing`);
        assert(organization.contactPoint?.contactType === "customer support", `${entry.relativePath}: Organization contactPoint type is incorrect`);
        assert(organization.contactPoint?.email === "info@shibamuscle.com", `${entry.relativePath}: Organization contactPoint email is missing`);
        assert(organization.contactPoint?.url === "https://shibamuscle.com/contact.html", `${entry.relativePath}: Organization contactPoint URL is missing`);
        const contactLanguages = Array.isArray(organization.contactPoint?.availableLanguage) ? organization.contactPoint.availableLanguage : [];
        const expectedContactLanguages = ["ja", "en", "ko", "zh-Hant", "zh-Hans", "es", "fr", "de", "id"];
        assert(contactLanguages.length === expectedContactLanguages.length, `${entry.relativePath}: Organization contactPoint languages are incomplete`);
        assert(new Set(contactLanguages).size === contactLanguages.length, `${entry.relativePath}: Organization contactPoint languages should be unique`);
        expectedContactLanguages.forEach((language) => {
            assert(contactLanguages.includes(language), `${entry.relativePath}: Organization contactPoint language ${language} is missing`);
        });
    }

    if (website) {
        auditWebSiteStructuredData(entry, website, expectedLanguage);
    }

    const webPage = graph.find((node) => node?.["@id"] === `${canonicalUrl}#webpage` && hasType(node, "WebPage"));
    assert(Boolean(webPage), `${entry.relativePath}: WebPage schema is missing`);
    if (webPage) {
        const openGraphUpdatedTime = extractFirstGroup(html, /<meta property="og:updated_time" content="([^"]+)">/i);
        expectedWebPageTypes.forEach((type) => {
            assert(hasType(webPage, type), `${entry.relativePath}: WebPage schema type ${type} is missing`);
        });
        assert(webPage.url === canonicalUrl, `${entry.relativePath}: WebPage schema URL does not match canonical`);
        assert(Boolean(webPage.name), `${entry.relativePath}: WebPage schema name is empty`);
        assert(Boolean(webPage.description), `${entry.relativePath}: WebPage schema description is empty`);
        assert(webPage.name === documentTitle, `${entry.relativePath}: WebPage schema name should match the document title`);
        assert(webPage.description === metaDescription, `${entry.relativePath}: WebPage schema description should match meta description`);
        assert(Boolean(webPage.inLanguage), `${entry.relativePath}: WebPage schema language is empty`);
        assert(isValidSitemapLastmod(webPage.datePublished), `${entry.relativePath}: WebPage schema datePublished is missing or invalid`);
        assert(isValidSitemapLastmod(webPage.dateModified), `${entry.relativePath}: WebPage schema dateModified is missing or invalid`);
        assert(isChronologicalDateRange(webPage.datePublished, webPage.dateModified), `${entry.relativePath}: WebPage schema datePublished should not be newer than dateModified`);
        assert(openGraphUpdatedTime === webPage.dateModified, `${entry.relativePath}: og:updated_time should match WebPage schema dateModified`);
        assert(webPage.isPartOf?.["@id"] === "https://shibamuscle.com/#website", `${entry.relativePath}: WebPage schema site link is missing`);
        assert(webPage.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: WebPage schema publisher organization is missing`);
        assert(webPage.primaryImageOfPage?.["@id"] === `${canonicalUrl}#primaryimage`, `${entry.relativePath}: WebPage schema primary image link is missing`);
        assert(webPage.image?.["@id"] === `${canonicalUrl}#primaryimage`, `${entry.relativePath}: WebPage schema image link is missing`);
    }

    auditStructuredDataImages(entry, graph);
    auditStructuredDataPrimaryImageConsistency(entry, html, graph, canonicalUrl);
    const primaryImageUrl = extractFirstGroup(html, /<meta property="og:image" content="([^"]+)">/i);

    if (hasVisibleBreadcrumb) {
        const breadcrumb = graph.find((node) => node?.["@id"] === `${canonicalUrl}#breadcrumb` && hasType(node, "BreadcrumbList"));
        assert(Boolean(breadcrumb), `${entry.relativePath}: BreadcrumbList schema is missing`);
        if (breadcrumb) {
            auditBreadcrumbStructuredData(entry, html, breadcrumb, canonicalUrl);
            assert(webPage?.breadcrumb?.["@id"] === breadcrumb["@id"], `${entry.relativePath}: WebPage schema does not reference BreadcrumbList`);
        }
    }

    if (isHomePage) {
        const application = graph.find((node) => hasType(node, "SoftwareApplication"));
        assert(Boolean(application), `${entry.relativePath}: SoftwareApplication schema is missing`);
        if (application) {
            assert(application.name === "Shiba", `${entry.relativePath}: SoftwareApplication name is incorrect`);
            assert(application.url === canonicalUrl, `${entry.relativePath}: SoftwareApplication URL is incorrect`);
            assert(application.applicationCategory === "HealthApplication", `${entry.relativePath}: SoftwareApplication category is incorrect`);
            assert(application.operatingSystem === "iOS", `${entry.relativePath}: SoftwareApplication operating system is incorrect`);
            assert(Array.isArray(application.featureList) && application.featureList.length >= 3, `${entry.relativePath}: SoftwareApplication feature list is incomplete`);
            assert(/^https:\/\/apps\.apple\.com\/[^/]+\/app\/id6785443075$/.test(application.downloadUrl || ""), `${entry.relativePath}: SoftwareApplication App Store URL is incorrect`);
        }
        auditHomeStructuredData(entry, html, graph, canonicalUrl, webPage);
    }

    if (isExercisePage) {
        auditExerciseStructuredData(entry, graph, canonicalUrl, webPage, { documentTitle, documentHeading, metaDescription, primaryImageUrl });
    }

    if (isStaticContentPage) {
        auditStaticContentStructuredData(entry, graph, canonicalUrl, webPage, expectedLanguage, { documentTitle, documentHeading, metaDescription, primaryImageUrl });
    }
}

function auditHomeStructuredData(entry, html, graph, canonicalUrl, webPage) {
    const itemListId = `${canonicalUrl}#exercise-preview-list`;
    const itemList = graph.find((node) => node?.["@id"] === itemListId && hasType(node, "ItemList"));
    const expectedSlugs = staticPageByFile.get("index.html").featuredSlugs;
    const links = Array.from(html.matchAll(/<a class="featured-lift" href="([^"]+)">([\s\S]*?)<\/a>/g));
    const copy = interfaceCopy(entry.locale);
    assert(new Set(expectedSlugs).size === expectedSlugs.length, `${entry.relativePath}: duplicate homepage exercise`);
    assert(links.length === expectedSlugs.length, `${entry.relativePath}: incorrect number of homepage exercise links`);
    for (const slug of ["bench-press", "squat", "deadlift", "lat-pulldown", "pull-up", "push-up"]) {
        assert(expectedSlugs.includes(slug), `${entry.relativePath}: missing featured exercise ${slug}`);
    }

    assert(Boolean(itemList), `${entry.relativePath}: homepage ItemList schema is missing`);
    if (!itemList) {
        return;
    }

    assert(itemList.url === `${canonicalUrl}#library`, `${entry.relativePath}: homepage ItemList URL is incorrect`);
    assert(itemList.inLanguage === languageTag(entry.locale), `${entry.relativePath}: homepage ItemList language is incorrect`);
    assert(itemList.numberOfItems === expectedSlugs.length, `${entry.relativePath}: homepage ItemList numberOfItems is incorrect`);
    assert(itemList.itemListOrder === "https://schema.org/ItemListOrderAscending", `${entry.relativePath}: homepage ItemList order is incorrect`);
    assert(itemList.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: homepage ItemList publisher organization is missing`);
    assert(itemList.publishingPrinciples === absoluteUrlForFile("methodology.html", entry.locale), `${entry.relativePath}: homepage ItemList publishingPrinciples URL is incorrect`);
    assert(referencesStructuredDataNode(webPage?.mainEntity, canonicalUrl + "#application"), entry.relativePath + ": homepage must reference the application");
    assert(referencesStructuredDataNode(webPage?.mainEntity, itemListId), `${entry.relativePath}: WebPage mainEntity should reference homepage ItemList`);
    assert(Array.isArray(itemList.itemListElement) && itemList.itemListElement.length === expectedSlugs.length, `${entry.relativePath}: homepage ItemList entries are incomplete`);

    (itemList.itemListElement || []).forEach((item, index) => {
        const file = `kg_${expectedSlugs[index]}.html`;
        const expectedUrl = absoluteUrlForFile(file, entry.locale);
        const exercise = exerciseFileIndex.byFile.get(file)?.exercise;
        const metric = exercise?.metadata.measurementKind === "reps" ? copy.reps : copy.weight;
        const [, href, content] = links[index] || [];
        assert(href === expectedUrl, `${entry.relativePath}: featured link should point to ${file}`);
        assert(content?.includes(escapeAttribute(metric)), `${entry.relativePath}: wrong measurement label for ${file}`);
        assert(content?.includes(escapeAttribute(item.item?.name)), `${entry.relativePath}: visible exercise and schema disagree for ${file}`);

        assert(item?.["@type"] === "ListItem", `${entry.relativePath}: homepage ItemList entry ${index + 1} should be a ListItem`);
        assert(item.position === index + 1, `${entry.relativePath}: homepage ItemList entry ${index + 1} position is incorrect`);
        assert(item.url === expectedUrl, `${entry.relativePath}: homepage ItemList entry ${index + 1} URL is incorrect`);
        assert(item.item?.["@type"] === "WebPage", `${entry.relativePath}: homepage ItemList entry ${index + 1} item should be a WebPage`);
        assert(item.item?.["@id"] === `${expectedUrl}#webpage`, `${entry.relativePath}: homepage ItemList entry ${index + 1} item id is incorrect`);
        assert(item.item?.url === expectedUrl, `${entry.relativePath}: homepage ItemList entry ${index + 1} item URL is incorrect`);
        assert(Boolean(item.item?.name), `${entry.relativePath}: homepage ItemList entry ${index + 1} item name is missing`);
        assert(/^https:\/\/shibamuscle\.com\/assets\//.test(item.item?.image || ""), `${entry.relativePath}: homepage ItemList entry ${index + 1} image URL is incorrect`);
        const resolvedImage = resolveLocalCrawlPath(entry.relativePath, item.item?.image || "");
        assert(Boolean(resolvedImage), `${entry.relativePath}: homepage ItemList entry ${index + 1} image URL cannot be resolved`);
        if (resolvedImage) {
            assertLocalFileExists(entry.relativePath, resolvedImage, item.item.image);
        }
    });
}

function auditBreadcrumbStructuredData(entry, html, breadcrumb, canonicalUrl) {
    const visibleItems = extractVisibleBreadcrumbItems(html);
    const schemaItems = Array.isArray(breadcrumb.itemListElement) ? breadcrumb.itemListElement : [];

    assert(visibleItems.length >= 2, `${entry.relativePath}: visible breadcrumb is incomplete`);
    assert(schemaItems.length === visibleItems.length, `${entry.relativePath}: BreadcrumbList item count should match visible breadcrumb`);
    assert(schemaItems.length >= 2, `${entry.relativePath}: BreadcrumbList schema is incomplete`);

    schemaItems.forEach((item, index) => {
        const visibleItem = visibleItems[index] || {};
        assert(item?.["@type"] === "ListItem", `${entry.relativePath}: BreadcrumbList item ${index + 1} should be a ListItem`);
        assert(item.position === index + 1, `${entry.relativePath}: BreadcrumbList item ${index + 1} position is incorrect`);
        assert(item.name === visibleItem.label, `${entry.relativePath}: BreadcrumbList item ${index + 1} name should match visible breadcrumb`);
        assert(typeof item.item === "string" && item.item.startsWith(SITE_ORIGIN), `${entry.relativePath}: BreadcrumbList item ${index + 1} should use an absolute site URL`);
        auditBreadcrumbStructuredDataTarget(entry, html, item, index + 1);
    });

    const firstItem = schemaItems[0];
    const lastItem = schemaItems[schemaItems.length - 1];
    assert(firstItem?.item === absoluteUrlForFile("index.html", entry.locale), `${entry.relativePath}: BreadcrumbList first item should link to the localized home`);
    assert(lastItem?.item === canonicalUrl, `${entry.relativePath}: BreadcrumbList last item should link to the canonical URL`);
    assert(lastItem?.name === visibleItems[visibleItems.length - 1]?.label, `${entry.relativePath}: BreadcrumbList last item name should match the current page label`);
}

function auditBreadcrumbStructuredDataTarget(entry, html, item, position) {
    const targetUrl = item?.item || "";
    const targetPath = resolveLocalCrawlPath(entry.relativePath, targetUrl);

    assert(Boolean(targetPath), `${entry.relativePath}: BreadcrumbList item ${position} URL cannot be resolved (${targetUrl})`);
    if (!targetPath) {
        return;
    }

    assert(availableHtml.has(targetPath), `${entry.relativePath}: BreadcrumbList item ${position} target is not generated (${targetUrl})`);
    assert(!noindexHtmlTargets.has(targetPath), `${entry.relativePath}: BreadcrumbList item ${position} should not target a noindex page (${targetUrl})`);
    if (!availableHtml.has(targetPath)) {
        return;
    }

    const fragmentId = extractHrefFragmentId(targetUrl);
    if (fragmentId) {
        if (targetPath === entry.relativePath) {
            assert(hasHtmlId(html, fragmentId), `${entry.relativePath}: BreadcrumbList item ${position} fragment target is missing (${targetUrl})`);
            return;
        }

        assert(readHtmlIdsByRelativePath(targetPath).has(fragmentId), `${entry.relativePath}: BreadcrumbList item ${position} fragment target is missing (${targetUrl})`);
    }
}

function extractVisibleBreadcrumbItems(html) {
    const breadcrumbHtml = html.match(/<nav class="breadcrumb"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || "";
    if (!breadcrumbHtml) {
        return [];
    }

    return Array.from(breadcrumbHtml.matchAll(/<(a|span)\b(?![^>]*breadcrumb-separator\b)([^>]*)>([\s\S]*?)<\/\1>/gi))
        .map((match) => ({
            tag: match[1].toLowerCase(),
            href: extractHtmlAttribute(match[0], "href"),
            label: decodeAuditHtml(htmlToText(match[3]))
        }))
        .filter((item) => item.label && item.label !== "/");
}

function auditWebSiteStructuredData(entry, website, expectedLanguage) {
    const navigationLocale = getNavigationLocaleForLanguage(entry.locale, expectedLanguage);
    const expectedNavigation = [
        ["index.html", getUiText(navigationLocale, "home")],
        ["exercises.html", getUiText(navigationLocale, "exerciseLibrary")],
        ["about.html", getUiText(navigationLocale, "about")],
        ["methodology.html", getUiText(navigationLocale, "methodology")],
        ["data-terms.html", getUiText(navigationLocale, "dataTerms")],
        ["contact.html", getUiText(navigationLocale, "contact")],
        ["privacy-policy.html", getUiText(navigationLocale, "privacy")]
    ];
    const hasPart = Array.isArray(website.hasPart) ? website.hasPart : [];

    assert(website.url === "https://shibamuscle.com/", `${entry.relativePath}: WebSite URL is incorrect`);
    assert(website.name === "Shiba Muscle", `${entry.relativePath}: WebSite name is incorrect`);
    assert(website.inLanguage === expectedLanguage, `${entry.relativePath}: WebSite language is incorrect`);
    assert(website.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: WebSite publisher organization is missing`);
    assert(hasPart.length === expectedNavigation.length, `${entry.relativePath}: WebSite navigation schema is incomplete`);

    expectedNavigation.forEach(([file, label]) => {
        const expectedUrl = absoluteUrlForFile(file, navigationLocale);
        const item = hasPart.find((node) => hasType(node, "SiteNavigationElement") && node.url === expectedUrl);

        assert(Boolean(item), `${entry.relativePath}: WebSite navigation schema is missing ${expectedUrl}`);
        if (item) {
            assert(item.name === label, `${entry.relativePath}: WebSite navigation label for ${expectedUrl} is incorrect`);
            auditWebSiteNavigationTarget(entry, item);
        }
    });
}

function auditWebSiteNavigationTarget(entry, item) {
    const targetPath = resolveLocalCrawlPath(entry.relativePath, item.url);

    assert(Boolean(targetPath), `${entry.relativePath}: WebSite navigation URL cannot be resolved (${item.url})`);
    if (!targetPath) {
        return;
    }

    assert(availableHtml.has(targetPath), `${entry.relativePath}: WebSite navigation target is not generated (${item.url})`);
    assert(!noindexHtmlTargets.has(targetPath), `${entry.relativePath}: WebSite navigation target should not be noindex (${item.url})`);
}

function getNavigationLocaleForLanguage(locale = "ja") {
    return locale;
}

function auditStructuredDataImages(entry, graph) {
    graph.forEach((node) => {
        collectStructuredDataImageUrls([
            node.image,
            node.primaryImageOfPage,
            hasType(node, "ImageObject") ? node.url : null
        ]).forEach((url) => {
            assert(/^https:\/\/shibamuscle\.com\/assets\//.test(url), `${entry.relativePath}: ${node["@id"] || node["@type"]} schema image should be an absolute HTTPS asset URL`);
            const resolved = resolveLocalCrawlPath(entry.relativePath, url);
            assert(Boolean(resolved), `${entry.relativePath}: ${node["@id"] || node["@type"]} schema image URL cannot be resolved (${url})`);
            if (resolved) {
                assertLocalFileExists(entry.relativePath, resolved, url);
            }
        });

        collectStructuredDataImageObjects(node).forEach((imageObject) => {
            auditStructuredDataImageObjectDimensions(entry, node, imageObject);
        });
    });
}

function auditStructuredDataPrimaryImageConsistency(entry, html, graph, canonicalUrl) {
    const primaryImage = graph.find((node) => node?.["@id"] === `${canonicalUrl}#primaryimage` && hasType(node, "ImageObject"));
    assert(Boolean(primaryImage), `${entry.relativePath}: primary ImageObject node is missing`);
    if (!primaryImage) {
        return;
    }

    const ogImage = extractFirstGroup(html, /<meta property="og:image" content="([^"]+)">/i);
    const twitterImage = extractFirstGroup(html, /<meta name="twitter:image" content="([^"]+)">/i);
    const ogImageAlt = decodeAuditHtml(extractFirstGroup(html, /<meta property="og:image:alt" content="([^"]+)">/i));
    const twitterImageAlt = decodeAuditHtml(extractFirstGroup(html, /<meta name="twitter:image:alt" content="([^"]+)">/i));
    const imageType = extractFirstGroup(html, /<meta property="og:image:type" content="([^"]+)">/i);
    const imageWidth = Number.parseInt(extractFirstGroup(html, /<meta property="og:image:width" content="([^"]+)">/i), 10);
    const imageHeight = Number.parseInt(extractFirstGroup(html, /<meta property="og:image:height" content="([^"]+)">/i), 10);

    assert(primaryImage.url === ogImage, `${entry.relativePath}: primary ImageObject url should match og:image`);
    assert(primaryImage.contentUrl === ogImage, `${entry.relativePath}: primary ImageObject contentUrl should match og:image`);
    assert(twitterImage === ogImage, `${entry.relativePath}: twitter:image should match primary ImageObject url`);
    assert(primaryImage.caption === ogImageAlt, `${entry.relativePath}: primary ImageObject caption should match og:image:alt`);
    assert(twitterImageAlt === ogImageAlt, `${entry.relativePath}: twitter:image:alt should match primary ImageObject caption`);
    assert(primaryImage.encodingFormat === imageType, `${entry.relativePath}: primary ImageObject encodingFormat should match og:image:type`);
    assert(primaryImage.width === imageWidth, `${entry.relativePath}: primary ImageObject width should match og:image:width`);
    assert(primaryImage.height === imageHeight, `${entry.relativePath}: primary ImageObject height should match og:image:height`);
}

function collectStructuredDataImageObjects(value, seen = new Set()) {
    if (!value || typeof value !== "object" || seen.has(value)) {
        return [];
    }
    seen.add(value);

    const current = !Array.isArray(value) && hasType(value, "ImageObject") && typeof value.url === "string"
        ? [value]
        : [];
    const children = (Array.isArray(value) ? value : Object.values(value))
        .flatMap((item) => collectStructuredDataImageObjects(item, seen));

    return current.concat(children);
}

function auditStructuredDataImageObjectDimensions(entry, ownerNode, imageObject) {
    const url = imageObject.url;
    const resolved = resolveLocalCrawlPath(entry.relativePath, url);
    if (!resolved || !isDimensionAuditableImage(resolved)) {
        return;
    }

    const label = ownerNode?.["@id"] || ownerNode?.["@type"] || "JSON-LD";
    assert(imageObject.contentUrl === url, `${entry.relativePath}: ${label} ImageObject contentUrl should match url`);
    assert(imageObject.encodingFormat === getImageMimeTypeFromPath(resolved), `${entry.relativePath}: ${label} ImageObject encodingFormat should match the image MIME type`);
    if (imageObject["@id"] && String(imageObject["@id"]).endsWith("#primaryimage")) {
        assert(imageObject.representativeOfPage === true, `${entry.relativePath}: primary ImageObject should be marked representativeOfPage`);
    }

    const width = imageObject.width;
    const height = imageObject.height;
    assert(Number.isInteger(width) && width > 0, `${entry.relativePath}: ${label} ImageObject width should be a positive integer`);
    assert(Number.isInteger(height) && height > 0, `${entry.relativePath}: ${label} ImageObject height should be a positive integer`);

    const dimensions = readLocalImageDimensions(resolved);
    assert(Boolean(dimensions), `${entry.relativePath}: ${label} ImageObject dimensions could not be read for ${url}`);
    if (!dimensions) {
        return;
    }

    assert(width === dimensions.width, `${entry.relativePath}: ${label} ImageObject width ${width} does not match ${url} intrinsic width ${dimensions.width}`);
    assert(height === dimensions.height, `${entry.relativePath}: ${label} ImageObject height ${height} does not match ${url} intrinsic height ${dimensions.height}`);
}

function getImageMimeTypeFromPath(pathname) {
    const normalized = String(pathname || "").split("?")[0].toLowerCase();
    if (normalized.endsWith(".svg")) return "image/svg+xml";
    if (normalized.endsWith(".png")) return "image/png";
    if (normalized.endsWith(".jpg") || normalized.endsWith(".jpeg")) return "image/jpeg";
    if (normalized.endsWith(".webp")) return "image/webp";
    return "";
}

function collectStructuredDataImageUrls(value) {
    if (!value) {
        return [];
    }

    if (typeof value === "string") {
        return [value];
    }

    if (Array.isArray(value)) {
        return value.flatMap((item) => collectStructuredDataImageUrls(item));
    }

    if (typeof value === "object") {
        if (typeof value.url === "string") {
            return [value.url];
        }
        if (typeof value["@id"] === "string" && Object.keys(value).length === 1) {
            return [];
        }
    }

    return [];
}

function getExpectedWebPageTypes(entry, sourceStaticPage, isExercisePage) {
    const types = ["WebPage"];
    if (isExercisePage && entry.file.startsWith("kg_")) {
        types.push("ItemPage");
    }
    if (sourceStaticPage?.kind === "home" || sourceStaticPage?.kind === "library") {
        types.push("CollectionPage");
    }

    const staticTypes = {
        "about.html": "AboutPage",
        "contact.html": "ContactPage"
    };
    const staticType = sourceStaticPage ? staticTypes[sourceStaticPage.file] : null;
    if (staticType) {
        types.push(staticType);
    }

    return types;
}

function auditStaticContentStructuredData(entry, graph, canonicalUrl, webPage, expectedLanguage, { documentTitle, documentHeading, metaDescription, primaryImageUrl }) {
    const article = graph.find((node) => node?.["@id"] === `${canonicalUrl}#article` && hasType(node, "Article"));
    const publishingPrinciplesUrl = getExpectedPublishingPrinciplesUrl(entry, expectedLanguage);

    assert(Boolean(article), `${entry.relativePath}: static content Article schema is missing`);
    if (!article) {
        return;
    }

    assert(Boolean(article.headline), `${entry.relativePath}: static Article headline is empty`);
    assert(Boolean(article.name), `${entry.relativePath}: static Article name is empty`);
    assert(Boolean(article.description) && article.description.length >= 45, `${entry.relativePath}: static Article description is too short`);
    assert(article.headline === documentHeading, `${entry.relativePath}: static Article headline should match the H1`);
    assert(article.name === documentHeading, `${entry.relativePath}: static Article name should match the H1`);
    assert(documentTitle.includes(article.headline), `${entry.relativePath}: static Article headline should be represented in the document title`);
    assert(article.description === metaDescription, `${entry.relativePath}: static Article description should match meta description`);
    assert(article.url === canonicalUrl, `${entry.relativePath}: static Article URL does not match canonical`);
    assert(article.inLanguage === expectedLanguage, `${entry.relativePath}: static Article language is incorrect`);
    assert(isValidSitemapLastmod(article.datePublished), `${entry.relativePath}: static Article datePublished is missing or invalid`);
    assert(isValidSitemapLastmod(article.dateModified), `${entry.relativePath}: static Article dateModified is missing or invalid`);
    assert(isChronologicalDateRange(article.datePublished, article.dateModified), `${entry.relativePath}: static Article datePublished should not be newer than dateModified`);
    assert(Array.isArray(article.image) && article.image.length >= 1, `${entry.relativePath}: static Article image list is missing`);
    assert(hasStructuredDataImageUrl(article.image, primaryImageUrl), `${entry.relativePath}: static Article image should include the primary page image`);
    assert(article.mainEntityOfPage?.["@id"] === `${canonicalUrl}#webpage`, `${entry.relativePath}: static Article mainEntityOfPage is incorrect`);
    assert(Boolean(article.articleSection), `${entry.relativePath}: static Article section is missing`);
    assert(Boolean(article.keywords) && article.keywords.length >= 10, `${entry.relativePath}: static Article keywords are missing or too short`);
    assert(article.author?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: static Article author organization is missing`);
    assert(article.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: static Article publisher organization is missing`);
    assert(article.publishingPrinciples === publishingPrinciplesUrl, `${entry.relativePath}: static Article publishingPrinciples URL is incorrect`);
    assert(article.isAccessibleForFree === true, `${entry.relativePath}: static Article should be marked accessible for free`);
    if (webPage) {
        assert(article.datePublished === webPage.datePublished, `${entry.relativePath}: static Article datePublished should match WebPage datePublished`);
        assert(article.dateModified === webPage.dateModified, `${entry.relativePath}: static Article dateModified should match WebPage dateModified`);
    }
    assert(referencesStructuredDataNode(webPage?.mainEntity, `${canonicalUrl}#article`), `${entry.relativePath}: WebPage mainEntity should reference static Article`);
}

function auditExerciseStructuredData(entry, graph, canonicalUrl, webPage, { documentTitle, documentHeading, metaDescription, primaryImageUrl }) {
    const exerciseMatch = exerciseFileIndex.byFile.get(entry.file);
    const measurementKind = exerciseMatch?.exercise?.metadata?.measurementKind || "weight";
    const measurementCopy = getMeasurementCopy(measurementKind, entry.locale);
    const exerciseTerm = graph.find((node) => node?.["@id"] === `${canonicalUrl}#exercise` && hasType(node, "DefinedTerm"));
    const article = graph.find((node) => node?.["@id"] === `${canonicalUrl}#article` && hasType(node, "Article"));
    const dataCatalogId = `${canonicalUrl}#exercise-data-catalog`;
    const dataCatalogUrl = `${canonicalUrl}#other-workouts`;
    const dataCatalog = graph.find((node) => node?.["@id"] === dataCatalogId && hasType(node, "DataCatalog"));
    const dataset = graph.find((node) => node?.["@id"] === `${canonicalUrl}#dataset` && hasType(node, "Dataset"));
    const publishingPrinciplesUrl = absoluteUrlForFile("methodology.html", entry.locale);
    const datasetLicenseUrl = absoluteUrlForFile("data-terms.html", entry.locale);

    assert(Boolean(exerciseTerm), `${entry.relativePath}: exercise DefinedTerm schema is missing`);
    assert(Boolean(article), `${entry.relativePath}: exercise Article schema is missing`);
    assert(Boolean(dataCatalog), `${entry.relativePath}: exercise DataCatalog schema is missing`);
    assert(Boolean(dataset), `${entry.relativePath}: exercise Dataset schema is missing`);

    if (exerciseTerm) {
        assert(Boolean(exerciseTerm.name), `${entry.relativePath}: exercise DefinedTerm name is empty`);
        assert(Boolean(exerciseTerm.description), `${entry.relativePath}: exercise DefinedTerm description is empty`);
        assert(Boolean(exerciseTerm.termCode), `${entry.relativePath}: exercise DefinedTerm termCode is empty`);
    }

    if (article) {
        assert(Boolean(article.headline), `${entry.relativePath}: Article headline is empty`);
        assert(Boolean(article.name), `${entry.relativePath}: Article name is empty`);
        assert(Boolean(article.description), `${entry.relativePath}: Article description is empty`);
        assert(article.headline.includes(documentHeading), `${entry.relativePath}: Article headline should include the H1`);
        assert(article.name === documentHeading, `${entry.relativePath}: Article name should match the H1`);
        assert(documentTitle.includes(article.headline), `${entry.relativePath}: Article headline should be represented in the document title`);
        assert(article.description === metaDescription, `${entry.relativePath}: Article description should match meta description`);
        assert(article.url === canonicalUrl, `${entry.relativePath}: Article URL does not match canonical`);
        assert(article.inLanguage === languageTag(entry.locale), `${entry.relativePath}: Article language is incorrect`);
        assert(Array.isArray(article.image) && article.image.length >= 1, `${entry.relativePath}: Article image list is missing`);
        assert(article.mainEntityOfPage?.["@id"] === `${canonicalUrl}#webpage`, `${entry.relativePath}: Article mainEntityOfPage is incorrect`);
        assert(isValidSitemapLastmod(article.datePublished), `${entry.relativePath}: Article datePublished is missing or invalid`);
        assert(isValidSitemapLastmod(article.dateModified), `${entry.relativePath}: Article dateModified is missing or invalid`);
        assert(isChronologicalDateRange(article.datePublished, article.dateModified), `${entry.relativePath}: Article datePublished should not be newer than dateModified`);
        assert(hasStructuredDataImageUrl(article.image, primaryImageUrl), `${entry.relativePath}: Article image should include the primary page image`);
        assert(Boolean(article.articleSection), `${entry.relativePath}: Article section is missing`);
        assert(Boolean(article.keywords) && article.keywords.length >= 10, `${entry.relativePath}: Article keywords are missing or too short`);
        assert(article.about?.["@id"] === `${canonicalUrl}#exercise`, `${entry.relativePath}: Article about link should reference the exercise node`);
        assert(Array.isArray(article.mentions) && article.mentions.length >= 1, `${entry.relativePath}: Article muscle mentions are missing`);
        assert(article.author?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: Article author organization is missing`);
        assert(article.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: Article publisher organization is missing`);
        assert(article.publishingPrinciples === publishingPrinciplesUrl, `${entry.relativePath}: Article publishingPrinciples URL is incorrect`);
        assert(article.isAccessibleForFree === true, `${entry.relativePath}: Article should be marked accessible for free`);
        if (webPage) {
            assert(article.datePublished === webPage.datePublished, `${entry.relativePath}: Article datePublished should match WebPage datePublished`);
            assert(article.dateModified === webPage.dateModified, `${entry.relativePath}: Article dateModified should match WebPage dateModified`);
        }
    }

    if (dataCatalog) {
        assert(Boolean(dataCatalog.name), `${entry.relativePath}: DataCatalog name is empty`);
        assert(Boolean(dataCatalog.description) && dataCatalog.description.length >= 50, `${entry.relativePath}: DataCatalog description is too short`);
        assert(dataCatalog.url === dataCatalogUrl, `${entry.relativePath}: DataCatalog URL does not point to the exercise catalog section`);
        assert(dataCatalog.inLanguage === languageTag(entry.locale), `${entry.relativePath}: DataCatalog language is incorrect`);
        assert(dataCatalog.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: DataCatalog publisher organization is missing`);
        assert(dataCatalog.dataset?.["@id"] === `${canonicalUrl}#dataset`, `${entry.relativePath}: DataCatalog should reference the page Dataset`);
        assert(dataCatalog.publishingPrinciples === publishingPrinciplesUrl, `${entry.relativePath}: DataCatalog publishingPrinciples URL is incorrect`);
    }

    if (dataset) {
        assert(Boolean(dataset.name), `${entry.relativePath}: Dataset name is empty`);
        assert(dataset.identifier === `${canonicalUrl}#dataset`, `${entry.relativePath}: Dataset identifier should match the canonical dataset node`);
        assert(Boolean(dataset.description) && dataset.description.length >= 50, `${entry.relativePath}: Dataset description is too short`);
        assert(dataset.url === canonicalUrl, `${entry.relativePath}: Dataset URL does not match canonical`);
        assert(dataset.inLanguage === languageTag(entry.locale), `${entry.relativePath}: Dataset language is incorrect`);
        assert(isValidSitemapLastmod(dataset.datePublished), `${entry.relativePath}: Dataset datePublished is missing or invalid`);
        assert(isValidSitemapLastmod(dataset.dateModified), `${entry.relativePath}: Dataset dateModified is missing or invalid`);
        assert(isChronologicalDateRange(dataset.datePublished, dataset.dateModified), `${entry.relativePath}: Dataset datePublished should not be newer than dateModified`);
        assert(Boolean(dataset.image), `${entry.relativePath}: Dataset image is missing`);
        assert(hasStructuredDataImageUrl(dataset.image, primaryImageUrl), `${entry.relativePath}: Dataset image should match the primary page image`);
        assert(Array.isArray(dataset.keywords) && dataset.keywords.length >= 1, `${entry.relativePath}: Dataset keywords are missing`);
        assert(dataset.about?.["@id"] === `${canonicalUrl}#exercise`, `${entry.relativePath}: Dataset about link should reference the exercise node`);
        assert(dataset.creator?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: Dataset creator organization is missing`);
        assert(dataset.publisher?.["@id"] === "https://shibamuscle.com/#organization", `${entry.relativePath}: Dataset publisher organization is missing`);
        assert(dataset.publishingPrinciples === publishingPrinciplesUrl, `${entry.relativePath}: Dataset publishingPrinciples URL is incorrect`);
        assert(dataset.license === datasetLicenseUrl, `${entry.relativePath}: Dataset license URL is incorrect`);
        assert(dataset.includedInDataCatalog?.["@id"] === dataCatalogId, `${entry.relativePath}: Dataset catalog link is missing or incorrect`);
        assert(dataset.isAccessibleForFree === true, `${entry.relativePath}: Dataset should be marked accessible for free`);
        assert(Array.isArray(dataset.variableMeasured) && dataset.variableMeasured.length >= 3, `${entry.relativePath}: Dataset measured variables are incomplete`);
        assert(dataset.variableMeasured?.[2] === measurementCopy.detailLabel, `${entry.relativePath}: Dataset measured variable label is not localized`);
        assert(dataset.measurementTechnique === getExpectedDatasetMeasurementTechnique(measurementKind, entry.locale), `${entry.relativePath}: Dataset measurement technique is not localized`);
        if (webPage) {
            assert(dataset.datePublished === webPage.datePublished, `${entry.relativePath}: Dataset datePublished should match WebPage datePublished`);
            assert(dataset.dateModified === webPage.dateModified, `${entry.relativePath}: Dataset dateModified should match WebPage dateModified`);
        }
    }

    if (webPage) {
        [
            `${canonicalUrl}#article`,
            `${canonicalUrl}#dataset`,
            `${canonicalUrl}#exercise`
        ].forEach((id) => {
            assert(referencesStructuredDataNode(webPage.mainEntity, id), `${entry.relativePath}: WebPage mainEntity should reference ${id}`);
        });
    }
}

function hasStructuredDataImageUrl(value, expectedUrl) {
    if (!expectedUrl) {
        return false;
    }

    if (typeof value === "string") {
        return value === expectedUrl;
    }

    if (Array.isArray(value)) {
        return value.some((item) => hasStructuredDataImageUrl(item, expectedUrl));
    }

    if (value && typeof value === "object") {
        return value.url === expectedUrl || value.contentUrl === expectedUrl;
    }

    return false;
}

function getExpectedPublishingPrinciplesUrl(entry, expectedLanguage) {
    const locale = expectedLanguage === "en" ? "en" : entry.locale;

    return absoluteUrlForFile("methodology.html", locale);
}

function getExpectedDatasetMeasurementTechnique(measurementKind, locale) {
    const dict = dictionary(locale);
    if (dict) return dict.interface[measurementKind] + " · " + dict.interface.standards;
    locale = baseLanguage(locale);
    const techniques = {
        ja: {
            reps: "性別、体重、年齢別の平均レップ数と基準レップ数の表です。",
            weight: "性別、体重、年齢別の平均重量と筋力基準の表です。"
        },
        ko: {
            reps: "성별, 체중, 나이별 평균 반복 횟수와 기준 반복 횟수 표입니다.",
            weight: "성별, 체중, 나이별 평균 중량과 근력 기준 표입니다."
        },
        "zh-hant": {
            reps: "依性別、體重與年齡整理的平均次數與標準次數表。",
            weight: "依性別、體重與年齡整理的平均重量與肌力標準表。"
        },
        "zh-hans": {
            reps: "按性别、体重和年龄整理的平均次数与标准次数表。",
            weight: "按性别、体重和年龄整理的平均重量与力量标准表。"
        },
        es: {
            reps: "Tablas de repeticiones medias y estándares de repeticiones por sexo, peso corporal y edad.",
            weight: "Tablas de peso medio y estándares de fuerza por sexo, peso corporal y edad."
        },
        fr: {
            reps: "Tableaux de répétitions moyennes et de standards de répétitions par sexe, poids corporel et âge.",
            weight: "Tableaux de poids moyen et de standards de force par sexe, poids corporel et âge."
        },
        de: {
            reps: "Tabellen zu durchschnittlichen Wiederholungen und Wiederholungsstandards nach Geschlecht, Körpergewicht und Alter.",
            weight: "Tabellen zu Durchschnittsgewicht und Kraftstandards nach Geschlecht, Körpergewicht und Alter."
        },
        id: {
            reps: "Tabel repetisi rata-rata dan standar repetisi berdasarkan jenis kelamin, berat badan, dan usia.",
            weight: "Tabel berat rata-rata dan standar kekuatan berdasarkan jenis kelamin, berat badan, dan usia."
        },
        "pt-br": {
            reps: "Tabelas de repetições médias e padrões de repetições por sexo, peso corporal e idade.",
            weight: "Tabelas de carga média e padrões de força por sexo, peso corporal e idade."
        },
        en: {
            reps: "Average rep and rep standard tables by sex, bodyweight, and age.",
            weight: "Average load and strength standard tables by sex, bodyweight, and age."
        }
    };
    const kind = measurementKind === "reps" ? "reps" : "weight";

    return techniques[locale]?.[kind] || techniques.en[kind];
}

function extractJsonLdScripts(entry, html) {
    return Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)).map((match) => {
        try {
            return JSON.parse(match[1]);
        } catch (error) {
            assert(false, `${entry.relativePath}: JSON-LD is invalid JSON (${error.message})`);
            return {};
        }
    });
}

function hasGraphNode(graph, type, id) {
    return graph.some((node) => node?.["@id"] === id && hasType(node, type));
}

function referencesStructuredDataNode(value, id) {
    if (!value) {
        return false;
    }

    return (Array.isArray(value) ? value : [value]).some((item) => item?.["@id"] === id);
}

function auditStructuredDataGraphReferences(entry, graph) {
    const ids = new Set(graph.map((node) => node?.["@id"]).filter(Boolean));

    graph.forEach((node) => {
        collectStructuredDataReferenceIds(node).forEach(({ id, path }) => {
            assert(isCanonicalStructuredDataUrl(id), `${entry.relativePath}: JSON-LD reference ${path} should use the canonical site origin (${id})`);
            assert(ids.has(id), `${entry.relativePath}: JSON-LD reference ${path} points to missing graph node ${id}`);
        });
    });
}

function auditStructuredDataAbsoluteUrls(entry, document) {
    collectStructuredDataAbsoluteUrls(document).forEach(({ url, path }) => {
        assert(isAllowedStructuredDataAbsoluteUrl(url), `${entry.relativePath}: JSON-LD absolute URL ${path} has an unexpected origin (${url})`);
    });
}

function collectStructuredDataAbsoluteUrls(value, path = [], urls = [], seen = new Set()) {
    if (typeof value === "string") {
        if (/^https?:\/\//i.test(value)) {
            urls.push({ url: value, path: path.join(".") || "@context" });
        }
        return urls;
    }

    if (!value || typeof value !== "object" || seen.has(value)) {
        return urls;
    }
    seen.add(value);

    const entries = Array.isArray(value)
        ? value.map((item, index) => [String(index), item])
        : Object.entries(value);

    entries.forEach(([key, child]) => {
        collectStructuredDataAbsoluteUrls(child, path.concat(key), urls, seen);
    });

    return urls;
}

function isAllowedStructuredDataAbsoluteUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.origin === SITE_ORIGIN || parsed.origin === "https://schema.org" || parsed.origin === "https://apps.apple.com";
    } catch {
        return false;
    }
}

function collectStructuredDataReferenceIds(value, path = [], references = [], seen = new Set()) {
    if (!value || typeof value !== "object" || seen.has(value)) {
        return references;
    }
    seen.add(value);

    if (!Array.isArray(value) && typeof value["@id"] === "string" && Object.keys(value).length === 1) {
        references.push({ id: value["@id"], path: path.join(".") || "@graph" });
        return references;
    }

    const entries = Array.isArray(value)
        ? value.map((item, index) => [String(index), item])
        : Object.entries(value).filter(([key]) => key !== "@id");

    entries.forEach(([key, child]) => {
        collectStructuredDataReferenceIds(child, path.concat(key), references, seen);
    });

    return references;
}

function hasType(node, type) {
    const nodeType = node?.["@type"];
    return Array.isArray(nodeType) ? nodeType.includes(type) : nodeType === type;
}

function auditExerciseUnitDisplay(entry, html) {
    const unit = entry.file.startsWith("lb_") ? "lb" : entry.file.startsWith("kg_") ? "kg" : null;
    if (!unit) {
        return;
    }

    const averageSummary = extractFirstMatch(html, /<section class="container exercise-average-summary"[\s\S]*?<\/section>/i);
    const averageTable = extractFirstMatch(html, /<table class="average-section-table">[\s\S]*?<\/table>/i);
    const recordWeights = Array.from(html.matchAll(/<p class="record-weight">([\s\S]*?)<\/p>/gi)).map((match) => match[1]).join("\n");
    const oppositeUnit = unit === "kg" ? "lb" : "kg";
    const exercise = exerciseFileIndex.byFile.get(entry.file)?.exercise;
    if (exercise?.sharedBlocks?.records) {
        const source = localizeExerciseHtml(exercise.sharedBlocks.records, { exercise, unit, locale: entry.locale, block: "records" });
        const values = (content, locale) => {
            // Only separators between digits belong to the figure. The period
            // after a label such as "Wdh." is part of the label.
            const formatter = new Intl.NumberFormat(locale);
            const parts = formatter.formatToParts(12345.6);
            const symbol = (type) => parts.find((item) => item.type === type)?.value;
            const digits = Array.from({ length: 10 }, (_, i) => formatter.format(i));
            const figure = (text) => text.replaceAll(symbol("group"), "").replace(symbol("decimal"), ".");
            return Array.from(content.matchAll(/<p class="record-weight">([^<]*)<\/p>/gi), (match) => {
                const normalized = match[1].replace(/\p{Nd}/gu, (c) => digits.includes(c) ? String(digits.indexOf(c)) : c);
                return (normalized.match(/\d+(?:[.,\u00a0\u202f\u066b\u066c]\d+)*|\b(?:kg|lb|oz)\b/g) || []).map(figure).join(" ");
            }).join("|");
        };
        assert(values(source, "en") === values(html, entry.locale),
            `${entry.relativePath}: a record value or unit changed during presentation`);
    }

    [
        ["average summary", averageSummary],
        ["average table", averageTable],
        ["record weights", recordWeights]
    ].forEach(([label, fragment]) => {
        assert(!hasOppositeWeightUnit(fragment, unit), `${entry.relativePath}: ${label} contains ${oppositeUnit} on the ${unit} page`);
    });
}

function auditExerciseTitleLocalization(entry, html) {
    const exerciseMatch = exerciseFileIndex.byFile.get(entry.file);
    const japaneseName = exerciseMatch?.exercise?.names?.ja || "";
    const title = decodeAuditHtml(extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i));
    const h1 = decodeAuditHtml(htmlToText(extractFirstGroup(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));

    assert(Boolean(title), `${entry.relativePath}: exercise title should not be empty`);
    assert(Boolean(h1), `${entry.relativePath}: exercise H1 should not be empty`);
    assert(title.includes("Shiba Muscle"), `${entry.relativePath}: exercise title should include the site name`);
    assert(title !== h1, `${entry.relativePath}: exercise title should be more specific than the H1`);

    if (entry.locale === "ja") {
        return;
    }

    assert(!/[\u3040-\u30ff]/.test(title), `${entry.relativePath}: exercise title contains Japanese kana`);
    assert(!/[\u3040-\u30ff]/.test(h1), `${entry.relativePath}: exercise H1 contains Japanese kana`);
    if (/[\u3040-\u30ff]/.test(japaneseName)) {
        assert(!title.includes(japaneseName), `${entry.relativePath}: exercise title uses Japanese fallback name ${japaneseName}`);
        assert(!h1.includes(japaneseName), `${entry.relativePath}: exercise H1 uses Japanese fallback name ${japaneseName}`);
    }
}

function auditExercisePrimaryImageAlt(entry, html) {
    const h1 = decodeAuditHtml(htmlToText(extractFirstGroup(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i)));
    const primaryImage = Array.from(html.matchAll(/<img\b[^>]*>/gi))
        .map((match) => match[0])
        .find((tag) => /\bworkout-main-image\b/.test(tag) && /\sfetchpriority="high"/i.test(tag));

    assert(Boolean(primaryImage), `${entry.relativePath}: exercise primary image is missing`);
    if (!primaryImage) {
        return;
    }

    const alt = decodeAuditHtml(extractHtmlAttribute(primaryImage, "alt"));
    const src = extractHtmlAttribute(primaryImage, "src");

    assert(alt === h1, `${entry.relativePath}: exercise primary image alt should match the H1`);
    assert(!looksLikeImageFilename(alt), `${entry.relativePath}: exercise primary image alt should not be a filename`);
    assert(alt !== src, `${entry.relativePath}: exercise primary image alt should not duplicate the image src`);
}

function looksLikeImageFilename(value) {
    return /(?:^|\/)[\w.-]+\.(?:png|jpe?g|webp|gif|svg)$/i.test(value || "");
}

function extractFirstMatch(text, pattern) {
    return text.match(pattern)?.[0] || "";
}

function extractFirstGroup(text, pattern) {
    return text.match(pattern)?.[1]?.trim() || "";
}

function extractHtmlAttribute(tag, name) {
    const match = tag.match(new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));

    return match?.[1] || match?.[2] || match?.[3] || "";
}

function htmlToText(value) {
    return String(value || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function hasOppositeWeightUnit(fragment, unit) {
    if (unit === "kg") {
        return /\b(?:lb|lbs|pounds?)\b/i.test(fragment);
    }

    return /\bkg\b/i.test(fragment);
}

function auditNoCategorySubNav(entry, html) {
    const subNavMatch = html.match(/<div class="sub-nav">[\s\S]*?<\/div>\s*<\/header>/i);
    if (!subNavMatch) {
        return;
    }

    const hasCategoryLink = CATEGORY_SECTION_IDS.some((sectionId) => subNavMatch[0].includes(`#${sectionId}`));
    assert(!hasCategoryLink, `${entry.relativePath}: category sub-nav should be hidden when other workouts are absent`);
}

function localizeStaticPageForAudit(page, locale) {
    if (page.englishOnly === true) {
        const { locales, ...basePage } = page;
        return basePage;
    }

    return localizeStaticPage(page, locale);
}

function listHtmlEntries() {
    const entries = [];

    getGeneratedLocales().forEach((locale) => {
        const dir = locale.outputDir ? join(ROOT, locale.outputDir) : ROOT;
        if (!existsSync(dir)) {
            return;
        }

        readdirSync(dir)
            .filter((file) => file.endsWith(".html"))
            .sort((left, right) => left.localeCompare(right))
            .forEach((file) => {
                entries.push({
                    file,
                    locale: locale.code,
                    relativePath: locale.outputDir ? `${locale.outputDir}/${file}` : file,
                    path: join(dir, file)
                });
            });

        if (locale.code === "ja") {
            const japaneseHomePath = join(ROOT, "ja", "index.html");
            if (existsSync(japaneseHomePath)) {
                entries.push({
                    file: "index.html",
                    locale: "ja",
                    relativePath: "ja/index.html",
                    path: japaneseHomePath
                });
            }
        }
    });

    return entries;
}

function auditKoreanHtml(entry, html) {
    const normalized = stripIntentionalLanguageSwitchText(html)
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<script[\s\S]*?<\/script>/gi, "");

    JAPANESE_LEFTOVER_PATTERNS.forEach((pattern) => {
        assert(!pattern.test(normalized), `${entry.relativePath}: Japanese text remains in Korean output`);
    });

    assert(!/中文/.test(normalized), `${entry.relativePath}: Chinese language text remains outside the language switch`);
}

function auditSpanishHtml(entry, html) {
    const normalized = stripIntentionalLanguageSwitchText(html)
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<script[\s\S]*?<\/script>/gi, "");

    JAPANESE_LEFTOVER_PATTERNS.forEach((pattern) => {
        assert(!pattern.test(normalized), `${entry.relativePath}: Japanese text remains in Spanish output`);
    });

    assert(!/[\u3040-\u30ff]/.test(normalized), `${entry.relativePath}: Japanese kana remains in Spanish output`);
}

function auditFrenchHtml(entry, html) {
    auditLatinLocalizedHtml(entry, html, "French");
}

function auditGermanHtml(entry, html) {
    auditLatinLocalizedHtml(entry, html, "German");
}

function auditIndonesianHtml(entry, html) {
    const normalized = stripIntentionalLanguageSwitchText(html)
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<script[\s\S]*?<\/script>/gi, "");

    JAPANESE_LEFTOVER_PATTERNS.forEach((pattern) => {
        assert(!pattern.test(normalized), `${entry.relativePath}: Japanese text remains in Indonesian output`);
    });

    assert(!/[\u3040-\u30ff]/.test(normalized), `${entry.relativePath}: Japanese kana remains in Indonesian output`);
}

function auditEnglishHtml(entry, html) {
    const normalized = stripIntentionalLanguageSwitchText(html)
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<script[\s\S]*?<\/script>/gi, "");

    JAPANESE_LEFTOVER_PATTERNS.forEach((pattern) => {
        assert(!pattern.test(normalized), `${entry.relativePath}: Japanese text remains in English output`);
    });

    assert(!/[\u3040-\u30ff]/.test(normalized), `${entry.relativePath}: Japanese kana remains in English output`);
}

function auditLatinLocalizedHtml(entry, html, languageName) {
    const normalized = stripIntentionalLanguageSwitchText(html)
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<script[\s\S]*?<\/script>/gi, "");

    JAPANESE_LEFTOVER_PATTERNS.forEach((pattern) => {
        assert(!pattern.test(normalized), `${entry.relativePath}: Japanese text remains in ${languageName} output`);
    });

    assert(!/[\u3040-\u30ff]/.test(normalized), `${entry.relativePath}: Japanese kana remains in ${languageName} output`);
}

function auditJapaneseStaticPageHtml(entry, html, isStaticPage) {
    if (!isStaticPage) {
        return;
    }

    const title = extractFirstGroup(html, /<title>([\s\S]*?)<\/title>/i);
    const description = extractFirstGroup(html, /<meta name="description" content="([^"]+)">/i);

    assert(html.includes('<html lang="ja"'), `${entry.relativePath}: Japanese static page should use html lang ja`);
    assert(hasJapaneseText(title), `${entry.relativePath}: Japanese static page title should be localized`);
    assert(hasJapaneseText(description), `${entry.relativePath}: Japanese static page description should be localized`);
    assert(!html.includes("Plan workouts, log sets, and review progress with Shiba."), `${entry.relativePath}: English homepage description remains on Japanese root`);
    assert(!html.includes("Plan. Log. Improve."), `${entry.relativePath}: English homepage hero copy remains on Japanese root`);
}

function hasJapaneseText(text) {
    return /[\u3040-\u30ff\u4e00-\u9fff]/.test(text || "");
}

// Avoid retaining tens of thousands of complete HTML strings through
// substring references to their titles, descriptions or element IDs.
function detach(text) {
    return (" " + text).slice(1);
}

function auditSectionDrift(entry, localizedHtml) {
    const jaPath = join(ROOT, entry.file);
    if (!existsSync(jaPath)) {
        return;
    }

    if (!standardStructure.has(entry.file)) standardStructure.set(entry.file, buildStructureSignature(readBuildHtml(jaPath)));
    const jaSignature = standardStructure.get(entry.file);
    const localizedSignature = buildStructureSignature(localizedHtml);

    assert(JSON.stringify(jaSignature) === JSON.stringify(localizedSignature), `${entry.relativePath}: section/table structure drifted from Japanese canonical page`);
}

function buildStructureSignature(html) {
    return {
        sectionIds: Array.from(html.matchAll(/<h[23]\s+id="([^"]+)"\s+class="section-title"/g)).map((match) => match[1]),
        tables: count(html, /<table\b/g),
        cards: count(html, /class="[^"]*\bexercise-card\b[^"]*"/g),
        averageTables: count(html, /class="average-section-table"/g),
        standardsGroups: count(html, /data-tab-group="Standards Exercise"/g),
        tabs: count(html, /<div class="tab/g)
    };
}

function auditInternalLinks(entry, html, isIndexablePage) {
    Array.from(html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)).forEach((match) => {
        const anchor = match[0];
        const tag = anchor.match(/^<a\b[^>]*>/i)?.[0] || "";
        const href = extractHtmlAttribute(tag, "href");
        const resolved = resolveLocalCrawlPath(entry.relativePath, href);
        if (!resolved?.endsWith(".html")) {
            return;
        }

        assert(availableHtml.has(resolved), `${entry.relativePath}: broken internal link to ${href}`);
        auditInternalLinkLabel(entry, anchor, tag, href);

        if (isIndexablePage && noindexHtmlTargets.has(resolved)) {
            assert(hasHtmlRelToken(tag, "nofollow"), `${entry.relativePath}: indexable page should not follow noindex page ${href}`);
        }
    });
}

function auditInternalLinkLabel(entry, anchor, tag, href) {
    const label = extractAnchorAccessibleLabel(anchor, tag);

    assert(Boolean(label), `${entry.relativePath}: internal link to ${href} should have accessible text`);
    if (!label) {
        return;
    }

    assert(!looksLikeImageFilename(label), `${entry.relativePath}: internal link to ${href} should not use an image filename as link text`);
    assert(!/^https?:\/\//i.test(label), `${entry.relativePath}: internal link to ${href} should not use a raw URL as link text`);
}

function extractAnchorAccessibleLabel(anchor, tag) {
    const body = anchor
        .replace(/^<a\b[^>]*>/i, "")
        .replace(/<\/a>\s*$/i, "")
        .replace(/<img\b[^>]*>/gi, (imageTag) => ` ${extractHtmlAttribute(imageTag, "alt")} `);
    const visibleText = normalizeAuditText(body.replace(/<[^>]+>/g, " "));

    return visibleText
        || normalizeAuditText(extractHtmlAttribute(tag, "aria-label"))
        || normalizeAuditText(extractHtmlAttribute(tag, "title"));
}

function auditInternalFragmentLinks(entry, html) {
    let match;
    const anchorPattern = /<a\b[^>]*>/gi;

    while ((match = anchorPattern.exec(html))) {
        const href = extractHtmlAttribute(match[0], "href");
        const fragmentId = extractHrefFragmentId(href);
        if (!fragmentId) {
            continue;
        }

        const targetPath = resolveLocalFragmentTargetPath(entry.relativePath, href);
        if (!targetPath) {
            continue;
        }

        assert(availableHtml.has(targetPath), `${entry.relativePath}: broken internal fragment link to ${href}`);
        if (!availableHtml.has(targetPath)) {
            continue;
        }

        if (targetPath === entry.relativePath) {
            assert(hasHtmlId(html, fragmentId), `${entry.relativePath}: internal fragment link target is missing ${href}`);
            continue;
        }

        assert(readHtmlIdsByRelativePath(targetPath).has(fragmentId), `${entry.relativePath}: internal fragment link target is missing ${href}`);
    }
}

function extractHrefFragmentId(href) {
    if (!href || !href.includes("#")) {
        return "";
    }

    const fragment = href.slice(href.indexOf("#") + 1);
    if (!fragment) {
        return "";
    }

    try {
        return decodeURIComponent(fragment);
    } catch {
        return fragment;
    }
}

function resolveLocalFragmentTargetPath(from, href) {
    if (!href || !href.includes("#")) {
        return "";
    }

    const withoutFragment = href.slice(0, href.indexOf("#"));
    if (!withoutFragment) {
        return from;
    }

    return resolveLocalCrawlPath(from, href) || "";
}

function readHtmlIdsByRelativePath(relativePath) {
    if (!htmlIdCache.has(relativePath)) {
        htmlIdCache.set(relativePath, collectHtmlIds(readBuildHtml(join(ROOT, relativePath))));
    }

    return htmlIdCache.get(relativePath);
}

function hasHtmlId(html, id) {
    return html.includes(`id="${id}"`);
}

function collectHtmlIds(html) {
    const ids = new Set();
    let match;
    const idPattern = /\sid="([^"]+)"/gi;

    while ((match = idPattern.exec(html))) {
        ids.add((" " + match[1]).slice(1));
    }

    return ids;
}

function auditDuplicateHtmlIds(entry, html) {
    const ids = new Set();
    let match;
    const idPattern = /\sid="([^"]+)"/gi;

    while ((match = idPattern.exec(html))) {
        const id = match[1];

        assert(Boolean(id.trim()), `${entry.relativePath}: HTML id should not be empty`);
        assert(!ids.has(id), `${entry.relativePath}: duplicate HTML id "${id}"`);
        ids.add(id);
    }
}

function auditCanonicalHomeLinks(entry, html) {
    Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)).forEach((match) => {
        const href = match[1];
        assert(!/(^|\/)index\.html(?:#|$)/.test(href), `${entry.relativePath}: home link should use the canonical directory URL, not ${href}`);
    });
}

function auditTargetBlankLinks(entry, html) {
    Array.from(html.matchAll(/<a\b(?=[^>]*\btarget=(?:"_blank"|'_blank'|_blank))[^>]*>/gi)).forEach((match) => {
        const relTokens = new Set(extractHtmlAttribute(match[0], "rel").split(/\s+/).filter(Boolean).map((token) => token.toLowerCase()));

        assert(relTokens.has("noopener"), `${entry.relativePath}: target="_blank" link should include rel="noopener"`);
        assert(relTokens.has("noreferrer"), `${entry.relativePath}: target="_blank" link should include rel="noreferrer"`);
    });
}

function auditExternalAnchorLinks(entry, html) {
    Array.from(html.matchAll(/<a\b[^>]*>/gi)).forEach((match) => {
        const tag = match[0];
        const href = extractHtmlAttribute(tag, "href");
        if (!/^https?:\/\//i.test(href || "")) {
            return;
        }

        let parsed;
        try {
            parsed = new URL(href);
        } catch {
            assert(false, `${entry.relativePath}: external link URL is invalid (${href})`);
            return;
        }

        if (parsed.origin === SITE_ORIGIN) {
            return;
        }

        assert(parsed.protocol === "https:", `${entry.relativePath}: external link should use HTTPS (${href})`);
        assert(/\btarget=(?:"_blank"|'_blank'|_blank)/i.test(tag), `${entry.relativePath}: external link should open in a new tab (${href})`);
        assert(hasHtmlRelToken(tag, "noopener"), `${entry.relativePath}: external link should include rel=noopener (${href})`);
        assert(hasHtmlRelToken(tag, "noreferrer"), `${entry.relativePath}: external link should include rel=noreferrer (${href})`);
    });
}

function auditLocalAssetReferences(entry, html) {
    const references = Array.from(html.matchAll(/\b(?:href|src)="([^"]+)"/g)).map((match) => match[1]);
    references.forEach((reference) => {
        const resolved = resolveLocalCrawlPath(entry.relativePath, reference);
        if (!resolved || resolved.endsWith(".html") || !isAuditableLocalAsset(resolved)) {
            return;
        }

        assertLocalFileExists(entry.relativePath, resolved, reference);
    });
}

function auditNoLinksToEnglishOnlyDuplicates(entry, html, isIndexablePage) {
    if (!isIndexablePage) {
        return;
    }

    const links = Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/g)).map((match) => match[1]);
    links.forEach((href) => {
        if (shouldSkipHref(href)) {
            return;
        }

        const resolved = resolveInternalHref(entry.relativePath, href);
        assert(!englishOnlyDuplicatePaths.has(resolved), `${entry.relativePath}: indexable page links to noindex English-only duplicate ${href}`);
    });
}

function shouldSkipHref(href) {
    return !href
        || href.startsWith("#")
        || href.startsWith("mailto:")
        || href.startsWith("tel:")
        || href.startsWith("javascript:")
        || /^https?:\/\//i.test(href);
}

function isNoindexHtmlEntry(entry) {
    const staticPage = staticPageByFile.get(entry.file);

    return entry.file === "Shift2ics.html"
        || entry.relativePath === "ja/index.html"
        || entry.file.startsWith("lb_")
        || Boolean(slugAliases[getBaseSlugFromFile(entry.file)])
        || staticPage?.noindex === true
        || (staticPage?.englishOnly === true && entry.locale !== "ja");
}

function hasHtmlRelToken(tag, token) {
    return extractHtmlAttribute(tag, "rel")
        .split(/\s+/)
        .filter(Boolean)
        .some((value) => value.toLowerCase() === token.toLowerCase());
}

function resolveLocalCrawlPath(from, value) {
    if (!value || value.startsWith("#") || value.startsWith("//")) {
        return null;
    }

    let pathname = value.split("#")[0].split("?")[0];
    if (!pathname) {
        return null;
    }

    if (/^https?:\/\//i.test(pathname)) {
        let parsed;
        try {
            parsed = new URL(pathname);
        } catch {
            return null;
        }

        if (parsed.origin !== SITE_ORIGIN) {
            return null;
        }
        pathname = parsed.pathname;
    } else if (/^[a-z][a-z0-9+.-]*:/i.test(pathname)) {
        return null;
    }

    if (pathname === "/") {
        return "index.html";
    }

    if (pathname.startsWith("/")) {
        return normalizeCrawlPath(pathname.slice(1));
    }

    return resolveInternalHref(from, pathname);
}

function resolveInternalHref(from, href) {
    const withoutHash = href.split("#")[0];
    const baseDir = posix.dirname(from);
    return normalizeCrawlPath(posix.join(baseDir === "." ? "" : baseDir, withoutHash));
}

function normalizeCrawlPath(pathname) {
    const normalized = posix.normalize(pathname);
    if (!normalized || normalized === ".") {
        return "index.html";
    }

    return normalized.endsWith("/") ? `${normalized}index.html` : normalized;
}

function isAuditableLocalAsset(resolved) {
    return /\.(?:css|js|png|jpe?g|webp|svg|ico|json|xml|webmanifest|txt)$/i.test(resolved);
}

function isDimensionAuditableImage(resolved) {
    return /\.(?:png|jpe?g|webp|svg)$/i.test(resolved || "");
}

function readLocalImageDimensions(resolved) {
    if (!imageDimensionsCache.has(resolved)) {
        const filePath = join(ROOT, resolved);
        imageDimensionsCache.set(resolved, existsSync(filePath) ? readImageDimensions(filePath) : null);
    }

    return imageDimensionsCache.get(resolved);
}

function readImageDimensions(filePath) {
    const lowerPath = filePath.toLowerCase();

    if (lowerPath.endsWith(".svg")) return readSvgDimensions(filePath);
    if (lowerPath.endsWith(".png")) return readPngDimensions(filePath);
    if (lowerPath.endsWith(".webp")) return readWebpDimensions(filePath);
    if (lowerPath.endsWith(".jpg") || lowerPath.endsWith(".jpeg")) return readJpegDimensions(filePath);
    return null;
}

function readSvgDimensions(filePath) {
    const svg = readFileSync(filePath, "utf8");
    const rootTag = svg.match(/<svg\b[^>]*>/i)?.[0] || "";
    const width = parseSvgLength(rootTag.match(/\bwidth="([^"]+)"/i)?.[1]);
    const height = parseSvgLength(rootTag.match(/\bheight="([^"]+)"/i)?.[1]);
    if (width && height) {
        return { width, height };
    }

    const viewBox = rootTag.match(/\bviewBox="([^"]+)"/i)?.[1]?.trim().split(/\s+/).map(Number);
    if (viewBox?.length === 4 && Number.isFinite(viewBox[2]) && Number.isFinite(viewBox[3])) {
        return {
            width: Math.round(viewBox[2]),
            height: Math.round(viewBox[3])
        };
    }

    return null;
}

function parseSvgLength(value) {
    const number = Number.parseFloat(value || "");

    return Number.isFinite(number) && number > 0 ? Math.round(number) : 0;
}

function readPngDimensions(filePath) {
    const buffer = readFileSync(filePath);
    if (buffer.length < 24 || buffer.toString("ascii", 1, 4) !== "PNG") {
        return null;
    }

    return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20)
    };
}

function readWebpDimensions(filePath) {
    const buffer = readFileSync(filePath);
    if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
        return null;
    }

    const chunkType = buffer.toString("ascii", 12, 16);
    const payloadOffset = 20;
    if (chunkType === "VP8X" && buffer.length >= payloadOffset + 10) {
        return {
            width: 1 + buffer.readUIntLE(payloadOffset + 4, 3),
            height: 1 + buffer.readUIntLE(payloadOffset + 7, 3)
        };
    }

    if (chunkType === "VP8L" && buffer.length >= payloadOffset + 5 && buffer[payloadOffset] === 0x2f) {
        const b1 = buffer[payloadOffset + 1];
        const b2 = buffer[payloadOffset + 2];
        const b3 = buffer[payloadOffset + 3];
        const b4 = buffer[payloadOffset + 4];
        return {
            width: 1 + (((b2 & 0x3f) << 8) | b1),
            height: 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6))
        };
    }

    if (chunkType === "VP8 " && buffer.length >= payloadOffset + 10 && buffer[payloadOffset + 3] === 0x9d && buffer[payloadOffset + 4] === 0x01 && buffer[payloadOffset + 5] === 0x2a) {
        return {
            width: buffer.readUInt16LE(payloadOffset + 6) & 0x3fff,
            height: buffer.readUInt16LE(payloadOffset + 8) & 0x3fff
        };
    }

    return null;
}

function readJpegDimensions(filePath) {
    const buffer = readFileSync(filePath);
    if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
        return null;
    }

    let offset = 2;
    while (offset + 8 < buffer.length) {
        if (buffer[offset] !== 0xff) {
            offset += 1;
            continue;
        }

        const marker = buffer[offset + 1];
        if (marker === 0xd9 || marker === 0xda) {
            break;
        }

        const length = buffer.readUInt16BE(offset + 2);
        if (isJpegStartOfFrameMarker(marker)) {
            return {
                height: buffer.readUInt16BE(offset + 5),
                width: buffer.readUInt16BE(offset + 7)
            };
        }

        offset += 2 + length;
    }

    return null;
}

function isJpegStartOfFrameMarker(marker) {
    return (marker >= 0xc0 && marker <= 0xc3)
        || (marker >= 0xc5 && marker <= 0xc7)
        || (marker >= 0xc9 && marker <= 0xcb)
        || (marker >= 0xcd && marker <= 0xcf);
}

function assertLocalFileExists(owner, resolved, original) {
    if (!localFileExistsCache.has(resolved)) {
        localFileExistsCache.set(resolved, existsSync(join(ROOT, resolved)));
    }

    assert(localFileExistsCache.get(resolved), `${owner}: local crawl reference is missing ${original}`);
}

function count(text, pattern) {
    return (text.match(pattern) || []).length;
}

function countCharacters(text) {
    return Array.from(text || "").length;
}

function isPositiveIntegerString(value) {
    return /^[1-9]\d*$/.test(value || "");
}

function assert(condition, message) {
    if (!condition) {
        if (errors.length < MAX_REPORTED_ERRORS) {
            errors.push(message);
        } else {
            suppressedErrorCount += 1;
        }
    }
}
