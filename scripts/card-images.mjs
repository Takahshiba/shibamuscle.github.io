import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const versions = new Map();

// Only the stills are optimized. Keep the original file in src for browsers
// without srcset, and use the same artwork for all languages.
export function cardImage(href, width) {
    const match = /^(.*\/assets\/)([\w-]+)\.webp$/.exec(href);
    if (!match || ![144, 512].includes(width)) throw new Error(`Unexpected card asset: ${href} (${width})`);
    const [, prefix, name] = match;
    if (!versions.has(name)) {
        const original = readFileSync(join(process.cwd(), "assets", name + ".webp"));
        versions.set(name, createHash("sha256").update(original).digest("hex").slice(0, 10));
    }
    return `${prefix}cards/${name}-${versions.get(name)}-${width}.webp`;
}

export function cardSources(href) {
    return `srcset="${cardImage(href, 144)} 144w, ${cardImage(href, 512)} 512w" sizes="auto, (max-width: 720px) 44vw, (max-width: 1080px) 31vw, 288px"`;
}
