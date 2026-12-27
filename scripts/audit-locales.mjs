#!/usr/bin/env node

// Verification sources and edition conventions are in src/README.md.
// Keep Apple's metadata shortcodes separate from the stable website routes,
// HTML language tags, search hreflang attributes and storefront country codes.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { appBadge, baseLanguage, dictionary, labels, languageTag, localesByCode, originalLanguages, region } from "./i18n.mjs";
import { getExerciseName, getGeneratedLocales, localizeStaticPage } from "./localization.mjs";
import { ASSETS_ROOT, SRC_ROOT, loadExercises, loadPages, readJson } from "./source-data.mjs";

const storeLocales = "ar-SA bn-BD ca cs da de-DE el en-AU en-CA en-GB en-US es-ES es-MX fi fr-CA fr-FR gu-IN he hi hr hu id it ja kn-IN ko ml-IN mr-IN ms nl-NL no or-IN pa-IN pl pt-BR pt-PT ro ru sk sl-SI sv ta-IN te-IN th tr uk ur-PK vi zh-Hans zh-Hant".split(" ");
const systemOnly = ["bg", "en-in", "es-419", "es-us", "kk", "lt", "zh-hk"];
const locales = getGeneratedLocales();
const codes = locales.map(({ code }) => code);
assert.deepEqual(locales.map((item) => item.appStoreLocale).filter(Boolean).sort(), storeLocales.sort(), "Review Apple App Store coverage");
assert.deepEqual(locales.filter((item) => !item.appStoreLocale).map((item) => item.code).sort(), systemOnly, "Review iOS system language coverage");
assert.equal(codes.length, localesByCode.size, "Only a complete locale set may be published");
for (const key of ["code", "routePrefix", "displayName", "outputDir", "hreflang", "ogLocale"]) {
    assert.equal(new Set(locales.map((item) => item[key])).size, locales.length, "Duplicate " + key);
}

const pages = loadPages();
const exercises = loadExercises();
const source = (name) => readJson(join(SRC_ROOT, name + ".json"));
const templates = {};
const uiEnglish = source("interface").en;
const omitted = new Set(["className", "type", "value", "href", "appImages", "htmlLang", "textLocale", "ogImage",
    "stylesheets", "file", "kind", "shellClass", "sourceLanguage", "locales"]);
function fields(value, prefix = "", result = {}) {
    if (typeof value === "string") result[prefix] = value;
    else if (value && typeof value === "object") {
        for (const [field, item] of Object.entries(value)) {
            if (!omitted.has(field)) fields(item, prefix ? prefix + "." + field : field, result);
        }
    }
    return result;
}
for (const page of pages) {
    const group = page.file === "index.html" ? "home" : page.file.replace(/\.html$/, "");
    templates[group] = fields(page.locales?.en || page);
}

function schema(names, tokens = {}) {
    return { ...Object.fromEntries(names.split(" ").map((key) => [key, ""])), ...tokens };
}
const widgets = {
    nav: schema("ad breadcrumb categories contact female home language links male musclesHeading privacy support methodology dataTerms wholeBody chest back shoulder arm leg core noEquipment withoutEquipment searchLanguage preview updated official moved newPage loading originalPolicy", { loading: "{name}" }),
    detail: schema("averageWeight averageReps level explanation distribution beginner novice intermediate advanced elite beginnerText noviceText intermediateText advancedText eliteText bottom top strength less review weightDescription repsDescription", {
        top: "{percent}", weightDescription: "{name}", repsDescription: "{name}"
    }),
    examples: source("standards-examples").en,
    muscles: schema("none hamstrings delts triceps biceps calves traps adductors tibialis forearmExtensors forearmFlexors obliques teres pecs upperPecs lowerPecs quadriceps glutes lats supraspinatus infraspinatus sternocleidomastoid erectors abs cable smith dumbbell barbell machine bodyweight primary secondary stabilizers grip"),
    records: schema("minute hour total series added incline dips raw multi unlimited sumo strong woman chest nose arm leg own video powerlifting iwf strongman guinness")
};

function placeholders(text) {
    return (text.match(/\{[a-zA-Z]+\}/g) || []).sort();
}
function validateText(name, fields, reference, allowShared = false) {
    assert.deepEqual(Object.keys(fields).sort(), Object.keys(reference).sort(), name + " translation keys");
    for (const [key, text] of Object.entries(fields)) {
        const label = name + "." + key;
        assert.equal(typeof text, "string", label);
        assert(text.trim() || key === "outcome.0" || key === "outcome.2", "Missing text " + label);
        assert(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffd]|<\/?[a-z][^>]*>/iu.test(text), "Unexpected markup " + label);
        assert.deepEqual(placeholders(text), placeholders(reference[key]), "Placeholder mismatch " + label);
        if (!allowShared && reference[key].length >= 24 && !reference[key].includes("NIST")) {
            assert.notEqual(text, reference[key], "Untranslated text " + label);
        }
    }
}
function validatePolicy(code, policy) {
    const all = Object.values(policy).join(" ");
    for (const token of ["https://shibamuscle.com/shiba-privacy-policy.html", "StoreKit", "Instagram", "Apple", "Shiba"]) {
        assert(all.includes(token), "Missing policy reference " + code + " " + token);
    }
}

const exerciseSeo = source("exercise-seo");
assert.deepEqual(new Set(Object.keys(exerciseSeo)), originalLanguages, "Missing or unexpected base SEO locale");
for (const [code, { separator, ...copy }] of Object.entries(exerciseSeo)) {
    validateText(code + "/exercise-seo", copy, {
        weightTitle: "{name}", repsTitle: "{name}", weight: "{name} {unit}", reps: "{name}", muscles: "{muscles}"
    });
    if (separator !== undefined) assert(typeof separator === "string" && separator.trim(), code + " muscle separator");
}

const exerciseSlugs = new Set(exercises.map(exercise => exercise.slug));
for (const [slug, tip] of Object.entries(source("exercise-comparisons-ja"))) {
    assert(exerciseSlugs.has(slug), "Unknown comparison source " + slug);
    const targets = [...tip.matchAll(/\{([a-z0-9-]+)\}/g)].map(match => match[1]);
    assert.equal(new Set(targets).size, targets.length, "Duplicate comparison link on " + slug);
    for (const target of targets) {
        assert(target !== slug && exerciseSlugs.has(target), slug + " invalid comparison target " + target);
    }
}

for (const locale of locales) {
    const { code, outputDir, dir, defaultUnit, routePrefix, storefront } = locale;
    assert.equal(outputDir, code === "ja" ? "" : code);
    assert.equal(routePrefix, code === "ja" ? "/" : "/" + code + "/");
    assert.equal(defaultUnit, "kg");
    assert.equal(dir, ["ar", "ur", "he"].includes(code) ? "rtl" : "ltr");
    assert.equal(Intl.getCanonicalLocales(languageTag(code))[0], languageTag(code), "Invalid HTML language tag " + code);
    assert(/^[a-z]{2}$/.test(storefront));
    for (const asset of [appBadge(code), "app/qr/" + code + ".png"]) {
        assert(existsSync(join(ASSETS_ROOT, asset)), code + ": missing " + asset);
    }
    const dict = dictionary(code);
    if (dict) {
        for (const [name, template] of Object.entries(templates)) {
            const strings = name === "home" ? { ...dict.home, ...dict.features } : dict[name];
            validateText(code + "/" + name, strings, template);
        }
        validateText(code + "/interface", { ...dict.interface, ...dict.tools }, uiEnglish);
        for (const [key, template] of Object.entries(widgets)) validateText(code + "/" + key, dict[key], template);
        validatePolicy(code, dict["shiba-privacy-policy"]);
    } else if (region(code)) {
        const base = baseLanguage(code);
        assert(originalLanguages.has(base) && languageTag(base).split("-")[0] === languageTag(code).split("-")[0], "Unrelated region fallback");
        const override = region(code);
        for (const template of ["weightDescription", "repsDescription"]) assert(override.detail[template].includes("{name}"));
        for (const [key, value] of Object.entries(override.interface || {})) {
            assert(Object.hasOwn(uiEnglish, key), code + " unknown interface key " + key);
            assert.deepEqual(placeholders(value), placeholders(uiEnglish[key]), code + " invalid interface placeholder " + key);
        }
    } else if (code !== "en") {
        const policy = source("i18n/policies/" + code);
        validateText(code + "/shiba-privacy-policy", policy, templates["shiba-privacy-policy"]);
        validatePolicy(code, policy);
    }
    for (const key of ["searchLanguage", "originalPolicy", "updated", "official"]) {
        assert(labels(code)[key]?.trim(), "Missing " + code + ": " + key);
    }
    for (const page of pages) {
        const translation = localizeStaticPage(page, code);
        for (const key of ["heading", "title", "description"]) assert(translation[key]?.trim(), code + " missing " + page.file + " " + key);
    }
    const names = new Map();
    for (const exercise of exercises) {
        const name = getExerciseName(exercise, code).trim();
        assert(name && name !== exercise.slug, code + " missing localized name for " + exercise.slug);
        assert(!names.has(name), code + " ambiguous exercise name " + name + " (" + exercise.slug + ", " + names.get(name) + ")");
        names.set(name, exercise.slug);
    }
}
console.log("Validated " + locales.length + " locales, " + storeLocales.length + " App Store metadata codes and " + exercises.length + " exercise names per edition.");
