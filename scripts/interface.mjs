import { baseLanguage, dictionary, labels, region } from "./i18n.mjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SRC_ROOT } from "./source-data.mjs";

const translations = JSON.parse(readFileSync(join(SRC_ROOT, "interface.json"), "utf8"));

const prepared = new Map();
export function interfaceCopy(locale) {
    if (!prepared.has(locale)) {
        const dict = dictionary(locale);
        const copy = dict ? { ...dict.interface, ...dict.tools } : {
            ...translations[baseLanguage(locale)],
            privacy: labels(locale).appPrivacy,
            ...region(locale)?.interface
        };
        if (!copy?.library || !copy?.calc) throw new Error(`Missing interface copy for ${locale}`);
        prepared.set(locale, copy);
    }
    return prepared.get(locale);
}

// Counts are printed alongside the unchanged numerical reference. A few
// languages need a different word for one rep, including “less than one”.
const singleRep = {
    en: "rep", da: "gentagelse", fi: "toisto", nb: "repetisjon", nl: "herhaling", sv: "repetition",
    he: "חזרה", hi: "रेप", mr: "रेप", pa: "ਰੈਪ", ur: "ریپ", gu: "રેપ", ta: "ரெப்", te: "రెప్", kn: "ರೆಪ್", ml: "റെപ്പ്"
};

export function rowCopy(locale) {
    const copy = interfaceCopy(locale);
    return JSON.stringify({
        years: copy.years, reps: copy.repetitions, single: singleRep[baseLanguage(locale)],
        missing: copy.missingRow, closest: copy.closestWeight
    });
}

const glyphs = {
    previous: '<path d="m14.5 5-7 7 7 7"/>',
    next: '<path d="m9.5 5 7 7-7 7"/>',
    pause: '<path d="M8 6v12m8-12v12" stroke-width="3"/>',
    play: '<path fill="currentColor" d="m8.5 5 10 7-10 7Z"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
    globe: '<circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4.25" ry="9.25"/><path d="M3 12h18"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M3 8h18M3 16h18"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    bookmark: '<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z"/>',
    check: '<path d="m4 12 5 5L20 6" stroke-width="2.4"/>',
    calculator: '<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 7h8M8 12h.1m3.9 0h.1m3.9 0h.1M8 16.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.2"/>',
    arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    person: '<circle cx="12" cy="4.5" r="2.4"/><path d="m3 8 9 2 9-2m-9 2v4m-5 7 5-7 5 7"/>',
    qr: '<rect x="3" y="3" width="6.5" height="6.5" rx=".75"/><rect x="3" y="14.5" width="6.5" height="6.5" rx=".75"/><rect x="14.5" y="3" width="6.5" height="6.5" rx=".75"/><path d="M14 14h3v3h4m0-3h.1M14 17.5V21m4 0h3"/>',
    zoom: '<path d="M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6"/>',
    search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    filters: '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8 15.2l2.4 2.3L16 13"/>',
    log: '<path d="M6 6v12m12-12v12M2 12h1m18 0h1M6 12h12"/><rect x="3" y="5" width="3.5" height="14" rx="1.4"/><rect x="17.5" y="5" width="3.5" height="14" rx="1.4"/>',
    analytics: '<path d="M3 20h18M5 16v-5m7 5V4m7 12V8" stroke-width="2.2"/>',
    heatmap: '<path d="M19.5 14c0 4.1-3.4 7.5-7.5 7.5S4.5 18.2 4.5 14c0-3 1.6-5.1 3.9-7.6.2 1.5.6 2.6 1.5 3.3 2.4-2.4 3.2-5 2.5-7.7 4.1 2.8 7.1 7.3 7.1 12Z"/><path d="M15 18a3 3 0 0 1-6 0c0-1.7 1.8-3.3 3.2-5.1 1.7 1.9 2.8 3.1 2.8 5.1Z"/>',
    overview: '<rect x="5" y="4.5" width="14" height="17" rx="2.5"/><rect x="9" y="2.5" width="6" height="4" rx="1.5" fill="var(--panel, #101011)"/><path d="M9 11.5h6M9 16h4"/>',
    share: '<path d="M8 9H5.5A1.5 1.5 0 0 0 4 10.5v9A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 18.5 9H16M12 15V2.5m-4.5 4L12 2l4.5 4.5"/>',
    shield: '<path d="m12 2 8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5l8-3Z"/><path d="m8.5 12 2.2 2.2L16 9"/>'
};

export function icon(name) {
    if (!glyphs[name]) throw new Error(`Unknown icon ${name}`);
    return `<svg class="icon icon-${name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
}
