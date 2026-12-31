import { appBadge, fontFamily, labels, languageTag } from "./i18n.mjs";
import { createHash } from "node:crypto";
import { icon, interfaceCopy } from "./interface.mjs";
import { cardSources } from "./card-images.mjs";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
    absoluteUrlForFile,
    assetHref,
    buildAlternateUrls,
    buildLocalizedCard,
    cleanSectionLabel,
    getCategoryLabel,
    getCategoryNavItems,
    getGeneratedLocales,
    getLocaleConfig,
    getOgLocale,
    getUiText,
    languageAlternates,
    localizeStaticPage,
    stylesheetHref
} from "./localization.mjs";

import { ADSENSE_CLIENT_ID, adSlotScript, pageSecurity } from "./site-security.mjs";

// Opt specific workout links out of interstitials. Do not force anchor ads
// through data-overlays, which can override a disabled site setting.
const NO_VIGNETTE = ' data-google-vignette="false"';
const SITE_ORIGIN = "https://shibamuscle.com";
const SITE_NAME = "Shiba Muscle";
const aboutSource = JSON.parse(readFileSync(join(process.cwd(), "src/pages/about.json"), "utf8"));
const descriptions = new Map();
function organizationDescription(locale) {
    if (!descriptions.has(locale)) descriptions.set(locale, localizeStaticPage(aboutSource, locale).description);
    return descriptions.get(locale);
}
const SUPPORT_EMAIL = "info@shibamuscle.com";
const THEME_COLOR = "#ffffff";
const APP_STORE_ID = "6785443075";
const APP_STORE_URL = `https://apps.apple.com/us/app/id${APP_STORE_ID}`;
const SITE_STYLESHEET = versionedFile("styles.css");
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/app/shiba-favicon.png`;
const ICON_ASSET_VERSION = "shiba-4892f51d";
const ROOT = process.cwd();
const INDEXABLE_ROBOTS = "index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1";
const imageMetadataCache = new Map();

function versionedFile(file) {
    const hash = createHash("sha256").update(readFileSync(join(process.cwd(), file))).digest("hex").slice(0, 10);
    return `${file}?v=${hash}`;
}

function buildFontBlock(locale = "ja") {
    const family = fontFamily(locale);
    return `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link id="locale-font" href="https://fonts.googleapis.com/css2?family=${family}:wght@100..900&display=swap" rel="stylesheet" media="print">
`;
}

function buildFaviconBlock(locale = "ja") {
    return `
    <!-- Favicon -->
    <meta name="msapplication-square70x70logo" content="${iconAssetHref("site-tile-70x70.png", locale)}">
    <meta name="msapplication-square150x150logo" content="${iconAssetHref("site-tile-150x150.png", locale)}">
    <meta name="msapplication-wide310x150logo" content="${iconAssetHref("site-tile-310x150.png", locale)}">
    <meta name="msapplication-square310x310logo" content="${iconAssetHref("site-tile-310x310.png", locale)}">
    <meta name="msapplication-TileColor" content="#ff6a00">
    <meta name="msapplication-config" content="${iconAssetHref("browserconfig.xml", locale)}">
    <link rel="shortcut icon" type="image/vnd.microsoft.icon" href="${iconAssetHref("favicon.ico", locale)}">
    <link rel="icon" type="image/vnd.microsoft.icon" href="${iconAssetHref("favicon.ico", locale)}">
    <link rel="apple-touch-icon" sizes="57x57" href="${iconAssetHref("apple-touch-icon-57x57.png", locale)}">
    <link rel="apple-touch-icon" sizes="60x60" href="${iconAssetHref("apple-touch-icon-60x60.png", locale)}">
    <link rel="apple-touch-icon" sizes="72x72" href="${iconAssetHref("apple-touch-icon-72x72.png", locale)}">
    <link rel="apple-touch-icon" sizes="76x76" href="${iconAssetHref("apple-touch-icon-76x76.png", locale)}">
    <link rel="apple-touch-icon" sizes="114x114" href="${iconAssetHref("apple-touch-icon-114x114.png", locale)}">
    <link rel="apple-touch-icon" sizes="120x120" href="${iconAssetHref("apple-touch-icon-120x120.png", locale)}">
    <link rel="apple-touch-icon" sizes="144x144" href="${iconAssetHref("apple-touch-icon-144x144.png", locale)}">
    <link rel="apple-touch-icon" sizes="152x152" href="${iconAssetHref("apple-touch-icon-152x152.png", locale)}">
    <link rel="apple-touch-icon" sizes="180x180" href="${iconAssetHref("apple-touch-icon-180x180.png", locale)}">
    <link rel="icon" type="image/png" sizes="36x36" href="${iconAssetHref("android-chrome-36x36.png", locale)}">
    <link rel="icon" type="image/png" sizes="48x48" href="${iconAssetHref("android-chrome-48x48.png", locale)}">
    <link rel="icon" type="image/png" sizes="72x72" href="${iconAssetHref("android-chrome-72x72.png", locale)}">
    <link rel="icon" type="image/png" sizes="96x96" href="${iconAssetHref("android-chrome-96x96.png", locale)}">
    <link rel="icon" type="image/png" sizes="128x128" href="${iconAssetHref("android-chrome-128x128.png", locale)}">
    <link rel="icon" type="image/png" sizes="144x144" href="${iconAssetHref("android-chrome-144x144.png", locale)}">
    <link rel="icon" type="image/png" sizes="152x152" href="${iconAssetHref("android-chrome-152x152.png", locale)}">
    <link rel="icon" type="image/png" sizes="192x192" href="${iconAssetHref("android-chrome-192x192.png", locale)}">
    <link rel="icon" type="image/png" sizes="256x256" href="${iconAssetHref("android-chrome-256x256.png", locale)}">
    <link rel="icon" type="image/png" sizes="384x384" href="${iconAssetHref("android-chrome-384x384.png", locale)}">
    <link rel="icon" type="image/png" sizes="512x512" href="${iconAssetHref("android-chrome-512x512.png", locale)}">
    <link rel="icon" type="image/png" sizes="36x36" href="${iconAssetHref("icon-36x36.png", locale)}">
    <link rel="icon" type="image/png" sizes="48x48" href="${iconAssetHref("icon-48x48.png", locale)}">
    <link rel="icon" type="image/png" sizes="72x72" href="${iconAssetHref("icon-72x72.png", locale)}">
    <link rel="icon" type="image/png" sizes="96x96" href="${iconAssetHref("icon-96x96.png", locale)}">
    <link rel="icon" type="image/png" sizes="128x128" href="${iconAssetHref("icon-128x128.png", locale)}">
    <link rel="icon" type="image/png" sizes="144x144" href="${iconAssetHref("icon-144x144.png", locale)}">
    <link rel="icon" type="image/png" sizes="152x152" href="${iconAssetHref("icon-152x152.png", locale)}">
    <link rel="icon" type="image/png" sizes="160x160" href="${iconAssetHref("icon-160x160.png", locale)}">
    <link rel="icon" type="image/png" sizes="192x192" href="${iconAssetHref("icon-192x192.png", locale)}">
    <link rel="icon" type="image/png" sizes="196x196" href="${iconAssetHref("icon-196x196.png", locale)}">
    <link rel="icon" type="image/png" sizes="256x256" href="${iconAssetHref("icon-256x256.png", locale)}">
    <link rel="icon" type="image/png" sizes="384x384" href="${iconAssetHref("icon-384x384.png", locale)}">
    <link rel="icon" type="image/png" sizes="512x512" href="${iconAssetHref("icon-512x512.png", locale)}">
    <link rel="icon" type="image/png" sizes="16x16" href="${iconAssetHref("icon-16x16.png", locale)}">
    <link rel="icon" type="image/png" sizes="24x24" href="${iconAssetHref("icon-24x24.png", locale)}">
    <link rel="icon" type="image/png" sizes="32x32" href="${iconAssetHref("icon-32x32.png", locale)}">
    <link rel="manifest" href="${iconAssetHref("manifest.json", locale)}">
`;
}

function iconAssetHref(file, locale = "ja") {
    return assetHref(`${file}?v=${ICON_ASSET_VERSION}`, locale);
}

export {
    ADSENSE_CLIENT_ID,
    NO_VIGNETTE,
    APP_STORE_URL,
    cleanSectionLabel,
    escapeAttribute,
    escapeHtml,
    getAppStoreUrl,
    iconAssetHref,
    imageSizeAttributes,
    readImageDimensions,
    normalizeText,
    renderDiscoveryGrid,
    renderAdSlot,
    renderAppStoreBadge,
    renderBreadcrumb,
    renderCard,
    renderCardGrid,
    renderDocument,
    renderExerciseLibrary,
    renderStaticFooter,
    renderStaticHeader,
    versionedFile
};

function renderDocument({ title, stylesheets = ["styles.css"], body, generatedComment, locale = "ja", resourceLocale = locale, seo = null, ads = true, enableAds = ads, bodyClass = "", htmlLang = null, fontLocale = null }) {
    const localeConfig = getLocaleConfig(locale);
    const comment = generatedComment ? `${generatedComment}\n` : "";
    const stylesheetLinks = stylesheets.map((href) => `    <link rel="stylesheet" href="${escapeAttribute(stylesheetHref(resolveStylesheetHref(href), resourceLocale))}">`).join("\n");
    const documentLang = htmlLang || languageTag(locale);
    const seoBlock = seo ? buildSeoBlock({ ...seo, title, locale, documentLang }) : "";
    const { policy, appLoader, bootstrap, redirect } = pageSecurity({
        ads: enableAds, redirectTo: seo?.redirectTo, file: seo?.file, nested: Boolean(getLocaleConfig(resourceLocale).outputDir)
    });
    // Preserve deep links, with a static fallback for crawlers and non-JS clients.
    const navigationScript = redirect ? `
    <script>${redirect}</script>
    <meta http-equiv="refresh" content="0; url=${escapeAttribute(seo.redirectTo)}">` : `
    <script>${appLoader}</script>`;
    const bodyClassAttribute = bodyClass ? ` class="${escapeAttribute(bodyClass)}"` : "";

    return `<!DOCTYPE html>
${comment}<html lang="${escapeAttribute(documentLang)}" dir="${escapeAttribute(localeConfig.dir || "ltr")}">

<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="${policy}">
    <meta name="referrer" content="strict-origin-when-cross-origin">${seo?.file === "404.html" ? `\n    <base href="${localeConfig.routePrefix}">` : ""}
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>${navigationScript}
    <script>${bootstrap}</script>
    <link rel="preload" href="${assetHref("fonts/inter.woff2", resourceLocale)}" as="font" type="font/woff2" crossorigin>
${buildFontBlock(fontLocale || locale)}
${buildFaviconBlock(resourceLocale)}
${stylesheetLinks}
${seoBlock}
</head>
<body${bodyClassAttribute}>
${body.replace(/[ \t]+$/gm, "")}
</body>

</html>
`;
}

function resolveStylesheetHref(href) {
    return href === "styles.css" || href.startsWith("styles.css?")
        ? SITE_STYLESHEET
        : href;
}

function buildSeoBlock({ file, title, description = "", locale = "ja", documentLang = null, ogImage, ogImageAlt, ogLocale, type = "article", twitterCard = "summary", canonicalFile = file, canonicalLocale = locale, includeAlternates = true, robots = INDEXABLE_ROBOTS, themeColor = THEME_COLOR, appleAppId = "", webPageType = "WebPage", preloadImages = [], breadcrumbs = [], structuredData = [], mainEntity = null, datePublished = null, dateModified = null, articlePublishedTime = null, articleModifiedTime = null, articleSection = null, articleTags = [] }) {
    if (!file) {
        return "";
    }

    const alternates = includeAlternates ? buildAlternateUrls(canonicalFile) : null;
    const alternateLinks = includeAlternates ? getGeneratedLocales().map((localeConfig) => {
        return `    <link rel="alternate" hreflang="${escapeAttribute(localeConfig.hreflang)}" href="${escapeAttribute(alternates[localeConfig.code])}">`;
    }).join("\n") : "";
    const xDefaultLink = includeAlternates ? `\n    <link rel="alternate" hreflang="x-default" href="${escapeAttribute(alternates.en)}">` : "";
    const canonicalUrl = absoluteUrlForFile(canonicalFile, canonicalLocale);
    const smartAppBanner = appleAppId ? `\n    <meta name="apple-itunes-app" content="app-id=${escapeAttribute(appleAppId)}">` : "";
    const resolvedOgImage = ogImage || DEFAULT_OG_IMAGE;
    const resolvedOgImageAlt = ogImageAlt || title;
    const resolvedOgImageMetadata = getOpenGraphImageMetadata(resolvedOgImage);
    const ogImageMetadataBlock = renderOpenGraphImageMetadata(resolvedOgImageMetadata);
    const updatedTimeBlock = renderOpenGraphUpdatedTime({ dateModified, robots });
    const imagePreloadBlock = renderImagePreloadLinks(preloadImages, robots);
    const articleMetadataBlock = renderArticleMetadata({
        type,
        robots,
        articlePublishedTime,
        articleModifiedTime,
        articleSection,
        articleTags
    });
    const resolvedOgLocale = ogLocale || getOgLocale(locale);
    const ogLocaleAlternates = includeAlternates ? getGeneratedLocales()
        .filter((localeConfig) => localeConfig.code !== locale)
        .map((localeConfig) => `    <meta property="og:locale:alternate" content="${escapeAttribute(getOgLocale(localeConfig.code))}">`)
        .join("\n") : "";
    const structuredDataBlock = buildStructuredDataBlock({
        canonicalUrl,
        title,
        description,
        locale,
        documentLang,
        imageUrl: resolvedOgImage,
        imageAlt: resolvedOgImageAlt,
        imageMetadata: resolvedOgImageMetadata,
        webPageType,
        breadcrumbs,
        structuredData,
        mainEntity,
        robots,
        datePublished,
        dateModified
    });

    return `
    <meta name="description" content="${escapeAttribute(description)}">
    <meta name="author" content="${SITE_NAME}">
    <meta name="robots" content="${escapeAttribute(robots)}">
    <meta name="theme-color" content="${escapeAttribute(themeColor)}">${smartAppBanner}
    <link rel="canonical" href="${escapeAttribute(canonicalUrl)}">
${imagePreloadBlock}
${alternateLinks}${xDefaultLink}
    <meta property="og:type" content="${escapeAttribute(type)}">
${updatedTimeBlock}
${articleMetadataBlock}
    <meta property="og:site_name" content="${SITE_NAME}">
    <meta property="og:locale" content="${escapeAttribute(resolvedOgLocale)}">
${ogLocaleAlternates}
    <meta property="og:title" content="${escapeAttribute(title)}">
    <meta property="og:description" content="${escapeAttribute(description)}">
    <meta property="og:url" content="${escapeAttribute(canonicalUrl)}">
    <meta property="og:image" content="${escapeAttribute(resolvedOgImage)}">
    <meta property="og:image:secure_url" content="${escapeAttribute(resolvedOgImage)}">
${ogImageMetadataBlock}
    <meta property="og:image:alt" content="${escapeAttribute(resolvedOgImageAlt)}">
    <meta name="twitter:card" content="${escapeAttribute(twitterCard)}">
    <meta name="twitter:title" content="${escapeAttribute(title)}">
    <meta name="twitter:description" content="${escapeAttribute(description)}">
    <meta name="twitter:image" content="${escapeAttribute(resolvedOgImage)}">
    <meta name="twitter:image:alt" content="${escapeAttribute(resolvedOgImageAlt)}">
${structuredDataBlock}
`;
}

function renderImagePreloadLinks(images, robots = "") {
    if (/noindex/i.test(robots)) {
        return "";
    }

    const uniqueImages = normalizeStringList(images).slice(0, 2);
    return uniqueImages.map((href) => {
        const media = href.endsWith("-gif.webp") ? ' media="(prefers-reduced-motion: no-preference)"' : "";
        return `    <link rel="preload" as="image" href="${escapeAttribute(href)}" fetchpriority="high"${media}>`;
    }).join("\n");
}

function buildStructuredDataBlock({ canonicalUrl, title, description, locale, documentLang, imageUrl, imageAlt, imageMetadata = {}, webPageType = "WebPage", breadcrumbs = [], structuredData = [], mainEntity = null, robots = "", datePublished = null, dateModified = null }) {
    if (/noindex/i.test(robots)) {
        return "";
    }

    const language = documentLang || languageTag(locale);
    const organizationId = `${SITE_ORIGIN}/#organization`;
    const websiteId = `${SITE_ORIGIN}/#website`;
    const webpageId = `${canonicalUrl}#webpage`;
    const primaryImageId = `${canonicalUrl}#primaryimage`;
    const navigationLocale = getStructuredDataNavigationLocale(locale, language);
    const graph = [
        {
            "@type": "Organization",
            "@id": organizationId,
            name: SITE_NAME,
            alternateName: "Shiba",
            description: organizationDescription(locale),
            url: SITE_ORIGIN,
            email: SUPPORT_EMAIL,
            publishingPrinciples: `${SITE_ORIGIN}/methodology.html`,
            logo: {
                "@type": "ImageObject",
                url: DEFAULT_OG_IMAGE,
                contentUrl: DEFAULT_OG_IMAGE,
                encodingFormat: "image/png",
                width: 1024,
                height: 1024
            },
            contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                email: SUPPORT_EMAIL,
                url: `${SITE_ORIGIN}/contact.html`,
                availableLanguage: ["ja", "en", "ko", "zh-Hant", "zh-Hans", "es", "fr", "de", "id"]
            }
        },
        {
            "@type": "WebSite",
            "@id": websiteId,
            url: `${SITE_ORIGIN}/`,
            name: SITE_NAME,
            ...(canonicalUrl === `${SITE_ORIGIN}/` ? { alternateName: ["シバマッスル", "Shiba"] } : {}),
            inLanguage: language,
            hasPart: buildSiteNavigationElements(navigationLocale),
            publisher: { "@id": organizationId }
        },
        {
            "@type": "ImageObject",
            "@id": primaryImageId,
            url: imageUrl,
            contentUrl: imageUrl,
            ...(imageMetadata.type ? { encodingFormat: imageMetadata.type } : {}),
            ...(toPositiveInteger(imageMetadata.width) ? { width: toPositiveInteger(imageMetadata.width) } : {}),
            ...(toPositiveInteger(imageMetadata.height) ? { height: toPositiveInteger(imageMetadata.height) } : {}),
            caption: imageAlt,
            representativeOfPage: true
        },
        {
            "@type": normalizeWebPageTypes(webPageType),
            "@id": webpageId,
            url: canonicalUrl,
            name: title,
            description,
            inLanguage: language,
            ...(datePublished ? { datePublished } : {}),
            ...(dateModified ? { dateModified } : {}),
            isPartOf: { "@id": websiteId },
            publisher: { "@id": organizationId },
            primaryImageOfPage: { "@id": primaryImageId },
            image: { "@id": primaryImageId }
        }
    ];

    const breadcrumbSchema = buildBreadcrumbStructuredData(breadcrumbs, canonicalUrl, locale);
    if (breadcrumbSchema) {
        graph.push(breadcrumbSchema);
        graph.find((item) => item["@id"] === webpageId).breadcrumb = { "@id": breadcrumbSchema["@id"] };
    }

    graph.push(...normalizeStructuredData(structuredData));

    const mainEntityReferences = normalizeStructuredDataReferences(mainEntity);
    if (mainEntityReferences.length) {
        graph.find((item) => item["@id"] === webpageId).mainEntity = mainEntityReferences.length === 1 ? mainEntityReferences[0] : mainEntityReferences;
    }

    return `    <script type="application/ld+json">${serializeJsonLd({
        "@context": "https://schema.org",
        "@graph": graph
    })}</script>`;
}

function buildSiteNavigationElements(locale = "ja") {
    return [
        ["index.html", getUiText(locale, "home")],
        ["exercises.html", getUiText(locale, "exerciseLibrary")],
        ["about.html", getUiText(locale, "about")],
        ["methodology.html", getUiText(locale, "methodology")],
        ["data-terms.html", getUiText(locale, "dataTerms")],
        ["contact.html", getUiText(locale, "contact")],
        ["privacy-policy.html", getUiText(locale, "privacy")]
    ].map(([file, name]) => ({
        "@type": "SiteNavigationElement",
        name,
        url: absoluteUrlForFile(file, locale)
    }));
}

function getStructuredDataNavigationLocale(locale = "ja", language = "") {
    return locale;
}

function buildBreadcrumbStructuredData(items, canonicalUrl, locale) {
    const cleanItems = (items || []).filter((item) => item?.label);
    if (cleanItems.length < 2) {
        return null;
    }

    return {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: cleanItems.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
            item: item.href ? resolveStructuredDataHref(item.href, canonicalUrl, locale) : canonicalUrl
        }))
    };
}

function resolveStructuredDataHref(href, canonicalUrl, locale) {
    if (/^https?:\/\//i.test(href)) {
        return href;
    }

    if (href.startsWith("#")) {
        return `${canonicalUrl}${href}`;
    }

    const [file, hash = ""] = href.split("#");
    const resolved = absoluteUrlForFile(file || "index.html", locale);
    return hash ? `${resolved}#${hash}` : resolved;
}

function normalizeStructuredData(value) {
    if (!value) {
        return [];
    }

    return Array.isArray(value) ? value.filter(Boolean) : [value];
}

function normalizeWebPageTypes(value) {
    const types = Array.isArray(value) ? value : [value];
    const seen = new Set(["WebPage"]);

    types.map((type) => String(type || "").trim())
        .filter(Boolean)
        .forEach((type) => seen.add(type));

    return Array.from(seen);
}

function normalizeStructuredDataReferences(value) {
    return normalizeStructuredData(value).map((item) => typeof item === "string" ? { "@id": item } : item);
}

function toPositiveInteger(value) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : 0;
}

function renderOpenGraphUpdatedTime({ dateModified, robots = "" }) {
    if (!dateModified || /noindex/i.test(robots)) {
        return "";
    }

    return `    <meta property="og:updated_time" content="${escapeAttribute(dateModified)}">`;
}

function renderArticleMetadata({ type, robots = "", articlePublishedTime, articleModifiedTime, articleSection, articleTags = [] }) {
    if (type !== "article" || /noindex/i.test(robots)) {
        return "";
    }

    const tags = [];
    if (articlePublishedTime) {
        tags.push(["article:published_time", articlePublishedTime]);
    }
    if (articleModifiedTime) {
        tags.push(["article:modified_time", articleModifiedTime]);
    }
    if (articleSection) {
        tags.push(["article:section", articleSection]);
    }

    normalizeStringList(articleTags).slice(0, 12).forEach((tag) => {
        tags.push(["article:tag", tag]);
    });

    return tags.map(([property, content]) => {
        return `    <meta property="${property}" content="${escapeAttribute(content)}">`;
    }).join("\n");
}

function normalizeStringList(value) {
    const values = Array.isArray(value) ? value : [value];
    const seen = new Set();

    return values.map((item) => String(item || "").trim())
        .filter(Boolean)
        .filter((item) => {
            if (seen.has(item)) {
                return false;
            }
            seen.add(item);
            return true;
        });
}

function renderOpenGraphImageMetadata(metadata) {
    if (!metadata?.width || !metadata?.height || !metadata?.type) {
        return "";
    }

    return `    <meta property="og:image:type" content="${escapeAttribute(metadata.type)}">
    <meta property="og:image:width" content="${escapeAttribute(metadata.width)}">
    <meta property="og:image:height" content="${escapeAttribute(metadata.height)}">`;
}

function getOpenGraphImageMetadata(url) {
    return getImageMetadata(url);
}

function imageSizeAttributes(src, { fallbackWidth = "", fallbackHeight = "" } = {}) {
    const metadata = getImageMetadata(src);
    const width = metadata.width || fallbackWidth;
    const height = metadata.height || fallbackHeight;

    return width && height ? ` width="${escapeAttribute(width)}" height="${escapeAttribute(height)}"` : "";
}

function getImageMetadata(url) {
    const cacheKey = String(url || "");
    if (imageMetadataCache.has(cacheKey)) {
        return imageMetadataCache.get(cacheKey);
    }

    const pathname = getLocalAssetPathname(url);
    const type = getImageMimeType(pathname || url);
    const filePath = pathname ? join(ROOT, pathname.replace(/^\//, "")) : null;
    const dimensions = filePath && existsSync(filePath) ? readImageDimensions(filePath) : {};

    const metadata = {
        ...(type ? { type } : {}),
        ...dimensions
    };
    imageMetadataCache.set(cacheKey, metadata);

    return metadata;
}

function getLocalAssetPathname(url) {
    if (!url) {
        return null;
    }

    try {
        const parsed = new URL(url);
        return parsed.origin === SITE_ORIGIN ? parsed.pathname : null;
    } catch {
        const pathname = String(url).split("?")[0].replace(/^(\.\.\/|\.\/)+/, "");
        return pathname.startsWith("assets/") ? `/${pathname}` : null;
    }
}

function getImageMimeType(value) {
    const pathname = String(value || "").split("?")[0].toLowerCase();
    if (pathname.endsWith(".svg")) return "image/svg+xml";
    if (pathname.endsWith(".png")) return "image/png";
    if (pathname.endsWith(".jpg") || pathname.endsWith(".jpeg")) return "image/jpeg";
    if (pathname.endsWith(".webp")) return "image/webp";
    return "";
}

function readImageDimensions(filePath) {
    if (filePath.endsWith(".svg")) {
        return readSvgDimensions(filePath);
    }

    if (filePath.endsWith(".png")) {
        return readPngDimensions(filePath);
    }

    if (filePath.endsWith(".webp")) {
        return readWebpDimensions(filePath);
    }

    if (filePath.endsWith(".jpg") || filePath.endsWith(".jpeg")) {
        return readJpegDimensions(filePath);
    }

    return {};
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
            width: String(Math.round(viewBox[2])),
            height: String(Math.round(viewBox[3]))
        };
    }

    return {};
}

function parseSvgLength(value) {
    const number = Number.parseFloat(value || "");
    return Number.isFinite(number) && number > 0 ? String(Math.round(number)) : "";
}

function readPngDimensions(filePath) {
    const buffer = readFileSync(filePath);
    if (buffer.length < 24 || buffer.toString("ascii", 1, 4) !== "PNG") {
        return {};
    }

    return {
        width: String(buffer.readUInt32BE(16)),
        height: String(buffer.readUInt32BE(20))
    };
}

function readWebpDimensions(filePath) {
    const buffer = readFileSync(filePath);
    if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
        return {};
    }

    const chunkType = buffer.toString("ascii", 12, 16);
    const payloadOffset = 20;
    if (chunkType === "VP8X" && buffer.length >= payloadOffset + 10) {
        return {
            width: String(1 + buffer.readUIntLE(payloadOffset + 4, 3)),
            height: String(1 + buffer.readUIntLE(payloadOffset + 7, 3))
        };
    }

    if (chunkType === "VP8L" && buffer.length >= payloadOffset + 5 && buffer[payloadOffset] === 0x2f) {
        const b1 = buffer[payloadOffset + 1];
        const b2 = buffer[payloadOffset + 2];
        const b3 = buffer[payloadOffset + 3];
        const b4 = buffer[payloadOffset + 4];
        return {
            width: String(1 + (((b2 & 0x3f) << 8) | b1)),
            height: String(1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6)))
        };
    }

    if (chunkType === "VP8 " && buffer.length >= payloadOffset + 10 && buffer[payloadOffset + 3] === 0x9d && buffer[payloadOffset + 4] === 0x01 && buffer[payloadOffset + 5] === 0x2a) {
        return {
            width: String(buffer.readUInt16LE(payloadOffset + 6) & 0x3fff),
            height: String(buffer.readUInt16LE(payloadOffset + 8) & 0x3fff)
        };
    }

    return {};
}

function readJpegDimensions(filePath) {
    const buffer = readFileSync(filePath);
    if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) {
        return {};
    }

    let offset = 2;
    while (offset + 3 < buffer.length) {
        if (buffer[offset] !== 0xff) {
            offset += 1;
            continue;
        }

        const marker = buffer[offset + 1];
        if (marker === 0xd9 || marker === 0xda) {
            break;
        }

        const length = buffer.readUInt16BE(offset + 2);
        if (isJpegStartOfFrameMarker(marker) && offset + 8 < buffer.length) {
            return {
                height: String(buffer.readUInt16BE(offset + 5)),
                width: String(buffer.readUInt16BE(offset + 7))
            };
        }

        offset += 2 + length;
    }

    return {};
}

function isJpegStartOfFrameMarker(marker) {
    return (marker >= 0xc0 && marker <= 0xc3)
        || (marker >= 0xc5 && marker <= 0xc7)
        || (marker >= 0xc9 && marker <= 0xcb)
        || (marker >= 0xcd && marker <= 0xcf);
}

function serializeJsonLd(value) {
    return JSON.stringify(value)
        .replace(/</g, "\\u003c")
        .replace(/>/g, "\\u003e")
        .replace(/&/g, "\\u0026")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

function renderBrand(locale, resourceLocale) {
    const img = iconAssetHref("icon-192x192.png", resourceLocale);
    return `<a href="${absoluteUrlForFile("index.html", locale)}" class="brand"><img src="${img}" width="192" height="192" alt="" aria-hidden="true"><span>Shiba</span></a>`;
}

const librarySource = JSON.parse(readFileSync(join(ROOT, "src/pages/exercises.json"), "utf8"));
const searchVersions = new Map();

function renderQuickSearch(locale, resourceLocale, extra) {
    const copy = interfaceCopy(locale);
    const page = localizeStaticPage(librarySource, locale);
    if (!searchVersions.has(locale)) {
        searchVersions.set(locale, versionedFile(`assets/search/${locale}.json`));
    }
    const source = assetHref(searchVersions.get(locale), resourceLocale);
    return `
    <dialog class="quick-search" id="quick-search" aria-labelledby="find-title" data-source="${source}"
        data-picks="${escapeAttribute(copy.picks)}" data-count="${escapeAttribute(page.resultTemplate)}"
        data-loading="${escapeAttribute(copy.loading)}" data-error="${escapeAttribute(copy.searchError)}"
        data-results="${escapeAttribute(copy.seeResults)}">
        <div class="quick-head">
            <h2 id="find-title">${escapeHtml(copy.find)}</h2>
            <form method="dialog"><button class="close-dialog" aria-label="${escapeAttribute(copy.close)}">${icon("close")}</button></form>
        </div>
        <label class="exercise-library-search">
            ${icon("search")}<span class="sr-only">${escapeHtml(page.searchLabel)}</span>
            <input type="search" enterkeyhint="search" autocomplete="off" maxlength="150" aria-controls="quick-results" placeholder="${escapeAttribute(page.searchPlaceholder)}" autofocus>
        </label>
        <p class="quick-status" role="status" aria-atomic="true"></p>
        <ul id="quick-results"></ul>
        <p class="quick-empty" hidden>${escapeHtml(page.emptyText)}</p>
        <a class="quick-library" href="${absoluteUrlForFile("exercises.html", locale)}"${extra}>${escapeHtml(copy.openLibrary)}${icon("arrow")}</a>
    </dialog>`;
}

function renderStaticHeader({ pageType = "content", file = "index.html", locale = "ja", textLocale = locale, resourceLocale = locale } = {}) {
    const copy = interfaceCopy(textLocale);
    const workoutLink = pageType === "exercise" && file.startsWith("kg_") ? NO_VIGNETTE : "";
    const links = [
        ["index.html", copy.app, pageType === "home"],
        ["exercises.html", copy.library, pageType === "library" || pageType === "exercise"],
        ["methodology.html", copy.calc, file === "methodology.html"],
        ["about.html", copy.about, file === "about.html"]
    ].map(([url, label, active]) =>
        `<a href="${absoluteUrlForFile(url, textLocale)}${url === "methodology.html" ? "#estimate" : ""}"${active ? ' aria-current="page"' : ""}${url !== "index.html" ? workoutLink : ""}>${escapeHtml(label)}</a>`
    ).join("\n                ");
    const languageLinks = languageAlternates(file).map((item) =>
        `<a href="${escapeAttribute(item.href)}" data-lang="${item.code}" lang="${languageTag(item.code)}" dir="${item.dir}"${item.appStoreLocale ? ` data-store-locale="${item.appStoreLocale}"` : ""}${item.code === textLocale ? ' aria-current="true"' : ""}${workoutLink}>${escapeHtml(item.displayName)}</a>`
    ).join("\n                    ");
    const localeLabel = { ja: "日本語", ko: "한국어", "zh-hans": "简体中文", "zh-hant": "繁體中文", "zh-hk": "香港", "es-419": "ES LAT" }[textLocale] || textLocale.toUpperCase();
    const pickerLabel = escapeAttribute(labels(textLocale).searchLanguage);
    const searchButton = pageType === "library"
        ? `<button class="find-more" type="button" hidden aria-label="${escapeAttribute(copy.returnSearch)}" aria-controls="exercise-library-search">${icon("search")}</button>`
        : `<a class="search-trigger" data-open-search href="${absoluteUrlForFile("exercises.html", textLocale)}" title="${escapeAttribute(copy.find)}"${workoutLink}>${icon("search")}<span>${escapeHtml(copy.search)}</span></a>`;
    const action = pageType === "home"
        ? renderAppStoreBadge(textLocale, "header", resourceLocale)
        : "";

    return `    <a class="skip-link" href="#main">${escapeHtml(copy.skip)}</a>
    <header class="site-header">
        <div class="wrapper topbar">
            ${renderBrand(textLocale, resourceLocale)}
            <nav class="desktop-links" aria-label="Shiba">
                ${links}
            </nav>
            <div class="header-actions">
                ${searchButton}
                <details class="language-picker" id="languages" name="header" data-dropdown>
                    <summary aria-label="${escapeAttribute(getUiText(textLocale, "language"))} · ${escapeAttribute(localeLabel)}">${icon("globe")}<span>${escapeHtml(localeLabel)}</span>${icon("down")}</summary>
                    <div class="dropdown">
                        <label class="language-search" hidden>${icon("search")}<input type="search" dir="auto" autocomplete="off" autocapitalize="none" maxlength="70" placeholder="${pickerLabel}" aria-label="${pickerLabel}"></label>
                        <div class="language-options">
                    ${languageLinks}
                        </div>
                        <button type="button" class="language-reset" hidden>${escapeHtml(copy.clearText)}</button>
                    </div>
                </details>
                ${action}
                <details class="mobile-menu" name="header" data-dropdown>
                    <summary aria-label="${escapeAttribute(copy.menu)}">${icon("menu")}${icon("close")}</summary>
                    <nav class="dropdown" aria-label="Shiba">
                        ${links}
                    </nav>
                </details>
            </div>
        </div>
    </header>${pageType === "library" ? "" : renderQuickSearch(textLocale, resourceLocale, workoutLink)}`;
}

function renderAppStoreBadge(locale, placement, assetLocale = locale) {
    const badge = assetHref(appBadge(locale), assetLocale);
    const classes = placement === "header" ? "store-badge header-download" : "store-badge";
    return `<a href="${getAppStoreUrl(locale)}" class="${classes}" target="_blank" rel="noopener noreferrer external" data-analytics-link="app-store" data-analytics-placement="${placement}"><img src="${badge}" alt="${escapeAttribute(interfaceCopy(locale).store)}" decoding="async"${imageSizeAttributes(badge)}></a>`;
}

function getAppStoreUrl(locale = "en") {
    const { storefront } = getLocaleConfig(locale);
    return `https://apps.apple.com/${storefront}/app/id${APP_STORE_ID}`;
}

function renderStaticFooter(file, locale = "ja", resourceLocale = locale) {
    const copy = interfaceCopy(locale);
    const home = absoluteUrlForFile("index.html", locale);
    const workoutLink = file.startsWith("kg_") ? NO_VIGNETTE : "";
    const link = (target, key) => `<a href="${absoluteUrlForFile(target, locale)}"${target === "exercises.html" ? workoutLink : ""}>${escapeHtml(getUiText(locale, key))}</a>`;
    const isExercise = /^(kg|lb)_/.test(file);
    const categoryLinks = isExercise ? `
            <nav class="footer-categories" id="global-category-nav" aria-label="${escapeAttribute(getUiText(locale, "categories"))}">
                ${getCategoryNavItems(locale).map(({ id, label }) => `<a href="exercises.html#${id}"${workoutLink}>${escapeHtml(label)}</a>`).join("\n                ")}
            </nav>` : "";
    const appleCredit = file === "index.html"
        ? '<small lang="en">Apple and the Apple logo are trademarks of Apple Inc., registered in the U.S. and other countries and regions. App Store is a service mark of Apple Inc.</small>'
        : "";
    return `    <footer class="site-footer">
        <div class="wrapper">${categoryLinks}
            <div class="footer-main">
                ${renderBrand(locale, resourceLocale)}
                <nav aria-label="${escapeAttribute(getUiText(locale, "links"))}">
                    <a href="${home}#analytics">${escapeHtml(copy.features)}</a>
                    ${link("exercises.html", "exerciseLibrary")}
                    ${link("about.html", "about")}
                    ${link("methodology.html", "methodology")}
                    ${link("contact.html", "contact")}
                </nav>
            </div>
            <div class="footer-bottom">
                <span>© Shiba Muscle${locale === "ja" && file === "index.html" ? "（シバマッスル）" : ""}</span>
                <nav aria-label="${escapeAttribute(getUiText(locale, "support"))}">
                    ${link("data-terms.html", "dataTerms")}
                    ${link("privacy-policy.html", "privacy")}
                    <a href="${absoluteUrlForFile("shiba-privacy-policy.html", locale)}">${escapeHtml(copy.privacy)}</a>
                </nav>
            </div>
            ${appleCredit}
        </div>
    </footer>`;
}

function renderBreadcrumb(items, locale = "ja") {
    const renderedItems = items.map((item) => {
        if (item.href) {
            return `<a href="${escapeAttribute(item.href)}"${item.skipVignette ? NO_VIGNETTE : ""}>${escapeHtml(item.label)}</a>`;
        }

        return `<span>${escapeHtml(item.label)}</span>`;
    }).join('<span class="breadcrumb-separator">/</span>\n            ');

    return `
    <div class="container breadcrumb-container">
        <nav class="breadcrumb" aria-label="${escapeAttribute(getUiText(locale, "breadcrumb"))}">
            ${renderedItems}
        </nav>
    </div>`;
}

function renderExerciseLibrary(catalogData, {
    unit = "kg",
    titleTag = "h2",
    titleText = "",
    titleId = "other-workouts",
    locale = "ja",
    containerClass = "container",
    introText = "",
    sectionIds = [],
    excludeSlugs = [],
    cardLimit = 0,
    currentSlug = "",
    middleAd = "",
    skipVignette = false,
    viewAllHref = "",
    viewAllText = ""
} = {}) {
    const heading = titleText || getUiText(locale, "moreWorkouts");
    const introBlock = introText ? `        <p class="section-intro">${escapeHtml(introText)}</p>\n\n` : "";
    const includedSectionIds = new Set(sectionIds);
    const excludedSlugs = new Set(excludeSlugs);
    const sections = catalogData.sections
        .filter((section) => !includedSectionIds.size || includedSectionIds.has(section.id))
        .map((section) => {
            const currentIndex = currentSlug
                ? section.cards.findIndex((card) => card.slug === currentSlug)
                : -1;
            const orderedCards = currentIndex >= 0
                ? [...section.cards.slice(currentIndex + 1), ...section.cards.slice(0, currentIndex)]
                : section.cards;

            return {
                ...section,
                cards: orderedCards
                    .filter((card) => !excludedSlugs.has(card.slug))
                    .slice(0, cardLimit > 0 ? cardLimit : undefined)
            };
        })
        .filter((section) => section.cards.length);
    const viewAllLink = viewAllHref
        ? `\n        <div class="exercise-library-all"><a href="${escapeAttribute(viewAllHref)}"${skipVignette ? NO_VIGNETTE : ""}>${escapeHtml(viewAllText || getUiText(locale, "exerciseLibrary"))}</a></div>`
        : "";
    return `
    <div class="${escapeAttribute(containerClass)}">
        <${titleTag} class="section-title" id="${escapeAttribute(titleId)}">${escapeHtml(heading)}</${titleTag}>
${introBlock}
${sections.map((section) => {
        const localizedTitle = locale === "ja" ? section.titles.ja : getCategoryLabel(section, locale);
        // Place the unit in the initial HTML. Moving a loaded AdSense node can
        // reset its iframe or cause a second request on orientation changes.
        const cards = section.cards.map((card) => renderCard(card, unit, locale, section, { skipVignette }));
        if (middleAd) {
            if (cards.length !== 12 || sections.length !== 1) throw new Error(`${currentSlug}: expected 12 related exercises`);
            cards.splice(6, 0, middleAd);
        }
        return `        <h2 id="${escapeAttribute(section.id)}" class="section-title" hidden>${escapeHtml(localizedTitle)}</h2>
        <div class="exercise-cards-container" role="group" aria-labelledby="${escapeAttribute(titleId)}">
${cards.join("\n")}
        </div>`;
    }).join("\n")}${viewAllLink}
    </div>`;
}

function renderCardGrid(cards, { unit = "kg", className = "exercise-cards-container exercise-cards-container--feature", locale = "ja" } = {}) {
    return `
        <div class="${escapeAttribute(className)}">
${cards.map((card) => renderCard(card, unit, locale)).join("\n")}
        </div>`;
}

function renderCard(card, unit, locale = "ja", section = {}, { skipVignette = false } = {}) {
    const localizedCard = buildLocalizedCard(card, section, locale);
    const tags = (localizedCard.tags?.[locale] || localizedCard.tags?.ja || []).join(" | ");
    const aliases = (localizedCard.aliases?.[locale] || localizedCard.aliases?.ja || []).join(" | ");
    const primaryMuscles = (localizedCard.primaryMuscles?.[locale] || localizedCard.primaryMuscles?.ja || []).join(" | ");
    const description = localizedCard.description?.[locale] || localizedCard.description?.ja || "";
    const measurementKind = card.measurementKind || "";
    const name = localizedCard.names?.[locale] || localizedCard.names?.ja || "";
    const category = localizedCard.categories?.[locale] || localizedCard.categories?.ja || "";
    const image = localizeImageHref(card.image, locale);
    const imageAttribute = `data-image="${escapeAttribute(image)}"`;
    const categoryIds = Array.isArray(card.sectionIds) && card.sectionIds.length
        ? card.sectionIds
        : [section.id].filter(Boolean);

    return `            <a class="card-link" href="${escapeAttribute(`${unit}_${card.slug}.html`)}"${skipVignette ? NO_VIGNETTE : ""}>
                <div class="exercise-card"
                    data-card-slug="${escapeAttribute(card.slug)}"
                    data-category-ids="${escapeAttribute(categoryIds.join(" "))}"
                    ${imageAttribute}
                    data-measurement-kind="${escapeAttribute(measurementKind)}"
                    data-description="${escapeAttribute(description)}"
                    data-primary-muscles="${escapeAttribute(primaryMuscles)}"
                    data-tags="${escapeAttribute(tags)}"
                    data-aliases="${escapeAttribute(aliases)}">
                    <img src="${escapeAttribute(image)}" ${cardSources(image)} alt="" aria-hidden="true" loading="lazy" decoding="async" fetchpriority="low"${imageSizeAttributes(image)}>
                    <div class="exercise-details">
                        <div class="name">${escapeHtml(name)}</div>
                        <div class="category">${escapeHtml(category)}</div>
                    </div>
                </div>
            </a>`;
}

function renderDiscoveryGrid(section, pages, locale = "ja") {
    return `
    <section class="container section-band discovery-band" id="${escapeAttribute(section.id)}">
        <div class="section-heading">
            <p class="eyebrow">${escapeHtml(section.eyebrow || "Guide")}</p>
            <h2>${escapeHtml(section.title)}</h2>
            <p>${escapeHtml(section.copy || "")}</p>
        </div>
        <div class="discovery-grid">
${pages.map((page) => {
        return `            <a class="discovery-card" href="${escapeAttribute(page.file)}">
                <span class="discovery-type">${escapeHtml(locale === "zh-hant" ? (page.type === "comparison" ? "比較" : "目標") : locale === "zh-hans" ? (page.type === "comparison" ? "比较" : "目标") : locale === "de" ? (page.type === "comparison" ? "Vergleich" : "Ziel") : locale === "fr" ? (page.type === "comparison" ? "Comparatif" : "Objectif") : locale === "id" ? (page.type === "comparison" ? "Perbandingan" : "Tujuan") : locale === "es" ? (page.type === "comparison" ? "Comparativa" : "Objetivo") : page.type === "comparison" ? "Comparison" : "Intent")}</span>
                <h3>${escapeHtml(page.heading)}</h3>
                <p>${escapeHtml((page.intro || [])[0] || page.description || "")}</p>
                <span class="discovery-link">${locale === "ko" ? "페이지 보기" : locale === "zh-hant" ? "查看頁面" : locale === "zh-hans" ? "查看页面" : locale === "es" ? "Ver página" : locale === "fr" ? "Voir la page" : locale === "de" ? "Seite ansehen" : locale === "id" ? "Lihat halaman" : locale === "en" ? "View page" : "ページを見る"}</span>
            </a>`;
    }).join("\n")}
        </div>
    </section>`;
}

function renderAdSlot(placement = "", locale = "ja") {
    const placementAttribute = placement ? ` data-ad-placement-key="${escapeAttribute(placement)}"` : "";

    const index = ["after-muscles", "after-details", "before-footer"].indexOf(placement);
    const label = escapeAttribute(getUiText(locale, "ad"));
    const position = index < 0 ? "" : ` ${index + 1} / 3`;
    // Keep a responsive banner while reading and browsing. The unit after
    // all twelve cards can still use the full selection of responsive sizes.
    const format = placement === "after-muscles" || placement === "after-details" ? "horizontal" : "auto";
    return `
    <div class="container ad-slot-container"${placementAttribute} role="complementary" data-ad-label="${label}" aria-label="${label}${position}">
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="${ADSENSE_CLIENT_ID}"
             data-ad-slot="3763544828"
             data-ad-format="${format}"
             data-full-width-responsive="true"></ins>
        <script>${adSlotScript}</script>
    </div>`;
}

function normalizeText(text) {
    return (text || "").replace(/\s+/g, " ").trim();
}

function localizeImageHref(href, locale = "ja") {
    if (!href || /^https?:\/\//i.test(href)) {
        return href || "";
    }

    if (href.startsWith("./assets/")) {
        return assetHref(href, locale);
    }

    return href;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function escapeAttribute(value) {
    return escapeHtml(value || "");
}
