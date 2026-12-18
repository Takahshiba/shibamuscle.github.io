#!/usr/bin/env node
import assert from "node:assert/strict";
import { join } from "node:path";
import { loadExercises, readJson, SRC_ROOT } from "./source-data.mjs";
import { extractStandardsTabTable, extractTableRows, inferMeasurementKind } from "./exercise-metadata.mjs";

const notes = readJson(join(SRC_ROOT, "standards-notes.json"));
const exercises = loadExercises();
const signatures = new Map();
const kgPerPound = 0.45359237;
const pounds = (kg) => Math.round(kg / kgPerPound);
const range = (from, to, step) => Array.from({ length: (to - from) / step + 1 }, (_, i) => from + step * i);
const ages = range(15, 90, 5);
const axes = {
    kg: [range(50, 140, 5), range(40, 120, 5)],
    lb: [range(110, 310, 10), range(90, 260, 10)]
};
let panelCount = 0;
let rowCount = 0;
let missing = 0;
let weights = 0;
let records = 0;

function compare(kg, lb, weight, where) {
    // kg and lb were rounded independently in the source, each to its nearest integer.
    if (weight) assert(Math.abs(kg / kgPerPound - lb) <= 0.5 / kgPerPound + 0.5, `${where}: ${kg} kg / ${lb} lb`);
    else assert.equal(kg, lb, `${where}: reps must be independent of the display unit`);
}

function checkTiers(values, where) {
    for (let i = 1; i < values.length; i += 1) {
        assert(values[i] >= values[i - 1], `${where}: tiers out of order ${values}`);
    }
}

function checkRecords(exercise) {
    const source = exercise.sharedBlocks.records || "";
    const cards = [...source.matchAll(/<div class="record-card">([\s\S]*?)(?=<div class="record-card">|$)/g)];
    const titles = new Set();
    for (const [, card] of cards) {
        const title = card.match(/<p class="record-title">([^<]+)<\/p>/)?.[1];
        const value = card.match(/<p class="record-weight">([^<]+)<\/p>/)?.[1];
        const where = `${exercise.slug} · ${title}`;
        assert(title && !titles.has(title), `${where}: missing or repeated record title`);
        assert(value && /<a href="https:\/\/[^"]+"/.test(card), `${where}: record source or result missing`);
        titles.add(title);
        records += 1;
        if (!/\b(?:kg|lb)\b/.test(value)) {
            assert(/^[\d,]+ [a-z -]+$/i.test(value), `${where}: invalid repetition record`);
            continue;
        }
        const pair = value.replaceAll(",", "").match(/^(\d+(?:\.\d+)?) kg \((\d+(?:\.\d+)?) lb(?: (\d+(?:\.\d+)?) oz)?\)(?: added weight)?$/);
        assert(pair, `${where}: record must supply both units`);
        const [, kg, lb, oz] = pair;
        const precision = lb.split(".")[1]?.length ?? 0;
        // Preserve source rounding. Some federations truncate whole pounds
        // and some older Guinness results also include ounces.
        const error = Math.abs(Number(kg) / kgPerPound - (Number(lb) + Number(oz || 0) / 16));
        const limit = oz ? 1 / 16 : precision === 1 ? 0.05 : 10 ** -precision;
        assert(error <= limit, `${where}: inconsistent kg/lb result ${value}`);
    }
    assert.equal(cards.length, (source.match(/<p class="record-weight">/g) || []).length);
}

for (const exercise of exercises) {
    const { slug, variants } = exercise;
    checkRecords(exercise);
    const weight = inferMeasurementKind(exercise) === "weight";
    if (weight) weights += 1;
    const values = {};
    const averages = {};
    const missingData = notes.unconfirmed[slug];
    const read = (value, where) => {
        if (!weight && value === "< 1") return 0;
        assert(/^\d+$/.test(value), `${where}: expected unsigned ${weight ? "weight" : "repetitions"}, got ${value}`);
        return Number(value);
    };
    for (const unit of ["kg", "lb"]) {
        const { averageBlock, standardsBlock } = variants[unit];
        const name = `${slug} ${unit}`;
        const rows = extractTableRows(averageBlock);
        assert.deepEqual(rows.map(([tier]) => tier), ["基礎", "初級", "中級", "上級", "プロ"], name);
        averages[unit] = rows.map((row) => {
            assert.equal(row.length, 3, name);
            return row.slice(1).map((cell) => {
                if (weight) assert(cell.endsWith(` ${unit}`), `${name}: mixed units in average`);
                return read(weight ? cell.slice(0, -3) : cell, name);
            });
        });
        assert.equal((standardsBlock.match(/<table\b/g) || []).length, 4, name);
        values[unit] = {};
        for (const [sex, gender] of ["Male", "Female"].entries()) {
            const average = averages[unit].map((row) => row[sex]);
            checkTiers(average, name);
            for (const axis of ["bodyweight", "Age"]) {
                const id = `${gender}-By ${axis}`;
                const panel = `${name} ${id}`;
                const table = extractStandardsTabTable(standardsBlock, id);
                const data = extractTableRows(table);
                const converted = unit === "lb" && notes.converted[slug] === id;
                const dimensions = axis === "Age" ? ages : converted ? axes.kg[sex].map(pounds) : axes[unit][sex];
                assert.deepEqual(data.map(([key]) => Number(key)), dimensions, `${panel}: wrong or duplicate axis`);
                panelCount += 1;
                rowCount += data.length;
                values[unit][id] = data.map(([key, ...cells], index) => {
                    const where = `${panel} ${key}`;
                    assert.equal(cells.length, 5, where);
                    const levels = cells.map((value, tier) => {
                        if (missingData?.unit === unit && missingData.panel === id &&
                            missingData.axis === Number(key) && missingData.tiers.includes(tier)) {
                            assert.equal(value, "—", `${where}: unverified value must be marked unavailable`);
                            missing += 1;
                            return null;
                        }
                        return read(value, where);
                    });
                    checkTiers(levels.filter((n) => n !== null), where);
                    const adult = axis === "Age" && Number(key) >= 25 && Number(key) <= 40;
                    if (adult) assert.deepEqual(levels, average, `${where}: reference row and average differ`);
                    if (unit === "lb" && (axis === "Age" || converted)) {
                        const original = values.kg[id][index];
                        levels.forEach((value, i) => compare(original[i], value, weight, where));
                        if (converted && weight && !adult) assert.deepEqual(levels, original.map(pounds), where);
                    }
                    return levels;
                });
            }
        }
    }
    averages.kg.forEach((row, tier) => row.forEach((value, sex) => compare(value, averages.lb[tier][sex], weight, slug)));
    const signature = JSON.stringify(values);
    const same = signatures.get(signature);
    if (same) assert(notes.shared.some((pair) => pair.includes(slug) && pair.includes(same)), `${slug} duplicates ${same}`);
    signatures.set(signature, slug);
}
for (const [a, b] of notes.shared) {
    const bySlug = (slug) => exercises.find((exercise) => exercise.slug === slug);
    for (const unit of ["kg", "lb"]) {
        const body = (slug) => bySlug(slug).variants[unit].standardsBlock.match(/<tbody>[\s\S]*?<\/tbody>/g);
        assert.deepEqual(body(a), body(b), `Remove stale shared-data note for ${a} and ${b}`);
    }
}
assert.equal(missing, Object.values(notes.unconfirmed).reduce((n, entry) => n + entry.tiers.length, 0));
console.log(`Validated ${weights} weight and ${exercises.length - weights} rep exercises, ${panelCount} tables, ${rowCount} rows, ${records} record entries, ${missing} explicitly unavailable values.`);
