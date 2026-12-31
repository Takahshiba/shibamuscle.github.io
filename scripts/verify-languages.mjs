#!/usr/bin/env node

// Optional end-to-end test of the generated files, with no Internet traffic.
// Usage: node scripts/verify-languages.mjs [ja ar ur ...]
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import { languageTag } from "./i18n.mjs";
import { getGeneratedLocales } from "./localization.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const root = process.cwd();
const locales = getGeneratedLocales();
const selected = process.argv.slice(2);
const checks = locales.filter(({ code }) => !selected.length || selected.includes(code));
assert.ok(checks.length && (!selected.length || checks.length === new Set(selected).size), "Unknown language");
const executablePath = process.env.CHROME_PATH || [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"
].find(existsSync);
const browser = await chromium.launch({ executablePath });
const failures = [];
const staticOnly = process.env.SHIBA_STATIC_ONLY === "1";
const timeoutMs = Number(process.env.SHIBA_BROWSER_TIMEOUT_MS || 4500);
assert(Number.isFinite(timeoutMs) && timeoutMs > 0, "Invalid browser timeout");
const widths = [320, 361, 390, 721, 1024, 1081, 1251, 1440];
const size = width => ({ width, height: width < 390 ? 660 : 844 });

async function newPage(js = true) {
    const page = await browser.newPage({ javaScriptEnabled: js, reducedMotion: "reduce", viewport: size(390) });
    page.setDefaultTimeout(timeoutMs);
    page.on("pageerror", error => failures.push([page.url(), error.message]));
    page.on("console", message => {
        if (message.type() === "error" && /content security policy/i.test(message.text())) {
            failures.push([page.url(), message.text().slice(0, 250)]);
        }
    });
    await page.route("**/*", async route => {
        const { origin, pathname } = new URL(route.request().url());
        if (origin !== locales[0].origin) return route.abort();
        const file = resolve(root, "." + decodeURIComponent(pathname) + (pathname.endsWith("/") ? "index.html" : ""));
        if (!file.startsWith(root + sep) || !existsSync(file)) {
            failures.push([page.url(), "Missing asset " + pathname]);
            return route.fulfill({ status: 404, body: "Not found" });
        }
        await route.fulfill({ path: file });
    });
    return page;
}

async function checkLayout(page, sizes) {
    for (const width of sizes) {
        await page.setViewportSize(size(width));
        const issues = await page.evaluate(async () => {
            await document.fonts.ready;
            await new Promise(resolve => requestAnimationFrame(resolve));
            const issues = [];
            for (const el of document.querySelectorAll("html, .topbar, h1, .header-download, .showcase h2, #library-title, #compare-title, .data-source-note, .app-benefit, .screen-options button, .language-picker summary")) {
                // The compact header deliberately hangs its last button into the gutter.
                const gutter = el.matches(".topbar") && innerWidth <= 1080 ? 8 : 0;
                if (el.clientWidth && el.scrollWidth > el.clientWidth + gutter + 2) {
                    issues.push([el.className || el.tagName, el.scrollWidth - el.clientWidth]);
                }
            }
            const button = document.querySelector(".language-picker summary")?.getBoundingClientRect();
            if (button && (button.left < 0 || button.right > innerWidth)) issues.push("Language picker outside viewport");
            for (const link of document.querySelectorAll('a[data-analytics-link="app-store"]')) {
                const badge = link.querySelector(":scope > img");
                if (!badge?.naturalWidth || !badge.alt) {
                    issues.push(["Missing App Store badge", link.dataset.analyticsPlacement]);
                    continue;
                }
                const rect = badge.getBoundingClientRect();
                if (rect.width && (rect.left < -1 || rect.right > innerWidth + 1 || rect.height < 40)) {
                    issues.push(["App Store badge size or position", link.dataset.analyticsPlacement, rect.width, rect.height]);
                }
            }
            return issues;
        });
        if (issues.length) failures.push([page.url(), width, issues]);
    }
}

async function verify(locale) {
    const { code, routePrefix, origin, dir } = locale;
    const base = origin + routePrefix;
    const index = JSON.parse(readFileSync(resolve(root, "assets/search", code + ".json")));
    const bench = index.items.find(item => item.slug === "bench-press").name;
    const next = locales[(locales.indexOf(locale) + 1) % locales.length];
    const page = await newPage();
    const find = selector => page.locator(selector).first();
    const open = async (path, kind) => {
        await page.goto(base + path);
        await page.waitForSelector('body[data-page-type="' + kind + '"]');
        assert.deepEqual(await page.evaluate(() => [document.documentElement.lang, document.dir || "ltr"]), [languageTag(code), dir]);
        assert.equal(await page.locator(".language-picker a[data-lang]").count(), locales.length);
        assert.ok((await find("h1").textContent()).trim().length > 1);
    };
    try {
        await open("", "home");
        await checkLayout(page, widths);
        await find(".screen-options [data-select]").press(dir === "rtl" ? "ArrowLeft" : "ArrowRight");
        assert.equal(await page.locator(".screen-options [data-select]").nth(1).getAttribute("aria-pressed"), "true");
        await find(".language-picker summary").click();
        const input = find(".language-search input");
        await input.fill(next.code);
        assert.ok(await find('.language-picker a[data-lang="' + next.code + '"]').isVisible());
        await input.press("Enter");
        await page.waitForURL(url => url.pathname === next.routePrefix);
        assert.equal(await page.locator("html").getAttribute("lang"), languageTag(next.code));

        await open("exercises.html", "library");
        await checkLayout(page, [320, 390, 1081]);
        assert.equal(await page.locator("[data-card-slug]").count(), 287);
        const calculator = find('.exercise-library-hero a[href$="methodology.html#estimate"]');
        assert.equal(await calculator.getAttribute("href"), base + "methodology.html#estimate");
        if (code === "ja") {
            await calculator.click();
            await page.waitForURL(base + "methodology.html#estimate");
            await page.waitForSelector("#estimate:visible");
            const store = find('[data-analytics-placement="methodology_result"]');
            assert.ok(await store.isVisible());
            await find("#lift-count").fill("");
            assert.ok(await store.isHidden());
            await find("#lift-count").fill("10");
            assert.equal(await find("#estimate-value").textContent(), "80 kg");
            assert.ok(await store.isVisible());
            await open("exercises.html", "library");
        }
        await find("[data-library-search]").fill(bench);
        await page.waitForFunction(() => document.querySelector("li:not([hidden]) > a.card-link [data-card-slug]")?.dataset.cardSlug === "bench-press");
        await open("shiba-privacy-policy.html", "content");
        await checkLayout(page, [320, 390, 1081]);
        await find("[data-open-search]").click();
        await find("#quick-search input").fill(bench);
        await page.waitForFunction(() => document.querySelector("#quick-search ul a")?.href.endsWith("kg_bench-press.html"));
        await open("methodology.html", "content");
        await checkLayout(page, [320, 390, 1081]);
        const comparison = page.locator('nav[aria-labelledby="comparison-heading"]');
        for (const slug of ["bench-press", "squat", "deadlift"]) {
            const href = base + "kg_" + slug + ".html#reference-standards";
            const link = comparison.locator('a[href="' + href + '"]');
            assert.equal((await link.innerText()).trim(), index.items.find(item => item.slug === slug).name);
        }
        assert.ok(await comparison.locator('a[href="' + base + 'exercises.html"]').isVisible());
        if (staticOnly) return;
        if (code === "ja") {
            await open("kg_pull-up.html", "exercise");
            await checkLayout(page, [320, 390, 1081]);
            assert.match(await page.title(), /懸垂の平均回数/);
            assert.match(await find(".exercise-app-cta-band h2").innerText(), /懸垂の回数/);
            assert.equal(await page.locator(".estimate-app").count(), 0);
            assert.match(await find("#questions").innerText(), /連続10回/);
            await find('.data-source-note a[href="kg_chin-up.html"]').click();
            await page.waitForURL(base + "kg_chin-up.html");
            assert.equal(await find("h1").innerText(), "チンニング");
            await open("methodology.html", "content");
        }
        await comparison.locator('a[href$="kg_squat.html#reference-standards"]').click();
        await page.waitForURL(base + "kg_squat.html#reference-standards");
        await page.waitForSelector("#reference-standards table:visible");
        await open("kg_bench-press.html", "exercise");
        assert.equal(await page.locator("#reference-standards summary").count(), 0);
        assert.equal(await page.locator("#reference-standards table:visible").count(), 1);
        await checkLayout(page, [320, 390, 721, 1081]);
        if (code === "ja") {
            await find('a[href="#questions"]').click();
            const max = page.locator("#questions details").filter({ hasText: "60kgを10回" });
            await max.locator("summary").press("Enter");
            assert.match(await max.locator("p:visible").innerText(), /推定1RMは80kg/);
            assert.match(await find(".exercise-app-cta-band p").innerText(), /推定1RM/);
        }
        await find(".bookmark").click();
        assert.equal(await find(".bookmark").getAttribute("aria-pressed"), "true");
        await find(".estimate-trigger").click();
        const resultLink = page.locator('[data-analytics-placement="exercise_result"]');
        assert.ok(await resultLink.isHidden());
        await find("#lift-load").fill("٦٠");
        await find("#lift-count").fill("५");
        assert.ok((await find("#estimate-value").textContent()).endsWith(" kg"));
        assert.equal(await resultLink.isVisible(), code === "ja");
        if (code === "ja") assert.equal(await resultLink.getAttribute("href"), "https://apps.apple.com/jp/app/id6785443075");
        await find("#lift-count").fill("१३");
        assert.equal(await find("#estimate-value").textContent(), "—");
        assert.ok(await resultLink.isHidden());
        await page.keyboard.press("Escape");
        await find('[data-view="By bodyweight"]').click();
        assert.ok(await find(".compare-picker").isVisible());
        for (const group of ["Male", "Female"]) {
            await find('[data-tab="' + group + '"] button').click();
            for (const axis of ["By bodyweight", "By Age"]) {
                await find('[data-tab="' + axis + '"] button').click();
                assert.ok(await find('[id="' + group + '-' + axis + '"] table').isVisible());
            }
        }
        await find('#reference-standards a[href$="lb_bench-press.html"]').click();
        await page.waitForURL(base + "lb_bench-press.html");
        await page.waitForSelector('.bookmark[aria-pressed="true"]');
        await checkLayout(page, [320, 390]);
        assert.equal(await find("main").getAttribute("data-unit"), "lb");
        assert.equal(await page.locator("#questions").count(), 0);
        assert.ok(await find('[id="Female-By Age"] table').isVisible());
        await find(".language-picker summary").click();
        await input.fill(next.code);
        await input.press("Enter");
        await page.waitForURL(next.origin + next.routePrefix + "lb_bench-press.html");
        await page.waitForSelector('.bookmark[aria-pressed="true"]');
    } catch (error) {
        failures.push([code, page.url(), error.message.slice(0, 360)]);
    } finally {
        await page.context().close();
    }
}

try {
    if (!staticOnly) {
        const offline = await newPage(false);
        for (const { origin, routePrefix, code } of checks) {
            await offline.goto(origin + routePrefix + "kg_bench-press.html");
            assert.equal(await offline.locator("#reference-standards table:visible").count(), 4);
            assert.equal(await offline.locator("#questions details").count(), code === "ja" ? 4 : 0);
            assert.ok(await offline.locator("main a[href$='lb_bench-press.html']").count() >= 1);
        }
        await offline.context().close();
    }
    const pending = [...checks];
    await Promise.all(Array.from({ length: 3 }, async () => {
        while (pending.length) {
            const locale = pending.shift();
            await verify(locale);
            console.log("Checked " + locale.code);
        }
    }));
} finally {
    await browser.close();
}
if (failures.length) {
    for (const failure of failures) console.error(JSON.stringify(failure));
    process.exitCode = 1;
} else {
    console.log("Passed " + checks.length + " editions " + (staticOnly ? "(static pages)" : "(static and exercise pages, including no-JS tables)"));
}
