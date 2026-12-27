#!/usr/bin/env node

// GitHub Pages has a one-gigabyte published site limit. The exercise data,
// headings, pictures, unit switches and links stay in static HTML. Store
// identical interactive controls only once per language, like the stylesheet.
// Reject any non-identical content instead of silently using the first copy.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readBuildHtml } from "./build-html.mjs";
import { cardImage } from "./card-images.mjs";
import { getGeneratedLocales, getUiText } from "./localization.mjs";
import { interfaceCopy, rowCopy } from "./interface.mjs";
import { pageSecurity } from "./site-security.mjs";
import { escapeHtml } from "./site-template.mjs";
import { loadSlugAliases } from "./source-data.mjs";

const aliases = loadSlugAliases();
const layoutFolder = join("assets", "layout");
mkdirSync(layoutFolder, { recursive: true });

for (const { code, outputDir } of getGeneratedLocales()) {
    const folder = outputDir || ".";
    const copy = interfaceCopy(code);
    const layout = { kg: {}, lb: {}, cards: {}, messages: {
        returnResults: copy.returnResults, returnLibrary: copy.returnLibrary,
        rowCopy: rowCopy(code)
    } };
    const pending = [];
    for (const file of readdirSync(folder).sort()) {
        const match = /^(kg|lb)_([a-z0-9-]+)\.html$/.exec(file);
        if (!match) continue;
        const [, unit, slug] = match;
        const path = join(folder, file);
        const html = readBuildHtml(path);
        if (Object.hasOwn(aliases, slug)) {
            pending.push({ path, html: shortRedirect(html) });
        } else {
            const [head, body] = html.split("</head>");
            if (!body?.includes('class="site-header"')) throw new Error("Run the page generators first: " + path);
            const result = shortHead(head) + "</head>" + shortBody(body, { layout, unit, slug, code, copy });
            pending.push({ path, html: result, unit });
        }
    }
    const script = "const shibaExerciseLayout=" + JSON.stringify(layout) + ";\n";
    const version = createHash("sha256").update(script).digest("hex").slice(0, 12);
    const asset = code + ".js?v=" + version;
    const security = {};
    for (const unit of ["kg", "lb"]) {
        const options = { ads: unit === "kg", nested: Boolean(outputDir), file: unit + "_exercise.html" };
        security[unit] = [pageSecurity(options), pageSecurity({ ...options, layout: asset })];
    }
    let total = Buffer.byteLength(script);
    for (let { path, html, unit } of pending) {
        if (unit) {
            const [original, next] = security[unit];
            for (const key of ["appLoader", "policy"]) {
                if (!html.includes(original[key])) throw new Error(path + ": unexpected " + key);
                html = html.replace(original[key], () => next[key]);
            }
        }
        writeFileSync(path, html);
        total += Buffer.byteLength(html);
    }
    writeFileSync(join(layoutFolder, code + ".js"), script);
    console.log(code + ": " + pending.length + " static exercise pages and redirects, " + (total / 1e6).toFixed(2) + " MB.");
}

function once(object, key, value, source) {
    if (!Object.hasOwn(object, key)) object[key] = value;
    else if (object[key] !== value) {
        const index = [...value].findIndex((char, i) => object[key][i] !== char);
        throw new Error(source + ": inconsistent shared component " + key + " near " + value.slice(Math.max(0, index - 30), index + 80));
    }
    return "";
}

function squeeze(html) {
    // Don't modify executable code: the hashes in our CSP cover exact bytes.
    return html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/g).map((chunk, i) => i % 2 ? chunk : chunk
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/>\s*\n\s*</g, "><")
        .replace(/\s*\n\s*/g, " ")
        .trim()).join("");
}

function shortRedirect(html) {
    const take = (re) => {
        const fragment = html.match(re)?.[0];
        if (!fragment) throw new Error("Missing redirect field: " + re);
        return fragment;
    };
    // No advertising or third-party downloads on a redirect. Preserve the
    // complete query and fragment for old bookmarks and provide an actual
    // link as well as a refresh when JavaScript is off.
    return squeeze(take(/<!DOCTYPE html>[\s\S]*?<\/title>/) +
        take(/<script>window.location.replace[\s\S]*?<\/script>/) +
        take(/<meta http-equiv="refresh"[^>]*>/) + take(/<meta name="description"[^>]*>/) +
        take(/<meta name="robots"[^>]*>/) + take(/<link rel="canonical"[^>]*>/) +
        '</head><body class="legacy-exercise-alias-page"><main id="main">' +
        take(/<h1>[\s\S]*?<\/a><\/p>/) + "</main></body></html>");
}

function shortHead(html) {
    return squeeze(html
        // Preserve the favicon, manifest and full-size iOS touch icon.
        .replace(/<meta name="msapplication-[\s\S]*?(?=<link rel="stylesheet")/, (block) =>
            ["icon", "apple-touch-icon", "manifest"].map((rel) => {
                const attr = rel === "apple-touch-icon" ? ' sizes="180x180"' : "";
                const icon = block.match(new RegExp('<link rel="' + rel + '"' + attr + '[^>]*>'))?.[0];
                if (!icon) throw new Error("Missing " + rel);
                return icon;
            }).join(""))
        // The full reciprocal hreflang list and localized Open Graph card
        // remain in HTML. Twitter/X uses OG fallbacks for these same fields.
        .replace(/<meta property="og:(?:locale:alternate|image:secure_url)"[^>]*>/g, "")
        .replace(/<meta name="twitter:(?:title|description|image|image:alt)"[^>]*>/g, "")
        .replace(/(<script type="application\/ld\+json">)([\s\S]*?)<\/script>/, (_, start, text) =>
            start + graph(JSON.parse(text)) + "</script>"));
}

function graph(data) {
    // Use document-relative JSON-LD references. Keep the local page,
    // accessible dataset and article, without repeating the full homepage's
    // navigation, support and publisher information on every exercise.
    const properties = {
        Organization: ["name", "url", "logo"],
        WebSite: ["name", "url", "publisher"],
        ImageObject: ["url", "width", "height"],
        WebPage: ["url", "name", "inLanguage", "mainEntity", "primaryImageOfPage", "breadcrumb", "isPartOf", "dateModified"],
        BreadcrumbList: ["itemListElement"],
        DefinedTerm: ["name", "termCode", "inDefinedTermSet"],
        Article: ["headline", "datePublished", "dateModified", "author", "publisher", "image", "about", "inLanguage", "articleSection", "mainEntityOfPage"],
        DataCatalog: ["name", "url", "publisher", "dataset"],
        Dataset: ["name", "description", "inLanguage", "variableMeasured", "measurementTechnique", "about", "creator", "license", "includedInDataCatalog", "dateModified"]
    };
    const canonical = data["@graph"].find((node) => node["@type"].includes("WebPage")).url;
    for (const node of data["@graph"]) {
        const type = Array.isArray(node["@type"]) ? node["@type"][0] : node["@type"];
        if (!properties[type]) throw new Error("Unknown schema " + type);
        for (const key of Object.keys(node)) {
            if (!key.startsWith("@") && !properties[type].includes(key)) delete node[key];
        }
        if (type === "Organization" && node.logo?.url) node.logo = node.logo.url;
    }
    return JSON.stringify(data, (key, value) => {
        if (key !== "@id") return value;
        return value.startsWith(canonical + "#") ? value.slice(canonical.length) : value.replace(/^https:\/\/shibamuscle\.com\/#/, "/#");
    }).replace(/</g, "\\u003c");
}

function shortBody(html, { layout, unit, slug, code, copy }) {
    const source = code + "/" + unit + "_" + slug;
    const parts = layout[unit];
    const save = (key) => (fragment) => once(layout, key, fragment.trim(), source);
    const link = (file, label) => '<a href="' + file + '">' + escapeHtml(label) + '</a>';
    const language = link("./#languages", getUiText(code, "language"));
    const library = link("exercises.html", copy.library);
    const group = html.match(/data-category-id="([^"]+)"/)[1];
    let count = 0;
    const compact = squeeze(html)
        .replace(/<header class="site-header"[\s\S]*?(?=<hr class="top-divider")/, (fragment) => {
            const shared = fragment.replaceAll(unit + "_" + slug + ".html", unit + "_@@SLUG@@.html");
            once(parts, "header", shared, source);
            return '<header class="wrapper" data-layout-header><a href="./">Shiba</a>' + library + language + '</header>';
        })
        .replace(/<footer class="site-footer"[\s\S]*?<\/footer>/, (fragment) => {
            once(parts, "footer", fragment, source);
            return '<footer class="wrapper" data-layout-footer>' + link("contact.html", getUiText(code, "contact")) +
                link("privacy-policy.html", getUiText(code, "privacy")) + '</footer>';
        })
        .replace(/ data-(?:row-copy|description|summary|primary-muscles|category-label|related-tags|return-[a-z]+)="[^"]*"/g, "")
        .replace(/<button class="bookmark"[\s\S]*?<\/button>/, save("bookmark"))
        .replace(/<button class="motion-toggle"[\s\S]*?<\/button>/, save("motion"))
        .replace(/<div class="compare-tabs"[\s\S]*?(?=<table class="average-section-table")/, save("compare"))
        .replace(/<dialog class="estimate-dialog"[\s\S]*?<\/dialog>/, (fragment) => once(parts, "estimate", fragment, source))
        .replace(/<svg class="icon icon-calculator"[\s\S]*?<\/svg>/, save("calculatorIcon"))
        .replace(/<svg class="icon icon-arrow"[\s\S]*?<\/svg>/, save("ctaArrow"))
        .replace(/<div class="tabs image-group [\s\S]*?<\/div>/, save("gender"))
        .replace(/<div class="tabs category-group [\s\S]*?<\/div>/, save("axis"))
        .replace(/<div class="container reference-section"><details class="exercise-disclosure" id="reference-about">[\s\S]*?<\/details><\/div>/, (fragment) => {
            once(layout, "levels", fragment, source);
            return '<a class="container" href="methodology.html" data-layout-levels>' + escapeHtml(copy.levels) + '</a>';
        })
        .replace(/<a class="card-link" href="(?:kg|lb)_([a-z0-9-]+)\.html"[^>]*>[\s\S]*?<\/a>/g, (fragment, key) => {
            const image = fragment.match(/<img src="([^"]+)"/)[1];
            const prefix = cardImage(image, 144).replace(/-144\.webp$/, "");
            const category = fragment.match(/<div class="category">[^<]*<\/div>/)[0];
            const name = fragment.match(/<div class="name">([^<]+)<\/div>/)[1];
            const card = layout.cards[key] ||= [image, prefix, {}];
            if (image !== card[0] || prefix !== card[1]) throw new Error(source + ": inconsistent thumbnail " + key);
            once(card[2], group, category, source);
            count++;
            return fragment.slice(0, fragment.indexOf(">") + 1) + name + "</a>";
        })
        // HTML permits implied table cell/row end tags. Keep explicit THs,
        // THEADs and TBODYs. Scope can be inferred in these regular grids.
        .replace(/ scope="(?:row|col)"/g, "")
        .replace(/<\/t[hd]>(?=<t[hd][ >]|<\/tr>)/g, "")
        .replace(/<\/tr>(?=<tr[ >]|<\/t(?:head|body)>)/g, "");
    if (count !== 12 || !compact.includes("data-layout-header") || !compact.includes("data-layout-footer")) {
        throw new Error(source + ": missing required content (" + count + " related exercises)");
    }
    return compact;
}
