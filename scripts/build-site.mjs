#!/usr/bin/env node

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getGeneratedLocales } from "./localization.mjs";

const NORMALIZE_SCRIPT = "scripts/normalize-site.mjs";
const NORMALIZE_CHUNK_SIZE = Number.parseInt(process.env.SHIBA_NORMALIZE_CHUNK_SIZE || "1000", 10);
const NORMALIZE_HTML = process.env.SHIBA_NORMALIZE_HTML === "1";
const compactBuild = process.env.SHIBA_COMPACT_BUILD === "1";
if (compactBuild && NORMALIZE_HTML) {
    throw new Error("Full HTML normalization needs intermediate pages on disk. Use only one of SHIBA_COMPACT_BUILD and SHIBA_NORMALIZE_HTML.");
}
const htmlCache = compactBuild ? mkdtempSync(join(tmpdir(), "shiba-build-")) : "";
if (htmlCache) {
    process.once("exit", () => rmSync(htmlCache, { recursive: true, force: true }));
    process.once("SIGINT", () => process.exit(130));
    process.once("SIGTERM", () => process.exit(143));
}

const steps = [
    ["scripts/audit-locales.mjs", "Checking Apple locale coverage, terms, exercise names and placeholders"],
    ["scripts/prepare-app-screens.mjs", "Preparing the app preview"],
    ["scripts/prepare-card-images.mjs", "Preparing exercise images for search and cards"],
    // These published assets only change on a brand refresh or a store export.
    ...(process.env.SHIBA_REFRESH_ICONS === "1" ? [["scripts/generate-site-icons.mjs", "Generating site icons"]] : []),
    ...(process.env.SHIBA_REFRESH_SOCIAL === "1" ? [["scripts/generate-app-social-card.mjs", "Generating the social card"]] : []),
    ...(process.env.SHIBA_APP_SCREENSHOT_SOURCE ? [["scripts/generate-app-screenshot-assets.mjs", "Generating App Store artwork"]] : []),
    ["scripts/audit-standards.mjs", "Validating weights, repetitions, age and bodyweight tables"],
    ["scripts/sync-exercise-metadata.mjs", "Syncing exercise metadata into src/"],
    ["scripts/generate-og-images.mjs", "Generating dedicated OG image assets"],
    ...(process.env.SHIBA_REFRESH_SOCIAL === "1" ? [["scripts/generate-localized-previews.mjs", "Refreshing localized social cards"]] : []),
    ["scripts/build-static-pages.mjs", "Generating shared static pages from src/pages/"],
    ["scripts/build-exercise-pages.mjs", "Generating exercise pages from src/"],
    [NORMALIZE_SCRIPT, "Normalizing shared head/meta/footer markup"],
    ["scripts/audit-site.mjs", "Auditing complete localized page markup"],
    ["scripts/compact-exercise-pages.mjs", "Sharing identical controls across exercise pages"],
    ["scripts/audit-public.mjs", "Checking the final static HTML, reference tables, links and publication size"]
];

for (const [script, label] of steps) {
    console.log(label);
    if (script === NORMALIZE_SCRIPT && NORMALIZE_HTML && NORMALIZE_CHUNK_SIZE > 0) {
        await runNormalizeStep(script);
    } else if (script === NORMALIZE_SCRIPT) {
        await runStep(script, {
            SHIBA_NORMALIZE_FILE_FILTER: "Shift2ics.html",
            SHIBA_NORMALIZE_SKIP_SITEMAP: "1"
        });
        await runStep(script, { SHIBA_NORMALIZE_SITEMAP_ONLY: "1" });
    } else {
        await runStep(script);
    }
}

console.log("Build finished successfully.");

async function runNormalizeStep(script) {
    const total = countGeneratedHtmlFiles();

    for (let offset = 0; offset < total; offset += NORMALIZE_CHUNK_SIZE) {
        const end = Math.min(offset + NORMALIZE_CHUNK_SIZE, total);
        console.log(`Normalizing generated HTML ${offset + 1}-${end} of ${total}`);
        await runStep(script, {
            SHIBA_NORMALIZE_OFFSET: String(offset),
            SHIBA_NORMALIZE_LIMIT: String(NORMALIZE_CHUNK_SIZE),
            SHIBA_NORMALIZE_SKIP_SITEMAP: end < total ? "1" : ""
        });
    }
}

function countGeneratedHtmlFiles() {
    return getGeneratedLocales().reduce((count, locale) => {
        const dir = locale.outputDir ? join(process.cwd(), locale.outputDir) : process.cwd();
        if (!existsSync(dir)) {
            return count;
        }

        return count + readdirSync(dir).filter((file) => file.endsWith(".html")).length;
    }, 0);
}

function runStep(script, env = {}) {
    const startedAt = Date.now();
    const heartbeat = setInterval(() => {
        const elapsedSeconds = Math.round((Date.now() - startedAt) / 1000);
        console.log(`Still running ${script} (${elapsedSeconds}s)...`);
    }, 10000);

    const child = spawn(process.execPath, [script], {
        stdio: "inherit",
        cwd: process.cwd(),
        env: {
            ...process.env,
            SHIBA_BUILD_HTML_CACHE: htmlCache,
            ...env
        }
    });

    return new Promise((resolve) => {
        child.on("error", (error) => {
            clearInterval(heartbeat);
            console.error(`${script} failed to start: ${error.message}`);
            process.exit(1);
        });

        child.on("close", (code, signal) => {
            clearInterval(heartbeat);

            if (code === 0) {
                resolve();
                return;
            }

            if (signal) {
                console.error(`${script} exited with signal ${signal}.`);
            }

            process.exit(code ?? 1);
        });
    });
}
