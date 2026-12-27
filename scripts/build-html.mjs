// The full pre-export exercise pages can take several GB. Keep intermediate
// markup out of the published tree on low-space rebuilds. New pages still
// use the normal path so every directory and link check sees them.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";

const cache = process.env.SHIBA_BUILD_HTML_CACHE;
const cachePath = path => join(cache, encodeURIComponent(relative(process.cwd(), path)) + ".gz");

export function writeExerciseHtml(path, html) {
    if (cache && existsSync(path)) {
        writeFileSync(cachePath(path), gzipSync(html, { level: 1 }));
    } else {
        writeFileSync(path, html);
    }
}

export function readBuildHtml(path) {
    const file = cache && cachePath(path);
    return file && existsSync(file)
        ? gunzipSync(readFileSync(file)).toString("utf8")
        : readFileSync(path, "utf8");
}
