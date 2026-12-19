#!/usr/bin/env node

// Run from the site root after changing the thumbnails, app screens or hero copy.
// node scripts/generate-localized-previews.mjs [--app | --exercises]
// Playwright, Chromium and the local Noto Sans fonts are only needed to refresh
// the checked-in JPEGs. The normal site build never starts a browser.
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { languageTag } from "./i18n.mjs";
import { getGeneratedLocales, localizeStaticPage } from "./localization.mjs";
import { ASSETS_ROOT, PAGES_ROOT, SRC_ROOT, ensureDirectory, readJson } from "./source-data.mjs";
import { readImageDimensions } from "./site-template.mjs";

const mode = process.argv[2];
if (process.argv.length > 3 || (mode && !["--app", "--exercises"].includes(mode))) {
    throw new Error("Usage: node scripts/generate-localized-previews.mjs [--app | --exercises]");
}
const { chromium } = createRequire(import.meta.url)("playwright");
const executablePath = process.env.CHROME_PATH || [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"
].find(existsSync);
const viewport = { width: 1200, height: 630 };
const output = join(ASSETS_ROOT, "og");
const asset = (file, mime) => `data:${mime};base64,${readFileSync(join(ASSETS_ROOT, file)).toString("base64")}`;

const brand = `<header dir="ltr"><img src="${asset("app/shiba-favicon.png", "image/png")}"><span>Shiba</span></header>`;
const shared = `<!doctype html><meta charset="utf-8">
<style>
    @font-face { font-family: Inter; font-weight: 100 900; src: url("${asset("fonts/inter.woff2", "font/woff2")}"); }
    body { margin: 0; overflow: hidden; width: 1200px; height: 630px; }
    header {
        width: max-content; display: flex; align-items: center; gap: .26em;
        font: 850 64px/1 Inter, sans-serif; letter-spacing: -.065em;
    }
    header img { border-radius: 23%; width: 1.13em; }
    header span { transform: skewX(-8deg); }
</style>`;

const browser = await chromium.launch({ executablePath });
try {
    const page = await browser.newPage({ viewport, offline: true });
    if (mode !== "--exercises") await renderApp(page);
    if (mode !== "--app") await renderExercises(page);
} finally {
    await browser.close();
}

async function save(page, folder, name, quality) {
    const path = join(output, folder, name + ".jpg");
    const jpg = await page.screenshot({ path, quality });
    const { width, height } = readImageDimensions(path);
    if (+width !== viewport.width || +height !== viewport.height) throw new Error(`Invalid dimensions for ${path}`);
    return jpg.length;
}

async function renderExercises(page) {
    ensureDirectory(join(output, "exercises"));
    const thumbs = readJson(join(SRC_ROOT, "exercise-thumb-map.json"));
    await page.setContent(`${shared}
<style>
    body {
        color: #151518;
        background: linear-gradient(90deg, white 22%, #ffffffd9 54%, #ffffff52),
            url("${asset("app/white-plates.webp", "image/webp")}") 40px center / cover no-repeat white;
    }
    header { position: absolute; inset: 60px auto auto 68px; }
    body::after {
        content: ""; position: absolute; bottom: 65px; left: 76px; width: 88px; height: 40px;
        transform: skewX(-23deg);
        background: linear-gradient(90deg, #ff6c0a 0 24%, transparent 24% 38%, #ff6c0a 38% 62%, transparent 62% 76%, #ff6c0a 76% 100%);
    }
    #exercise { position: absolute; filter: drop-shadow(0 12px 12px #27222423); }
    #exercise img { display: block; width: 100%; }
</style>
${brand}<div id="exercise"><img></div>`);
    let bytes = 0;
    for (const { slug, output: still } of thumbs) {
        // Measure the visible artwork. The square source files have transparent
        // margins that vary considerably between standing and prone exercises.
        await page.evaluate(async (source) => {
            const frame = document.querySelector("#exercise");
            const image = frame.querySelector("img");
            image.src = source;
            await image.decode();
            const { naturalWidth: w, naturalHeight: h } = image;
            const ctx = new OffscreenCanvas(w, h).getContext("2d");
            ctx.drawImage(image, 0, 0);
            const { data } = ctx.getImageData(0, 0, w, h);
            let left = w, right = 0, top = h, bottom = 0;
            for (let y = 0; y < h; y++) {
                // A few stills have detached specks below the floor. End the
                // frame after the subject and a band of clear space.
                if (bottom > h / 2 && y - bottom > 6) break;
                for (let x = 0; x < w; x++) {
                    if (data[(y * w + x) * 4 + 3] < 48) continue;
                    left = Math.min(left, x);
                    right = Math.max(right, x);
                    top = Math.min(top, y);
                    bottom = Math.max(bottom, y);
                }
            }
            if (left >= right || top >= bottom) throw new Error("Empty exercise illustration");
            const wide = (right - left) / (bottom - top) >= 2.2;
            const scale = Math.min((wide ? 820 : 638) / (right - left), 526 / (bottom - top));
            image.style.clipPath = `inset(0 0 ${Math.max(0, h - bottom - 4) * 100 / h}% 0)`;
            frame.style.width = w * scale + "px";
            frame.style.left = 674 - (left + right) * scale / 2 + "px";
            frame.style.top = (wide ? 353 : 311) - (top + bottom) * scale / 2 + "px";
        }, asset(still.replace(/^\.\/assets\//, ""), "image/webp"));
        bytes += await save(page, "exercises", slug, 81);
    }
    console.log(`Generated ${thumbs.length} exercise previews (${bytes} bytes).`);
}

async function renderApp(page) {
    ensureDirectory(join(output, "app"));
    const home = readJson(join(PAGES_ROOT, "home.json"));
    const locales = getGeneratedLocales();
    await page.setContent(`${shared}
<style>
    body { display: flex; align-items: center; background: #0c0c0e; color: #fff; }
    #plates, body::before { position: absolute; inset: 0; }
    #plates { width: 100%; height: 100%; object-fit: cover; z-index: -2; }
    body::before { content: ""; background: linear-gradient(90deg, #0c0c0e 8%, #0c0c0ef2 38%, transparent 81%); z-index: -1; }
    [dir=rtl] #plates, [dir=rtl] body::before { transform: scaleX(-1); }
    main { position: absolute; inset-inline-start: 64px; width: 536px; display: grid; gap: 44px; }
    h1 { margin: 0; width: max-content; white-space: nowrap; font: 850 85px/1.095 Inter; letter-spacing: -.048em; }
    h1.cjk { line-height: 1.27; letter-spacing: -.04em; font-feature-settings: "palt"; }
    h1.complex { line-height: 1.45; letter-spacing: normal; }
    em { color: #ff7d2d; font-style: normal; }
    figure {
        margin: 0; position: absolute; padding: 5px; border: 2px solid #949494; border-radius: 46px; background: #070708;
        box-shadow: inset 0 0 0 1px #111, 3px 2px 1px #343434, 8px 20px 40px #0009;
    }
    figure img { width: 100%; display: block; border-radius: 39px; }
    .today { inset-inline-end: 59px; top: 81px; width: 213px; transform: rotate(5.5deg); }
    .analytics { inset-inline-end: 290px; top: 49px; width: 238px; transform: rotate(-2.5deg); }
    [dir=rtl] .today { transform: rotate(-5.5deg); }
    [dir=rtl] .analytics { transform: rotate(2.5deg); }
</style>
<img id="plates"><main>${brand}<h1></h1></main>
<figure class="today"><img></figure><figure class="analytics"><img></figure>`);
    let bytes = 0;
    for (const { code, font, dir } of locales) {
        const { appImages, intro, outcome } = localizeStaticPage(home, code);
        await page.evaluate(async ({ lang, dir, font, intro, outcome: [before, accent, after], plates, today, analytics }) => {
            document.documentElement.lang = lang;
            document.documentElement.dir = dir;
            document.querySelector("#plates").src = plates;
            document.querySelector(".today img").src = today;
            document.querySelector(".analytics img").src = analytics;
            const headline = document.querySelector("h1");
            const emphasis = document.createElement("em");
            emphasis.textContent = accent;
            headline.replaceChildren(intro, document.createElement("br"), before, emphasis, after);

            // The bundled Inter subset only covers Western European copy.
            // Load the whole heading in one face to keep baselines consistent.
            const cjk = ["JP", "KR", "SC", "TC", "HK"].includes(font);
            headline.className = cjk ? "cjk" : font ? "complex" : "";
            headline.style.fontFamily = "Inter";
            if (font || /[^\u0020-\u00ff\u2018\u2019]/.test(headline.textContent)) {
                const family = font ? "Noto Sans " + font : "Noto Sans";
                let source = `local("${family} Bold")`;
                if (cjk) source += `, local("Noto Sans CJK ${font} Bold")`;
                const face = new FontFace("Heading-" + lang, source, { weight: "850" });
                await face.load().catch(() => { throw new Error(`Install ${family} Bold for ${lang}`); });
                document.fonts.add(face);
                headline.style.fontFamily = face.family;
            }
            await Promise.all(Array.from(document.images, (image) => image.decode()));
            await document.fonts.ready;
            // Keep intro and outcome on separate, unbroken lines, including RTL.
            for (let size = 85; size >= 32; size--) {
                headline.style.fontSize = size + "px";
                if (headline.offsetWidth <= headline.parentElement.clientWidth && headline.offsetHeight <= 270) return;
            }
            throw new Error(`Home headline does not fit for ${lang}`);
        }, {
            lang: languageTag(code), dir, font, intro, outcome,
            plates: asset(appImages.lcp, "image/webp"),
            today: asset(appImages.today, "image/jpeg"),
            analytics: asset(appImages.analytics, "image/jpeg")
        });
        bytes += await save(page, "app", code, 84);
    }
    console.log(`Generated ${locales.length} app previews (${bytes} bytes).`);
}
