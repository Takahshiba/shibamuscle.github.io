import { join } from "node:path";
import { extractTableValue } from "./exercise-metadata.mjs";
import { SRC_ROOT, readJson } from "./source-data.mjs";

const source = join(SRC_ROOT, "exercise-questions-ja.json");
const questions = readJson(source);

export function questionSource(slug, unit, locale) {
    return locale === "ja" && unit === "kg" && Object.hasOwn(questions, slug) ? source : null;
}

export function exerciseQuestions(exercise, unit, locale) {
    if (!questionSource(exercise.slug, unit, locale)) return [];

    // Keep each example tied to the same sex, body weight and level as the visible table.
    function standard(token, sex, row, column) {
        const value = extractTableValue(exercise, unit, "standards", {
            tabId: (sex === "男性" ? "Male" : "Female") + "-By bodyweight",
            row,
            column
        });
        if (!/^\d+$/.test(value)) throw new Error(exercise.slug + ": missing standard for " + token);
        return value + (exercise.metadata.measurementKind === "reps" ? "回" : "kg");
    }

    return questions[exercise.slug].map(({ question, answer }) => {
        const text = answer.replace(/\{(男性|女性):(\d+):([^{}]+)\}/g, standard);
        if (!question || !text || /[{}]/.test(question + text)) {
            throw new Error(exercise.slug + ": invalid question or answer template");
        }
        return { question, answer: text };
    });
}
