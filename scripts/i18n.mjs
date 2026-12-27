// Regional editions inherit only from the named language. A new language
// must supply its own complete translation, including labels used by scripts.
import { join } from "node:path";
import { SRC_ROOT, loadLocales, readJson } from "./source-data.mjs";

export const localesByCode = new Map(loadLocales().locales.map(locale => [locale.code, locale]));
export const originalLanguages = new Set(["ja", "ko", "zh-hant", "zh-hans", "es", "fr", "de", "id", "pt-br", "en"]);
const root = join(SRC_ROOT, "i18n");
const cache = new Map();

function read(file) {
    if (!cache.has(file)) cache.set(file, readJson(join(root, file + ".json")));
    return cache.get(file);
}

export function baseLanguage(locale) {
    return localesByCode.get(locale)?.base || locale;
}

export function languageTag(locale) {
    const config = localesByCode.get(locale);
    return config?.languageTag || config?.hreflang || locale;
}

export function fontFamily(locale) {
    const name = localesByCode.get(locale)?.font;
    return name ? "Noto+Sans+" + name : "Noto+Sans";
}

export function dictionary(locale) {
    return originalLanguages.has(baseLanguage(locale)) ? null : read(locale);
}

export function region(locale) {
    return baseLanguage(locale) !== locale ? read("regions/" + locale) : null;
}

export function translationSources(locale, file) {
    const key = baseLanguage(locale);
    const files = [];
    if (!originalLanguages.has(key)) files.push(key);
    if (key !== locale) files.push("regions/" + locale);
    if (file === "shiba-privacy-policy.html" && originalLanguages.has(key) && key !== "en") files.push("policies/" + key);
    if (file === "index.html" || file === "exercises.html" || file === "methodology.html" || /^(kg|lb)_/.test(file)) {
        if (!originalLanguages.has(key)) files.push("names/" + key);
        else if (!["ja", "en"].includes(key) && !locale.startsWith("es-")) files.push("../exercise-names");
        if (locale.startsWith("es-")) files.push("names/es-mx");
    }
    return files.map(name => join(root, name + ".json"));
}

export function exerciseName(slug, locale) {
    if (locale.startsWith("es-")) return region(locale).names?.[slug] || read("names/es-mx")[slug];
    if (region(locale)) return region(locale).names?.[slug];
    if (originalLanguages.has(locale)) return;
    const value = read("names/" + locale)[slug];
    if (!value?.trim()) throw new Error(`Missing exercise name for ${locale}: ${slug}`);
    return value;
}

export function labels(locale) {
    return dictionary(locale)?.nav || { ...read("labels")[baseLanguage(locale)], ...region(locale)?.nav };
}

export function appBadge(locale) {
    const code = locale.startsWith("es-") ? "es-mx" : baseLanguage(locale);
    // Apple's official English artwork covers all English storefronts and
    // locales for which Marketing Tools does not provide separate artwork.
    return ["en", "hi", "kk"].includes(code) ? "app/download-on-the-app-store.svg" : `app/badges/${code}.svg`;
}

// Keep links, structure, class names, media URLs and section order in pages/.
// Translation files contain only the words at the named paths.
function applyFields(page, strings) {
    for (const [path, text] of Object.entries(strings)) {
        const fields = path.split(".");
        let parent = page;
        for (const field of fields.slice(0, -1)) {
            if (!Object.hasOwn(parent, field)) throw new Error(`${page.file}: unknown field ${path}`);
            parent = parent[field];
        }
        const key = fields.at(-1);
        if (!Object.hasOwn(parent, key) || typeof parent[key] !== "string" || typeof text !== "string") {
            throw new Error(`${page.file}: expected a text field at ${path}`);
        }
        parent[key] = text;
    }
}

export function translatePage(page, locale) {
    const { locales, ...base } = page;
    const lang = baseLanguage(locale);
    const dict = dictionary(locale);
    const edition = region(locale);
    const key = page.file === "index.html" ? "home" : page.file.replace(/\.html$/, "");
    const source = key === "shiba-privacy-policy" || lang === "ja" ? base : locales[dict ? "en" : lang];
    if (!source) throw new Error(`Missing ${key} source for ${locale}`);
    const result = structuredClone({ ...base, ...source });
    if (dict) {
        applyFields(result, dict[key]);
        if (key === "home") applyFields(result, dict.features);
    } else if (key === "shiba-privacy-policy" && lang !== "en") {
        applyFields(result, read("policies/" + lang));
    }
    if (edition?.[key]) applyFields(result, edition[key]);
    // The localized About heading already includes the full site name.
    if (key === "about" && result.heading.includes("Shiba Muscle") && result.title === result.heading + " | Shiba Muscle") {
        result.title = result.heading;
    }
    if (result.ogImage?.endsWith("/shiba-social-card.png")) {
        result.ogImage = localesByCode.get(locale).origin + "/assets/og/app/" + locale + ".jpg";
    }
    if (page.appShell) {
        result.htmlLang = languageTag(locale);
        result.textLocale = locale;
    }
    if (key === "contact") {
        for (const section of result.sections) {
            for (const block of section.blocks || []) {
                if (block.href === "shiba-privacy-policy.html") block.text = dict?.interface.privacy || labels(locale).appPrivacy;
            }
        }
    }
    return result;
}

const bodyAreas = {
    "whole-body-section": "wholeBody", "chest-section": "chest", "back-section": "back",
    "shoulder-section": "shoulder", "arm-section": "arm", "leg-section": "leg", "core-section": "core"
};
const muscles = {
    "なし": "none", "ハムストリングス": "hamstrings", "三角筋": "delts", "上腕三頭筋": "triceps", "上腕二頭筋": "biceps",
    "下腿三頭筋": "calves", "僧帽筋": "traps", "内転筋群": "adductors", "前脛骨筋": "tibialis", "前腕伸筋群": "forearmExtensors",
    "前腕屈筋群": "forearmFlexors", "外腹斜筋": "obliques", "大円筋": "teres", "大胸筋": "pecs", "大胸筋上部": "upperPecs",
    "大胸筋下部": "lowerPecs", "大腿四頭筋": "quadriceps", "大臀筋": "glutes", "広背筋": "lats", "棘上筋": "supraspinatus",
    "棘下筋": "infraspinatus", "胸鎖乳突筋": "sternocleidomastoid", "脊柱起立筋": "erectors", "腹直筋": "abs",
    "主働筋": "primary", "主動筋": "primary", "副働筋": "secondary", "副動筋": "secondary", "安定筋": "stabilizers", "グリップ": "grip"
};
const gear = { "ケーブル": "cable", "スミスマシン": "smith", "ダンベル": "dumbbell", "バーベル": "barbell", "マシン": "machine", "自重": "bodyweight" };

export function translatedTerms(locale) {
    const dict = dictionary(locale);
    if (!dict) return null;
    const id = "terms/" + locale;
    if (!cache.has(id)) {
        const translate = (keys, values) => Object.fromEntries(Object.entries(keys).map(([key, name]) => {
            if (!values[name]) throw new Error(`Missing ${locale} label for ${name}`);
            return [key, values[name]];
        }));
        cache.set(id, {
            categories: translate(bodyAreas, dict.nav),
            muscles: translate(muscles, dict.muscles),
            equipment: { BIG3: "BIG3", ...translate(gear, dict.muscles) }
        });
    }
    return cache.get(id);
}

export function measurement(kind, dict) {
    const reps = kind === "reps";
    return {
        averageLabel: dict.interface[kind],
        standardsLabel: reps ? dict.tools.repGuide : dict.tools.weightGuide,
        detailLabel: reps ? dict.interface.repetitions : dict.interface.strength,
        pageTerm: reps ? dict.tools.count : dict.tools.load,
        note: dict.interface.estimate
    };
}

// Translate complete text nodes in the canonical tables. Never replace a
// number, URL, class name or fragment inside a translated exercise name.
export function translateBlock(html, block, dict, escape) {
    if (block === "records") return html;
    const d = dict.detail;
    const copy = dict.interface;
    const table = {
        "レベル": d.level, "説明": d.explanation, "分布": d.distribution, "基礎": d.beginner, "初級": d.novice,
        "中級": d.intermediate, "上級": d.advanced, "プロ": d.elite, "体重別": copy.bodyweight, "体重": copy.bodyweight,
        "年齢別": copy.age, "年齢": copy.age, "テーブルの見方": copy.levels, "下位 5%": d.bottom,
        "正しいフォームを身につけ、1か月以上継続してトレーニングに励む。": d.beginnerText,
        "6か月以上継続的にトレーニングに励む。": d.noviceText,
        "２年以上継続的にトレーニングに励む。": d.intermediateText,
        "5年以上継続的にトレーニングに励む。": d.advancedText,
        "5年以上当該メニューを専門にトレーニング。": d.eliteText
    };
    return html.replace(/>([^<>]*[ぁ-ヿ一-龯][^<>]*)</gu, (all, value) => {
        const text = value.trim();
        const percent = text.match(/^上位 (\d+)%$/);
        if (percent) return ">" + escape(d.top.replace("{percent}", percent[1])) + "<";
        if (Object.hasOwn(table, text)) return ">" + escape(table[text]) + "<";
        // The renderer supplies the final H2s, captions and equipment notes.
        if (text.startsWith("注：")) return ">" + escape(copy.estimate) + "<";
        if (/^(?:男性|女性)・/.test(text)) return ">" + escape(text.includes("体重") ? copy.bodyweight : copy.age) + "<";
        if (/ (?:平均|基準)/.test(text)) return ">" + escape(copy.standards) + "<";
        throw new Error(`Unknown table text: ${text}`);
    });
}
