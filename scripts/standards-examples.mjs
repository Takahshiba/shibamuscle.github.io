import { baseLanguage, dictionary, region, translationSources } from "./i18n.mjs";
import { questionSource } from "./exercise-questions.mjs";
import { join } from "node:path";
import { extractTableValue, inferEquipmentTags } from "./exercise-metadata.mjs";
import { CATALOG_PATH, EXERCISE_SRC_ROOT, SRC_ROOT, readJson } from "./source-data.mjs";

const seoPath = join(SRC_ROOT, "exercise-seo.json");
export const exerciseSeoCopy = readJson(seoPath);
const templatePath = join(SRC_ROOT, "standards-examples.json");
const comparisonsPath = join(SRC_ROOT, "exercise-comparisons-ja.json");
const templates = readJson(templatePath);
const comparisons = readJson(comparisonsPath);

export function exerciseContentSources(slug, unit, locale) {
    const sources = [join(EXERCISE_SRC_ROOT, slug + ".json"), CATALOG_PATH];
    if (exerciseSeoCopy[locale]) sources.push(seoPath);
    if (unit === "kg") {
        sources.push(templatePath);
        const questions = questionSource(slug, unit, locale);
        if (questions) sources.push(questions);
        if (locale === "ja" && comparisons[slug]) sources.push(comparisonsPath);
    }
    return [...sources, ...translationSources(locale, unit + "_" + slug + ".html")];
}

export function comparisonTip(slug, unit, locale) {
    return unit === "kg" && locale === "ja" ? comparisons[slug] || "" : "";
}

// Use the displayed intermediate row, never an interpolated value or the overall average.
export function standardExample(exercise, locale) {
    const kind = exercise.metadata.measurementKind === "reps" ? "reps"
        : inferEquipmentTags(exercise).includes("ダンベル") ? "dumbbell" : "weight";
    const template = (dictionary(locale)?.examples || region(locale)?.examples || templates[baseLanguage(locale)])?.[kind];
    if (!template || !template.includes("{male}") || !template.includes("{female}")) {
        throw new Error("Missing standards example for " + locale + " / " + kind);
    }
    const lookup = (sex) => {
        const value = extractTableValue(exercise, "kg", "standards", {
            tabId: sex + "-By bodyweight", row: "70", column: "中級"
        });
        if (!/^\d+$/.test(value)) throw new Error(exercise.slug + ": missing 70 kg standard for " + sex);
        return value;
    };
    return template.replace("{male}", lookup("Male")).replace("{female}", lookup("Female"));
}
