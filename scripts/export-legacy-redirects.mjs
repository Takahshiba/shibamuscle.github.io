#!/usr/bin/env node

// After building, run: node scripts/export-legacy-redirects.mjs > /tmp/shiba-redirects.csv
// Offline plan only. Serving these 301s requires HTTPS on each legacy host.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadExercises, loadLocales, loadSlugAliases } from "./source-data.mjs";

const { locales } = loadLocales();
const exercises = new Map();
for (const { slug, variants } of loadExercises()) {
    assert(!exercises.has(slug), "Duplicate exercise: " + slug);
    for (const unit of ["kg", "lb"]) assert.equal(variants[unit].file, `${unit}_${slug}.html`);
    exercises.set(slug, variants);
}
const slugs = [...exercises.keys()].map(slug => [slug, slug]).concat(Object.entries(loadSlugAliases()));
const redirects = new Map();
const checked = new Set();

for (const [host, code] of [["en", "en"], ["ko", "ko"], ["cn", "zh-hans"]]) {
    const locale = locales.find(item => item.code === code);
    const base = locale.origin + locale.routePrefix;
    function add(path, file, canonical = file) {
        const from = `https://${host}.shibamuscle.com/${path}`;
        const to = base + (file === "index.html" ? "" : file);
        assert(!redirects.has(from), "Duplicate source: " + from);
        if (!checked.has(to)) {
            const html = readFileSync(join(locale.outputDir, file), "utf8");
            const expected = base + (canonical === "index.html" ? "" : canonical);
            assert(html.includes(`<link rel="canonical" href="${expected}">`), "Unexpected canonical: " + to);
            assert(!/http-equiv="refresh"/i.test(html), "Redirect chain: " + to);
            checked.add(to);
        }
        redirects.set(from, to);
    }

    add("", "index.html");
    for (const file of ["index.html", "contact.html", "privacy-policy.html"]) add(file, file);
    for (const [old, current] of slugs) {
        assert(/^[a-z0-9-]+$/.test(old) && exercises.has(current), "Invalid exercise mapping: " + old);
        const { kg, lb } = exercises.get(current);
        if (host === "en") {
            add(`kg_${old}.html`, kg.file);
            add(`lb_${old}.html`, lb.file, kg.file);
        } else {
            add(`${old}.html`, kg.file);
            // Both retired hosts also served this unit-prefixed path.
            if (old === "glute-kickback") add("kg_glute-kickback.html", kg.file);
        }
    }
}

// Emit nothing until every source and destination has passed validation.
console.log("source_url,target_url,status_code");
for (const [from, to] of redirects) console.log(`${from},${to},301`);
