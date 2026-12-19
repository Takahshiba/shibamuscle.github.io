#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import { ASSETS_ROOT, SRC_ROOT, ensureDirectory, readJson } from "./source-data.mjs";
import { readImageDimensions } from "./site-template.mjs";
import { cardImage } from "./card-images.mjs";

// The committed files allow normal builds to run without ImageMagick. A new
// or changed source gets a new URL, with no invalidation of unrelated cards.
const images = readJson(join(SRC_ROOT, "exercise-thumb-map.json"));
ensureDirectory(join(ASSETS_ROOT, "cards"));
let prepared = 0;
for (const { output } of images) {
    for (const width of [144, 512]) {
        const file = cardImage(output, width);
        if (!existsSync(file)) {
            const temp = file + ".tmp.webp";
            const args = [output, "-resize", `${width}x${width}`, "-strip", "-quality", "86", temp];
            const result = spawnSync("magick", args, { encoding: "utf8" });
            if (result.error || result.status !== 0) {
                throw new Error(`ImageMagick could not prepare ${file}: ${result.error || result.stderr}`);
            }
            renameSync(temp, file);
            prepared++;
        }
        const dimensions = readImageDimensions(file);
        if (Number(dimensions.width) !== width || Number(dimensions.height) !== width) throw new Error(`Wrong size for ${file}`);
    }
}
console.log(`Checked ${images.length} exercise images, generated ${prepared} responsive files.`);
