import { escapeHtml } from "./exercise-metadata.mjs";
import { renderAppStoreBadge, versionedFile } from "./site-template.mjs";
import { icon, interfaceCopy } from "./interface.mjs";

const japaneseStyles = ["styles.css", versionedFile("exercise-ja.css")];
export function exerciseStyles(locale) {
    return locale === "ja" ? japaneseStyles : ["styles.css"];
}

// A separate button, never a second action nested in an exercise link.
export function renderBookmark(locale) {
    const copy = interfaceCopy(locale);
    return `<button class="bookmark" type="button" aria-pressed="false" hidden
                data-save="${escapeHtml(copy.save)}" data-saved="${escapeHtml(copy.saved)}"
                data-added="${escapeHtml(copy.added)}" data-removed="${escapeHtml(copy.removed)}"
                data-error="${escapeHtml(copy.saveError)}">${icon("bookmark")}</button>`;
}

// The exercise dialog and the worked example use the same inputs and formula.
// Omit names and form submission so entries stay on this page.
export function renderEstimate(locale, unit = "kg", { example = false } = {}) {
    const copy = interfaceCopy(locale);
    const title = `<h2 id="estimate-title">${escapeHtml(copy.calc)}</h2>`;
    const units = `<div class="calc-units">
                        <button type="button" aria-pressed="true">kg</button>
                        <button type="button" aria-pressed="false">lb</button>
                    </div>`;
    return `<div class="estimate" id="estimate" hidden>
                <div class="estimate-head">
                    ${title}
                    ${example ? units : `<form method="dialog"><button class="close-dialog" aria-label="${escapeHtml(copy.close)}">${icon("close")}</button></form>`}
                </div>
                <div class="estimate-pair">
                    <label>${escapeHtml(copy.load)}
                        <span><input type="text" id="lift-load" inputmode="decimal" enterkeyhint="next" autocomplete="off" maxlength="12"
                            placeholder="60"${example ? ' value="60"' : ''} aria-describedby="load-warning"><b data-calc-unit>${unit}</b></span>
                    </label>
                    <span class="times" aria-hidden="true">×</span>
                    <label>${escapeHtml(copy.count)}
                        <span><input type="text" id="lift-count" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="4"
                            placeholder="5"${example ? ' value="5"' : ''} aria-describedby="count-warning"><b>1–12</b></span>
                    </label>
                </div>
                <p id="load-warning" class="calc-warning" role="alert" hidden>${escapeHtml(copy.invalidLoad)}</p>
                <p id="count-warning" class="calc-warning" role="alert" hidden>${escapeHtml(copy.repLimit)}</p>
                <div class="calc-result">
                    <label for="estimate-value">${escapeHtml(copy.oneRM)}</label>
                    <output id="estimate-value" for="lift-load lift-count" aria-live="polite" aria-atomic="true">—</output>
                </div>
                <p class="calc-note">${escapeHtml(copy.caution)}${example ? "" : ` <a href="methodology.html#estimate">${escapeHtml(copy.guide)}</a>`}</p>
                ${example ? "" : `<button type="button" class="button use-estimate" disabled>${escapeHtml(copy.compareResult)}${icon("arrow")}</button>`}${locale === "ja" ? `
                <div class="estimate-app">
                    <strong>推定1RMの変化を週ごとのグラフで確認</strong>
                    <small>iPhone向け・基本無料・登録不要</small>
                    ${renderAppStoreBadge(locale, example ? "methodology_result" : "exercise_result")}
                </div>` : ""}
            </div>`;
}
