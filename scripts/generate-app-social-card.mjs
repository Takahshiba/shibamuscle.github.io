#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ASSETS_ROOT, PAGES_ROOT, readJson } from "./source-data.mjs";
import { readImageDimensions } from "./site-template.mjs";

// Use local assets only. Generate on demand so ordinary builds don't require a browser.
const chrome = process.env.CHROME_PATH || [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
].find((path) => existsSync(path));
if (!chrome) throw new Error("Set CHROME_PATH to Chrome or Chromium to refresh the social card.");

const assets = readJson(join(PAGES_ROOT, "home.json")).locales.en.appImages;
const data = (file, mime) => `data:${mime};base64,${readFileSync(join(ASSETS_ROOT, file)).toString("base64")}`;
const phone = (key) => `<div class="phone ${key}"><img src="${data(assets[key], "image/jpeg")}"></div>`;
const markup = `<!doctype html><html lang="en">
<meta charset="utf-8">
<title>Shiba</title>
<style>
    @font-face { font-family: Inter; font-weight: 100 900; src: url("${data("fonts/inter.woff2", "font/woff2")}"); }
    @font-face { font-family: Anton; src: url("${data("fonts/anton.woff2", "font/woff2")}"); }
    body {
        color: #fafafa; background: linear-gradient(90deg, #080809aa 12%, #080809aa 34%, transparent 70%),
            url("${data(assets.lcp, "image/webp")}") center / cover;
        margin: 0; width: 1200px; height: 630px; overflow: hidden;
    }
    header { display: flex; align-items: center; gap: 13px; position: absolute; top: 56px; left: 78px; }
    header img { border-radius: 13px; width: 56px; }
    strong { font: 850 50px/1 Inter; letter-spacing: -.065em; transform: skewX(-8deg); }
    h1 { margin: 0; position: absolute; top: 144px; left: 82px; font: 400 139px/1.015 Anton; transform: skewX(-9deg) scaleX(1.09); }
    span { color: #ff6b19; }
    .phone {
        position: absolute; width: 202px; padding: 5px;
        border: 2px solid #999; border-radius: 44px; background: #050505;
        box-shadow: inset 0 0 0 1px #111, 4px 2px 1px #343434, 8px 20px 40px #000c;
    }
    .phone img { display: block; width: 100%; border-radius: 37px; aspect-ratio: 442 / 960; object-fit: contain; }
    .today { top: 86px; left: 522px; transform: rotate(-9deg); }
    .logging { top: 86px; left: 874px; transform: rotate(9deg); }
    .analytics { top: 47px; left: 681px; width: 239px; border-radius: 48px; }
    .analytics img { border-radius: 41px; }
</style>
<header><img src="${data("app/shiba-favicon.png", "image/png")}"><strong>Shiba</strong></header>
<h1>LIFT.<br>TRACK.<br><span>SHARE.</span></h1>
${phone("today")}${phone("logging")}${phone("analytics")}
</html>`;

const temp = mkdtempSync(join(tmpdir(), "shiba-social-"));
try {
    const file = join(temp, "card.html");
    const output = join(temp, "card.png");
    // A managed environment may already provide an isolated Playwright browser.
    const require = createRequire(import.meta.url);
    let playwright;
    try {
        playwright = require("playwright");
    } catch (error) {
        if (error.code !== "MODULE_NOT_FOUND") throw error;
    }
    if (playwright) {
        const browser = await playwright.chromium.launch({ executablePath: chrome });
        try {
            const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
            await page.setContent(markup);
            await page.evaluate(async () => {
                await document.fonts.ready;
                await Promise.all(Array.from(document.images, (image) => image.decode()));
            });
            await page.screenshot({ path: output });
        } finally {
            await browser.close();
        }
    } else {
        writeFileSync(file, markup);
        const result = spawnSync(chrome, [
            "--headless", "--no-first-run", "--disable-background-networking",
            `--user-data-dir=${join(temp, "profile")}`, "--window-size=1200,630",
            "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=2000",
            `--screenshot=${output}`, pathToFileURL(file).href
        ], { encoding: "utf8", timeout: 30000 });
        if (result.status !== 0 || !existsSync(output)) {
            throw new Error(`Social card failed: ${result.error || result.stderr}`);
        }
    }
    const { width, height } = readImageDimensions(output);
    if (width !== "1200" || height !== "630") throw new Error("Expected a 1200 by 630 social card.");
    copyFileSync(output, join(ASSETS_ROOT, "app", "shiba-social-card.png"));
    console.log("Generated the Shiba social card.");
} finally {
    rmSync(temp, { recursive: true, force: true });
}
