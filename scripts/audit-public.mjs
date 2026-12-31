#!/usr/bin/env node

// Final check on the bytes GitHub Pages actually serves. The normal build
// first audits the unabridged render, before common controls are extracted.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { appBadge, languageTag } from "./i18n.mjs";
import { absoluteUrlForFile, assetHref, buildExerciseSeo, getExerciseName, getGeneratedLocales, getOgLocale, localizeStaticPage } from "./localization.mjs";
import { comparisonTip } from "./standards-examples.mjs";
import { exerciseQuestions } from "./exercise-questions.mjs";
import { renderStaticHeader, escapeHtml, escapeAttribute } from "./site-template.mjs";
import { pageSecurity, adSlotScript } from "./site-security.mjs";
import { loadExercises, loadPages, loadSlugAliases } from "./source-data.mjs";

const exercises = loadExercises();
const pages = loadPages();
const aliases = loadSlugAliases();
const locales = getGeneratedLocales();
const bySlug = new Map(exercises.map(exercise => [exercise.slug, exercise]));
const sitemap = readFileSync("sitemap.xml", "utf8");
const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
const indexed = new Set(urls);
const expectedUrls = new Set();
assert.equal(indexed.size, urls.length, "Duplicate sitemap URL");
assert(urls.length <= 50_000 && Buffer.byteLength(sitemap) <= 50 * 1024 * 1024, "Oversized sitemap");
const read = (file) => readFileSync(file, "utf8");
const digest = (s) => createHash("sha256").update(s).digest("hex");
const checked = new Set();
let exercisePages = 0, numbers = 0, aliasesChecked = 0, maxExerciseSize = 0;
const htmlPaths = new Set(["Shift2ics.html", "ja/index.html"]);

function expect(haystack, needle, file) {
    assert(haystack.includes(needle), file + " missing " + needle.slice(0, 120));
}

function checkAppBadges(html, locale, path, placements) {
    const url = "https://apps.apple.com/" + locale.storefront + "/app/id6785443075";
    const asset = assetHref(appBadge(locale.code), locale.code);
    const links = [...html.matchAll(/<a\b[^>]*href="https:\/\/apps\.apple\.com\/[^"]+"[^>]*>([\s\S]*?)<\/a>/g)];
    assert.equal(links.length, placements.length, path + " App Store link count");
    for (const [i, [link, contents]] of links.entries()) {
        expect(link, 'href="' + url + '"', path);
        expect(link, 'data-analytics-placement="' + placements[i] + '"', path);
        assert.match(contents, /^<img [^>]*alt="[^"]+"[^>]*>$/, path + " expected a standalone App Store badge");
        expect(contents, 'src="' + asset + '"', path);
    }
}
function scriptsMatch(html, file, options) {
    const secure = pageSecurity({ ...options, file });
    expect(html, 'http-equiv="Content-Security-Policy" content="' + secure.policy + '"', file);
    const expected = [secure.redirect || secure.appLoader];
    if (!options.redirectTo || options.redirectTo === "/") expected.push(secure.bootstrap);
    if (options.ads) expected.push(adSlotScript, adSlotScript, adSlotScript);
    const actual = [];
    for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (attrs === ' type="application/ld+json"') continue;
        assert.equal(attrs, "", file + " script attributes");
        actual.push(code);
    }
    assert.deepEqual(actual, expected, file + " trusted loader or ad code");
    assert(!/\son[a-z]+\s*=|(?:href|src)="\s*javascript:/i.test(html), file + " event handler or script URL");
}

function checkHead(html, locale, file, canonical, indexable, path) {
    expect(html, '<html lang="' + languageTag(locale.code) + '" dir="' + locale.dir + '">', path);
    expect(html, '<link rel="canonical" href="' + canonical + '">', path);
    expect(html, '<meta name="robots" content="' + (indexable ? "index," : "noindex,"), path);
    for (const re of [/<title>[^<]+<\/title>/, /<h1[\s>]/, /<meta name="description" content="[^"]+">/]) assert(re.test(html), path + " incomplete metadata");
    if (!indexable) {
        assert(!html.includes('<link rel="alternate"'), path + " unexpected alternates");
        return;
    }
    expectedUrls.add(canonical);
    expect(html, '<meta property="og:locale" content="' + getOgLocale(locale.code) + '">', path);
    expect(html, '<meta property="og:url" content="' + canonical + '">', path);
    expect(html, '<meta property="og:image:alt" content="', path);
    const links = new Set(Array.from(html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g), ([, lang, href]) => lang + " " + href));
    assert.equal(links.size, locales.length + 1, path + " alternate count");
    for (const target of locales) assert(links.has(target.hreflang + " " + absoluteUrlForFile(file, target.code)), path + " alternate " + target.code);
    assert(links.has("x-default " + absoluteUrlForFile(file, "en")), path + " x-default");
}

function tableCells(fragment, includeRowHeading) {
    const body = fragment.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1];
    assert(body, "Missing reference table");
    const cells = includeRowHeading ? /<t[hd](?:\s[^>]*)?>([^<]+)/gi : /<td(?:\s[^>]*)?>([^<]+)/gi;
    return body.split("<tr>").slice(1).map((row) => Array.from(row.matchAll(cells), ([, text]) => text.trim()).join("|")).join("\n");
}
function tables(average, standards) {
    const result = [tableCells(average, false)];
    for (const sex of ["Male", "Female"]) {
        for (const axis of ["bodyweight", "Age"]) {
            const key = 'id="' + sex + '-By ' + axis + '"';
            const start = standards.indexOf(key);
            assert(start >= 0, key);
            result.push(tableCells(standards.slice(start), true));
        }
    }
    return result.join("\n");
}
const sourceTables = new Map();
for (const exercise of exercises) {
    for (const variant of Object.values(exercise.variants)) {
        sourceTables.set(variant.file, tables(variant.averageBlock, variant.standardsBlock));
    }
}

function checkLayout(locale) {
    const file = "assets/layout/" + locale.code + ".js";
    const script = read(file);
    const prefix = "const shibaExerciseLayout=";
    assert(script.startsWith(prefix) && script.endsWith(";\n"), file + " expected a single data assignment");
    const layout = JSON.parse(script.slice(prefix.length, -2));
    assert(!/<script|\son[a-z]+\s*=|javascript:/i.test(script), file + " unexpected active markup");
    for (const key of ["levels", "compare", "bookmark", "motion", "gender", "axis", "calculatorIcon"]) {
        assert(layout[key], file + " missing " + key);
    }
    for (const unit of ["kg", "lb"]) {
        const { header, footer, estimate } = layout[unit];
        const expected = renderStaticHeader({ pageType: "exercise", file: unit + "_@@SLUG@@.html", locale: locale.code });
        const compact = (s) => s.replace(/>\s*\n\s*</g, "><").replace(/\s*\n\s*/g, " ").trim();
        assert.equal(header, compact(expected.slice(expected.indexOf("<header"))), file + " language picker or search controls changed");
        expect(footer, 'href="' + absoluteUrlForFile("contact.html", locale.code) + '"', file);
        expect(estimate, "data-calc-unit>" + unit, file);
        expect(estimate, 'id="estimate-value"', file);
        checkAppBadges(estimate, locale, file, locale.code === "ja" ? ["exercise_result"] : []);
    }
    return { layout, asset: locale.code + ".js?v=" + digest(script).slice(0, 12) };
}

function readPage(locale, file) {
    const path = join(locale.outputDir, file);
    assert(!checked.has(path), "Duplicate page " + path);
    htmlPaths.add(path);
    checked.add(path);
    return { path, html: read(path) };
}

for (const locale of locales) {
    const { code } = locale;
    const nested = Boolean(locale.outputDir);
    const { layout, asset } = checkLayout(locale);
    const expectedStore = "https://apps.apple.com/" + locale.storefront + "/app/id6785443075";
    for (const page of pages) {
        const { html, path } = readPage(locale, page.file);
        const localized = localizeStaticPage(page, code);
        if (page.kind === "home") checkAppBadges(html, locale, path, ["header", "hero", "qr", "final_cta"]);
        if (page.kind === "library") checkAppBadges(html, locale, path, ["library_hero"]);
        if (page.file === "methodology.html" && code === "ja") checkAppBadges(html, locale, path, ["methodology_result"]);
        checkHead(html, locale, page.file, absoluteUrlForFile(page.file, code), !page.noindex, path);
        scriptsMatch(html, page.file, { ads: false, nested });
        expect(html, '<title>' + escapeHtml(localized.title) + '</title>', path);
        expect(html, '<meta name="description" content="' + escapeAttribute(localized.description) + '">', path);
        if (page.kind === "home") {
            expect(html, expectedStore, path);
            const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
            const home = absoluteUrlForFile("index.html", code);
            const main = graph.find(node => node["@id"] === home + "#webpage").mainEntity;
            for (const id of ["application", "exercise-preview-list"]) {
                assert(main.some(item => item["@id"] === home + "#" + id), path + " missing home entity " + id);
            }
            if (code === "ja") {
                const website = graph.find(node => node["@type"] === "WebSite");
                assert(website.alternateName.includes("シバマッスル"), path + " missing Japanese site name");
                expect(html.split("</head>")[1], "シバマッスル", path);
            }
        }
        for (const other of locales) {
            expect(html, 'href="' + absoluteUrlForFile(page.noindex ? "index.html" : page.file, other.code) + '" data-lang="' + other.code + '"', path);
        }
    }
    for (const exercise of exercises) {
        const slug = exercise.slug;
        const name = getExerciseName(exercise, code);
        const canonical = absoluteUrlForFile(exercise.variants.kg.file, code);
        for (const [unit, variant] of Object.entries(exercise.variants)) {
            const { file } = variant;
            const { html, path } = readPage(locale, file);
            const kg = unit === "kg";
            checkAppBadges(html, locale, path, ["exercise_hero", "exercise_mid"]);
            const bytes = Buffer.byteLength(html);
            assert(bytes <= 120_000, path + " over 120 KB");
            maxExerciseSize = Math.max(bytes, maxExerciseSize);
            checkHead(html, locale, file, canonical, kg, path);
            const seo = buildExerciseSeo(exercise, exercise.metadata.measurementKind, unit, code);
            const questions = exerciseQuestions(exercise, unit, code);
            assert.equal(html.includes('id="questions"'), questions.length > 0, path + " unexpected FAQ section");
            if (questions.length) {
                expect(html, 'href="#questions"', path);
                for (const { question, answer } of questions) {
                    expect(html, "<h3>" + escapeHtml(question) + "</h3>", path);
                    expect(html, "<p>" + escapeHtml(answer) + "</p>", path);
                }
            }
            if (code === "ja") {
                const reps = exercise.metadata.measurementKind === "reps";
                expect(html, "<h2>" + escapeHtml(name) + (reps ? "の回数" : "の成長"), path);
                assert.equal(html.includes("assets/app/website/ja/analytics.jpg"), !reps, path + " incorrect analysis preview");
            }
            expect(html, '<title>' + escapeHtml(seo.title) + '</title>', path);
            expect(html, '<meta name="description" content="' + escapeAttribute(seo.description) + '">', path);
            if (kg) {
                expect(html, '<meta property="og:title" content="' + escapeAttribute(seo.title) + '">', path);
                expect(html, '<meta property="og:description" content="' + escapeAttribute(seo.description) + '">', path);
            }
            for (const [, target] of comparisonTip(slug, unit, code).matchAll(/\{([a-z0-9-]+)\}/g)) {
                const linkedName = getExerciseName(bySlug.get(target), code);
                expect(html, '<a href="kg_' + target + '.html" data-google-vignette="false">' + escapeHtml(linkedName) + '</a>', path);
            }
            scriptsMatch(html, file, { nested, ads: kg, layout: asset });
            for (const part of ['<h1>' + escapeHtml(name) + '</h1>', 'data-exercise-slug="' + slug + '"',
                'data-unit="' + unit + '"', 'data-measurement-kind="' + exercise.metadata.measurementKind + '"',
                '<section class="container reference-section" id="reference-standards">', "data-layout-header", "data-layout-footer", "data-layout-levels", expectedStore,
                'href="kg_' + slug + '.html"', 'href="lb_' + slug + '.html"', 'class="workout-main-image"']) expect(html, part, path);
            const actual = tables(html, html);
            assert.equal(actual, sourceTables.get(file), path + " reference values or row order differ from Japanese");
            numbers += actual.split(/[|\n]/).length;
            const links = [...html.matchAll(/<a class="card-link" href="(kg|lb)_([a-z0-9-]+)\.html"[^>]*>([^<]+)<\/a>/g)];
            assert.equal(links.length, 12, path + " related links");
            for (const [, targetUnit, key] of links) {
                assert(targetUnit === unit && bySlug.has(key) && layout.cards[key]?.[2]?.[exercise.categoryId],
                    path + " invalid related exercise " + key);
            }
            const placements = Array.from(html.matchAll(/data-ad-placement-key="([^"]+)"/g), (match) => match[1]);
            assert.deepEqual(placements, kg ? ["after-muscles", "after-details", "before-footer"] : [], path + " ad placements");
            if (kg) {
                const middle = html.indexOf('data-ad-placement-key="after-details"');
                assert(links[5].index < middle && middle < links[6].index, path + " related ad must follow card six");
                const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
                const graph = JSON.parse(json)["@graph"];
                const has = (type) => graph.some(node => [node["@type"]].flat().includes(type));
                for (const type of ["Article", "Dataset", "ItemPage", "BreadcrumbList", "DataCatalog", "DefinedTerm"]) {
                    assert(has(type), path + " missing " + type);
                }
                assert.equal(graph.find(node => node["@type"] === "Dataset").inLanguage, languageTag(code));
            }
            exercisePages++;
        }
    }
    for (const [old, current] of Object.entries(aliases)) {
        for (const unit of ["kg", "lb"]) {
            const file = unit + "_" + old + ".html";
            const { path, html } = readPage(locale, file);
            const target = unit + "_" + current + ".html";
            checkHead(html, locale, file, absoluteUrlForFile("kg_" + current + ".html", code), false, path);
            expect(html, 'content="0; url=' + target + '"', path);
            expect(html, 'href="' + target + '"', path);
            scriptsMatch(html, file, { nested, redirectTo: target, ads: false });
            aliasesChecked++;
        }
    }
}
assert.deepEqual(indexed, expectedUrls, "The sitemap must list exactly the indexable pages");
scriptsMatch(read("ja/index.html"), "index.html", { nested: true, ads: false, redirectTo: "/" });
assert(!/<(?:script|input|form|iframe)\b/i.test(read("Shift2ics.html")), "Inactive converter cannot take input or run scripts");

let bytes = 0, tar = 1024, files = 0;
function measure(folder) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
        const name = join(folder, entry.name);
        if (/^[._]/.test(entry.name) || ["src", "scripts", "AGENTS.md", "assets/index.html.3", "Gemfile", "Gemfile.lock", "node_modules", "vendor"].includes(name)) continue;
        if (entry.isDirectory()) {
            tar += 512;
            measure(name);
            continue;
        }
        if (entry.name.endsWith(".html")) assert(htmlPaths.has(name), "Unexpected public HTML: " + name);
        const { size } = statSync(name);
        bytes += size;
        tar += 512 + Math.ceil(size / 512) * 512;
        files++;
    }
}
measure(".");
assert(tar < 1_000_000_000, "GitHub Pages export exceeds 1 GB: " + tar);
console.log("Public site verified: " + htmlPaths.size + " HTML files, " + indexed.size + " indexable pages, " + exercisePages + " exercise pages (" + numbers + " cells), " + aliasesChecked + " redirects.");
console.log(files + " published files, " + (bytes / 1e6).toFixed(2) + " MB, estimated tar " + (tar / 1e6).toFixed(2) + " MB. Largest exercise page: " + maxExerciseSize + " bytes.");
