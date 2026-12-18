#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, parse, relative } from "node:path";
import { readImageDimensions } from "./site-template.mjs";
import { ASSETS_ROOT, PAGES_ROOT, ROOT, SRC_ROOT, ensureDirectory, readJson } from "./source-data.mjs";

const source = join(SRC_ROOT, "app-screens");
const home = readJson(join(PAGES_ROOT, "home.json"));
const languages = new Map(Object.entries({ ja: home, ...home.locales }));
const replacements = new Map();

for (const folder of readdirSync(source, { withFileTypes: true })) {
    if (folder.name.startsWith(".") || folder.name === "README.md") continue;
    const page = languages.get(folder.name);
    if (!folder.isDirectory() || !page) {
        throw new Error(`Expected a language folder in src/app-screens, got ${folder.name}. See README.md.`);
    }
    const files = new Map(Object.keys(page.screens).map((key) => {
        const file = page.appImages[key];
        return [basename(file, ".jpg"), join(ASSETS_ROOT, file)];
    }));
    for (const file of readdirSync(join(source, folder.name), { withFileTypes: true })) {
        if (file.name.startsWith(".")) continue;
        const input = join(source, folder.name, file.name);
        const { name, ext } = parse(file.name);
        const output = files.get(name);
        if (!file.isFile() || !output || !/^\.(png|jpe?g)$/i.test(ext)) {
            throw new Error(`Unexpected screen ${relative(ROOT, input)}. See src/app-screens/README.md.`);
        }
        if (replacements.has(output)) throw new Error(`Choose one PNG or JPEG for ${folder.name}/${name}.`);
        replacements.set(output, input);
    }
}

if (replacements.size) {
    // Prepare the entire batch before touching any published screen.
    const stage = mkdtempSync(join(tmpdir(), "shiba-screens-"));
    try {
        const prepared = [];
        for (const [dest, input] of replacements) {
            const temp = join(stage, `${prepared.length}.jpg`);
            const onMac = process.platform === "darwin";
            const command = onMac ? "sips" : "magick";
            const args = onMac
                ? ["-s", "format", "jpeg", "-s", "formatOptions", "90", "-Z", "1600", input, "--out", temp]
                : [`${input}[0]`, "-auto-orient", "-resize", "1600x1600>", "-colorspace", "sRGB", "-strip", "-quality", "90", temp];
            const result = spawnSync(command, args, { encoding: "utf8" });
            if (result.error || result.status !== 0) {
                throw new Error(`Cannot prepare ${relative(ROOT, input)} with ${command}: ${result.error || result.stderr}`);
            }
            const { width, height } = readImageDimensions(temp);
            if (!(Number(width) > 0 && Number(height) > Number(width))) {
                throw new Error(`Use a portrait screenshot for ${relative(ROOT, input)}.`);
            }
            prepared.push([dest, temp]);
        }
        for (const [dest, temp] of prepared) {
            ensureDirectory(dirname(dest));
            copyFileSync(temp, dest);
            console.log(`Prepared ${relative(ROOT, dest)}`);
        }
    } finally {
        rmSync(stage, { recursive: true, force: true });
    }
} else {
    console.log("Using the current localized app screens.");
}
