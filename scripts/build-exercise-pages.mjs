#!/usr/bin/env node

import { baseLanguage, dictionary, labels as localeLabels, languageTag } from "./i18n.mjs";
import { comparisonTip, exerciseContentSources, standardExample } from "./standards-examples.mjs";
import { inferEquipmentTags } from "./exercise-metadata.mjs";
import { icon, interfaceCopy, rowCopy } from "./interface.mjs";
import { exerciseQuestions } from "./exercise-questions.mjs";
import { exerciseStyles, renderBookmark, renderEstimate } from "./training-tools.mjs";
import { writeExerciseHtml } from "./build-html.mjs";
import { join } from "node:path";

import {
    escapeAttribute,
    escapeHtml,
    NO_VIGNETTE,
    imageSizeAttributes,
    renderAdSlot,
    renderAppStoreBadge,
    renderBreadcrumb,
    renderDocument,
    renderExerciseLibrary,
    renderStaticFooter,
    renderStaticHeader,
    versionedFile
} from "./site-template.mjs";
import {
    absoluteUrlForFile,
    assetHref,
    buildExerciseDescription,
    buildExerciseSeo,
    buildExerciseSummary,
    buildOutputPath,
    getCategoryLabel,
    getExerciseName,
    getGeneratedLocales,
    getLocaleConfig,
    getLocalizedMuscleGroups,
    getMeasurementCopy,
    getRelatedTags,
    getUiText,
    localizeExerciseHtml
} from "./localization.mjs";
import {
    EXERCISE_SRC_ROOT,
    SRC_ROOT,
    readJson,
    ensureDirectory,
    getSourceCreatedIso,
    getSourceLastmodIso,
    loadCatalog,
    loadExercises,
    loadSlugAliases
} from "./source-data.mjs";

const catalog = loadCatalog();
const home = readJson(join(SRC_ROOT, "pages/home.json"));
const analysisPreview = versionedFile("assets/" + home.appImages.analytics);
const exercises = loadExercises();
const standardNotes = readJson(join(SRC_ROOT, "standards-notes.json"));
const stills = new Map(readJson(join(SRC_ROOT, "exercise-thumb-map.json")).map((entry) => [entry.slug, entry.output]));
const recordLabels = readJson(join(SRC_ROOT, "record-labels.json"));
for (const { code } of getGeneratedLocales()) {
    const fields = dictionary(code)?.records;
    if (fields) {
        const keys = ["powerlifting", "iwf", "strongman", "guinness"];
        recordLabels[code] = { fields, info: Object.fromEntries(
            Object.keys(recordLabels.de.info).map((text, i) => [text, fields[keys[i]]])
        ) };
    } else if (baseLanguage(code) !== code) {
        recordLabels[code] = recordLabels[baseLanguage(code)];
    }
}
const slugAliases = loadSlugAliases();
const exerciseBySlug = new Map(exercises.map((exercise) => [exercise.slug, exercise]));
const locales = getGeneratedLocales();
const SITE_ORIGIN = "https://shibamuscle.com";
const INDEXABLE_ROBOTS = "index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1";
if (!locales.length) throw new Error("No matching locales");

let generatedPages = 0;

for (const locale of locales) {
    if (locale.outputDir) {
        ensureDirectory(join(process.cwd(), locale.outputDir));
    }

    console.log(`Generating exercise pages for ${locale.code}...`);

    for (const exercise of exercises) {
        for (const [unit, variant] of Object.entries(exercise.variants)) {
            const html = renderExercisePage(exercise, catalog, unit, variant, locale.code);
            writeExerciseHtml(buildOutputPath(variant.file, locale.code), html);
            generatedPages += 1;

            if (generatedPages % 500 === 0) {
                console.log(`Generated ${generatedPages} exercise pages...`);
            }
        }
    }

    for (const [legacySlug, canonicalSlug] of Object.entries(slugAliases)) {
        const exercise = exerciseBySlug.get(canonicalSlug);
        if (!exercise) {
            throw new Error(`Legacy slug ${legacySlug} points to missing canonical exercise ${canonicalSlug}`);
        }

        for (const unit of Object.keys(exercise.variants)) {
            const aliasFile = `${unit}_${legacySlug}.html`;
            const html = renderLegacyExerciseAliasPage(exercise, legacySlug, unit, aliasFile, locale.code);
            writeExerciseHtml(buildOutputPath(aliasFile, locale.code), html);
            generatedPages += 1;
        }
    }
}

console.log(`Generated ${generatedPages} localized exercise pages from src/.`);

function renderExercisePage(exercise, catalogData, unit, variant, locale) {
    const name = getExerciseName(exercise, locale);
    const questions = exerciseQuestions(exercise, unit, locale);
    const copy = interfaceCopy(locale);
    const currentFile = variant.file;
    const canonicalFile = `kg_${exercise.slug}.html`;
    const isIndexableUnit = unit === "kg";
    const currentCategory = catalogData.sections.find((section) => section.id === exercise.categoryId);
    const measurementKind = exercise.metadata?.measurementKind || "weight";
    const { title, description: seoDescription } = buildExerciseSeo(exercise, measurementKind, unit, locale);
    const categoryLabel = getCategoryLabel(currentCategory || exercise.categoryId, locale);
    const summary = buildExerciseSummary(exercise, currentCategory, measurementKind, locale);
    const description = buildExerciseDescription(exercise, currentCategory, measurementKind, locale);
    const datePublished = getExerciseDatePublished(exercise);
    const dateModified = getSourceLastmodIso(exerciseContentSources(exercise.slug, unit, locale));
    const canonicalUrl = absoluteUrlForFile(canonicalFile, locale);
    const relatedTags = getRelatedTags(exercise, exercise.categoryId, locale);
    const primaryMuscles = getLocalizedPrimaryMuscles(exercise, locale);
    const homeUrl = absoluteUrlForFile("index.html", locale);
    const breadcrumbs = [
        { label: getUiText(locale, "home"), href: homeUrl },
        { label: getUiText(locale, "exerciseLibrary"), href: `exercises.html#${exercise.categoryId || "whole-body-section"}`, skipVignette: isIndexableUnit },
        { label: name }
    ];
    const postMusclesAdSlotHtml = isIndexableUnit ? renderAdSlot("after-muscles", locale) : "";
    const postDetailsAdSlotHtml = isIndexableUnit ? renderAdSlot("after-details", locale) : "";
    const preFooterAdSlotHtml = isIndexableUnit ? renderAdSlot("before-footer", locale) : "";
    const kgSwitchAttributes = unit === "kg" ? ' class="active" aria-current="page"' + NO_VIGNETTE : "";
    const lbSwitchAttributes = unit === "lb" ? ' class="active" aria-current="page"' : ' rel="nofollow"' + NO_VIGNETTE;
    const unitSwitchHtml = `<div class="toggle-buttons">
                <a href="kg_${exercise.slug}.html"${kgSwitchAttributes}>kg</a>
                <a href="lb_${exercise.slug}.html"${lbSwitchAttributes}>lb</a>
            </div>`;
    const body = `${renderStaticHeader({ pageType: "exercise", file: currentFile, locale })}

    <hr class="top-divider">

    <main class="page-main" id="main"
        data-exercise-slug="${escapeAttribute(exercise.slug)}"
        data-return-results="${escapeAttribute(copy.returnResults)}"
        data-return-library="${escapeAttribute(copy.returnLibrary)}"
        data-category-id="${escapeAttribute(exercise.categoryId)}"
        data-category-label="${escapeAttribute(categoryLabel)}"
        data-measurement-kind="${escapeAttribute(measurementKind)}"
        data-unit="${unit}"
        data-row-copy="${escapeAttribute(rowCopy(locale))}"
        data-summary="${escapeAttribute(summary)}"
        data-description="${escapeAttribute(description)}"
        data-primary-muscles="${escapeAttribute(primaryMuscles.join(" | "))}"
        data-related-tags="${escapeAttribute(relatedTags.join(" | "))}">
${renderBreadcrumb(breadcrumbs, locale)}
    <div class="container exercise-overview">
${renderHero(exercise, locale)}
${renderLocalizedExerciseBlock(variant.averageBlock, { exercise, unit, locale, block: "average", unitSwitchHtml, questions })}
    </div>
${measurementKind === "weight" ? `    <dialog class="estimate-dialog" aria-labelledby="estimate-title">${renderEstimate(locale, unit)}</dialog>` : ""}
${renderLocalizedExerciseBlock(variant.standardsBlock, { exercise, unit, locale, block: "standards" })}
${postMusclesAdSlotHtml}
${renderQuestions(name, questions)}${renderAppAnalysisCta(locale, name, measurementKind)}
${exercise.sharedBlocks.records ? renderLocalizedExerciseBlock(exercise.sharedBlocks.records, { exercise, unit, locale, block: "records" }) : ""}
${exercise.sharedBlocks.about ? renderLocalizedExerciseBlock(exercise.sharedBlocks.about, { exercise, unit, locale, block: "about" }) : ""}
${renderExerciseLibrary(catalogData, {
        unit,
        locale,
        sectionIds: [exercise.categoryId],
        excludeSlugs: [exercise.slug],
        cardLimit: 12,
        middleAd: postDetailsAdSlotHtml,
        skipVignette: isIndexableUnit,
        titleText: copy.related.replace("{part}", categoryLabel),
        currentSlug: exercise.slug,
        viewAllHref: `exercises.html#${exercise.categoryId || "whole-body-section"}`,
        viewAllText: copy.allRelated.replace("{part}", categoryLabel)
    })}
${preFooterAdSlotHtml}
    </main>

${renderStaticFooter(currentFile, locale)}
`;

    return renderDocument({
        title,
        stylesheets: exerciseStyles(locale),
        body,
        locale,
        seo: {
            file: currentFile,
            canonicalFile,
            description: seoDescription,
            ogImage: `https://shibamuscle.com/assets/og/exercises/${exercise.slug}.jpg`,
            ogImageAlt: summary,
            includeAlternates: isIndexableUnit,
            robots: isIndexableUnit ? INDEXABLE_ROBOTS : "noindex,follow,noarchive",
            type: "article",
            twitterCard: "summary_large_image",
            appleAppId: isIndexableUnit ? "6785443075" : "",
            webPageType: "ItemPage",
            preloadImages: isIndexableUnit ? [assetHref(exercise.image.src, locale)] : [],
            articlePublishedTime: isIndexableUnit ? datePublished : null,
            articleModifiedTime: isIndexableUnit ? dateModified : null,
            articleSection: isIndexableUnit ? categoryLabel : null,
            articleTags: isIndexableUnit ? relatedTags : [],
            breadcrumbs,
            mainEntity: isIndexableUnit ? [
                { "@id": `${canonicalUrl}#article` },
                { "@id": `${canonicalUrl}#dataset` },
                { "@id": `${canonicalUrl}#exercise` }
            ] : null,
            datePublished: isIndexableUnit ? datePublished : null,
            dateModified,
            structuredData: buildExerciseStructuredData({
                exercise,
                unit,
                locale,
                canonicalFile,
                title,
                datePublished,
                dateModified,
                description,
                seoDescription,
                summary,
                categoryLabel,
                measurementKind,
                relatedTags,
                primaryMuscles
            })
        },
        ads: isIndexableUnit,
        // Keep exercise names and data free of ad-intent links, chips and anchors.
        bodyClass: isIndexableUnit ? "exercise-page google-anno-skip" : "exercise-page",
        generatedComment: "<!-- Generated by scripts/build-exercise-pages.mjs. Edit src/exercises/*.json and src/catalog.json instead of editing this file directly. -->"
    });
}

function renderLegacyExerciseAliasPage(exercise, legacySlug, unit, aliasFile, locale) {
    const name = getExerciseName(exercise, locale);
    const targetFile = `${unit}_${exercise.slug}.html`;
    const canonicalFile = `kg_${exercise.slug}.html`;
    const copy = getLegacyAliasCopy(locale, name);
    const breadcrumbs = [
        { label: getUiText(locale, "home"), href: absoluteUrlForFile("index.html", locale) },
        { label: name, href: targetFile }
    ];
    const body = `${renderStaticHeader({ pageType: "content", file: targetFile, locale })}

    <hr class="top-divider">
    <main class="page-main" id="main" data-legacy-exercise-slug="${escapeAttribute(legacySlug)}" data-canonical-exercise-slug="${escapeAttribute(exercise.slug)}">
${renderBreadcrumb(breadcrumbs, locale)}
        <section class="container content-shell legacy-exercise-alias">
            <div class="content-intro">
                <h1>${escapeHtml(copy.heading)}</h1>
                <p>${escapeHtml(copy.message)}</p>
                <p><a href="${escapeAttribute(targetFile)}">${escapeHtml(copy.link)}</a></p>
            </div>
        </section>
    </main>

${renderStaticFooter(targetFile, locale)}
`;

    return renderDocument({
        title: copy.title,
        stylesheets: ["styles.css"],
        body,
        locale,
        seo: {
            file: aliasFile,
            canonicalFile,
            redirectTo: targetFile,
            description: copy.description,
            ogImage: `${SITE_ORIGIN}/assets/og/exercises/${exercise.slug}.jpg`,
            ogImageAlt: name,
            includeAlternates: false,
            robots: "noindex,follow,noarchive",
            type: "website",
            twitterCard: "summary_large_image"
        },
        enableAds: false,
        bodyClass: "content-page legacy-exercise-alias-page",
        generatedComment: "<!-- Generated legacy exercise URL alias. Edit src/slug-aliases.json instead of editing this file directly. -->"
    });
}

function getLegacyAliasCopy(locale, name) {
    const copy = {
        ja: {
            heading: "ページを移動しました",
            message: `${name}の詳細ページは新しいURLで公開しています。自動的に移動します。`,
            link: "新しいページを開く"
        },
        ko: {
            heading: "페이지가 이동되었습니다",
            message: `${name} 상세 페이지는 새 URL에서 제공됩니다. 자동으로 이동합니다.`,
            link: "새 페이지 열기"
        },
        "zh-hant": {
            heading: "頁面已移動",
            message: `${name}的詳細頁面已移至新網址，系統將自動前往。`,
            link: "開啟新頁面"
        },
        "zh-hans": {
            heading: "页面已移动",
            message: `${name}的详细页面已移至新网址，系统将自动前往。`,
            link: "打开新页面"
        },
        es: {
            heading: "La página se ha trasladado",
            message: `La página de ${name} está disponible en una URL nueva. Te redirigiremos automáticamente.`,
            link: "Abrir la página nueva"
        },
        fr: {
            heading: "La page a été déplacée",
            message: `La page de ${name} est disponible à une nouvelle adresse. Redirection automatique en cours.`,
            link: "Ouvrir la nouvelle page"
        },
        de: {
            heading: "Die Seite wurde verschoben",
            message: `Die Detailseite für ${name} ist unter einer neuen URL verfügbar. Du wirst automatisch weitergeleitet.`,
            link: "Neue Seite öffnen"
        },
        id: {
            heading: "Halaman telah dipindahkan",
            message: `Halaman detail ${name} tersedia di URL baru. Anda akan dialihkan secara otomatis.`,
            link: "Buka halaman baru"
        },
        "pt-br": {
            heading: "Esta página foi movida",
            message: `A página de detalhes de ${name} está disponível em uma nova URL. Você será redirecionado automaticamente.`,
            link: "Abrir a nova página"
        },
        en: {
            heading: "This page has moved",
            message: `The ${name} detail page now has a new URL. You will be redirected automatically.`,
            link: "Open the new page"
        }
    };
    const nav = dictionary(locale)?.nav;
    const localized = nav ? { heading: nav.moved, message: nav.loading.replace("{name}", () => name), link: nav.newPage }
        : copy[baseLanguage(locale)];

    return {
        ...localized,
        title: `${localized.heading} | Shiba Muscle`,
        description: localized.message
    };
}

function buildExerciseStructuredData({ exercise, unit, locale, canonicalFile, title, datePublished, dateModified, description, seoDescription, summary, categoryLabel, measurementKind, relatedTags, primaryMuscles }) {
    const weightUnit = measurementKind === "weight" ? ` (${unit})` : "";
    if (unit !== "kg") {
        return [];
    }

    const canonicalUrl = absoluteUrlForFile(canonicalFile, locale);
    const dataCatalogId = `${canonicalUrl}#exercise-data-catalog`;
    const dataCatalogUrl = `${canonicalUrl}#other-workouts`;
    const name = getExerciseName(exercise, locale);
    const measurementCopy = getMeasurementCopy(measurementKind, locale);
    const exerciseTermId = `${canonicalUrl}#exercise`;
    const imageUrl = absoluteAssetUrl(exercise.image.src);
    const ogImageUrl = `${SITE_ORIGIN}/assets/og/exercises/${exercise.slug}.jpg`;
    const publisher = { "@id": `${SITE_ORIGIN}/#organization` };
    const publishingPrinciplesUrl = absoluteUrlForFile("methodology.html", locale);
    const licenseUrl = absoluteUrlForFile("data-terms.html", locale);
    const keywordText = relatedTags.join(", ");
    const datasetId = `${canonicalUrl}#dataset`;
    const muscleMentions = primaryMuscles.map((muscle) => ({
        "@type": "AnatomicalStructure",
        name: muscle
    }));

    return [
        {
            "@type": "DefinedTerm",
            "@id": exerciseTermId,
            name,
            description: summary || description || seoDescription,
            termCode: exercise.slug,
            inDefinedTermSet: {
                "@type": "DefinedTermSet",
                name: categoryLabel,
                url: `${canonicalUrl}#${exercise.categoryId || "whole-body-section"}`
            }
        },
        {
            "@type": "Article",
            "@id": `${canonicalUrl}#article`,
            headline: title.replace(/\s*\|\s*Shiba Muscle$/, ""),
            name,
            description: seoDescription,
            url: canonicalUrl,
            inLanguage: languageTag(locale),
            datePublished,
            dateModified,
            image: [ogImageUrl, imageUrl],
            mainEntityOfPage: { "@id": `${canonicalUrl}#webpage` },
            articleSection: categoryLabel,
            keywords: keywordText,
            about: { "@id": exerciseTermId },
            mentions: muscleMentions,
            author: publisher,
            publisher,
            publishingPrinciples: publishingPrinciplesUrl,
            isAccessibleForFree: true
        },
        {
            "@type": "DataCatalog",
            "@id": dataCatalogId,
            name: getExerciseDataCatalogName(locale),
            description: getExerciseDataCatalogDescription(locale),
            url: dataCatalogUrl,
            inLanguage: languageTag(locale),
            publisher,
            dataset: { "@id": datasetId },
            publishingPrinciples: publishingPrinciplesUrl
        },
        {
            "@type": "Dataset",
            "@id": datasetId,
            identifier: datasetId,
            name: `${name} ${measurementCopy.averageLabel} / ${measurementCopy.standardsLabel}${weightUnit}`,
            description: seoDescription,
            url: canonicalUrl,
            inLanguage: languageTag(locale),
            datePublished,
            dateModified,
            image: ogImageUrl,
            keywords: relatedTags,
            about: { "@id": exerciseTermId },
            creator: publisher,
            publisher,
            publishingPrinciples: publishingPrinciplesUrl,
            license: licenseUrl,
            includedInDataCatalog: { "@id": dataCatalogId },
            isAccessibleForFree: true,
            variableMeasured: [
                `${measurementCopy.averageLabel}${weightUnit}`,
                `${measurementCopy.standardsLabel}${weightUnit}`,
                measurementCopy.detailLabel,
                ...primaryMuscles
            ],
            measurementTechnique: getDatasetMeasurementTechnique(measurementKind, locale)
        }
    ];
}

function getDatasetMeasurementTechnique(measurementKind, locale) {
    const dict = dictionary(locale);
    if (dict) return [dict.interface[measurementKind], dict.interface.standards].join(" · ");
    locale = baseLanguage(locale);
    const techniques = {
        ja: {
            reps: "性別、体重、年齢別の平均レップ数と基準レップ数の表です。",
            weight: "性別、体重、年齢別の平均重量と筋力基準の表です。"
        },
        ko: {
            reps: "성별, 체중, 나이별 평균 반복 횟수와 기준 반복 횟수 표입니다.",
            weight: "성별, 체중, 나이별 평균 중량과 근력 기준 표입니다."
        },
        "zh-hant": {
            reps: "依性別、體重與年齡整理的平均次數與標準次數表。",
            weight: "依性別、體重與年齡整理的平均重量與肌力標準表。"
        },
        "zh-hans": {
            reps: "按性别、体重和年龄整理的平均次数与标准次数表。",
            weight: "按性别、体重和年龄整理的平均重量与力量标准表。"
        },
        es: {
            reps: "Tablas de repeticiones medias y estándares de repeticiones por sexo, peso corporal y edad.",
            weight: "Tablas de peso medio y estándares de fuerza por sexo, peso corporal y edad."
        },
        fr: {
            reps: "Tableaux de répétitions moyennes et de standards de répétitions par sexe, poids corporel et âge.",
            weight: "Tableaux de poids moyen et de standards de force par sexe, poids corporel et âge."
        },
        de: {
            reps: "Tabellen zu durchschnittlichen Wiederholungen und Wiederholungsstandards nach Geschlecht, Körpergewicht und Alter.",
            weight: "Tabellen zu Durchschnittsgewicht und Kraftstandards nach Geschlecht, Körpergewicht und Alter."
        },
        id: {
            reps: "Tabel repetisi rata-rata dan standar repetisi berdasarkan jenis kelamin, berat badan, dan usia.",
            weight: "Tabel berat rata-rata dan standar kekuatan berdasarkan jenis kelamin, berat badan, dan usia."
        },
        "pt-br": {
            reps: "Tabelas de repetições médias e padrões de repetições por sexo, peso corporal e idade.",
            weight: "Tabelas de carga média e padrões de força por sexo, peso corporal e idade."
        },
        en: {
            reps: "Average rep and rep standard tables by sex, bodyweight, and age.",
            weight: "Average load and strength standard tables by sex, bodyweight, and age."
        }
    };
    const kind = measurementKind === "reps" ? "reps" : "weight";

    return techniques[locale]?.[kind] || techniques.en[kind];
}

function getExerciseDataCatalogName(locale) {
    if (dictionary(locale)) return "Shiba Muscle · " + dictionary(locale).detail.strength;
    locale = baseLanguage(locale);
    const names = {
        ja: "Shiba Muscle 筋力基準データ",
        ko: "Shiba Muscle 근력 기준 데이터",
        "zh-hant": "Shiba Muscle 肌力標準資料",
        "zh-hans": "Shiba Muscle 力量标准数据",
        es: "Datos de estándares de fuerza de Shiba Muscle",
        fr: "Données de standards de force Shiba Muscle",
        de: "Shiba Muscle Kraftstandard-Daten",
        id: "Data standar kekuatan Shiba Muscle",
        "pt-br": "Dados de padrões de força do Shiba Muscle",
        en: "Shiba Muscle Strength Standards Data"
    };

    return names[locale] || names.en;
}

function getExerciseDataCatalogDescription(locale) {
    if (dictionary(locale)) return dictionary(locale).exercises.description;
    locale = baseLanguage(locale);
    const descriptions = {
        ja: "種目別の平均重量、基準重量、体重別・年齢別の筋力基準をまとめたShiba Muscleのデータカタログです。",
        ko: "운동별 평균 중량, 기준 중량, 체중 및 나이별 근력 기준을 모은 Shiba Muscle 데이터 카탈로그입니다.",
        "zh-hant": "Shiba Muscle 的資料目錄，彙整各動作平均重量、標準重量，以及依體重與年齡區分的肌力標準。",
        "zh-hans": "Shiba Muscle 的数据目录，汇总各动作平均重量、标准重量，以及按体重和年龄划分的力量标准。",
        es: "Catálogo de datos de Shiba Muscle con pesos medios, estándares de fuerza y tablas por peso corporal y edad para cada ejercicio.",
        fr: "Catalogue de données Shiba Muscle avec charges moyennes, standards de force et tableaux par poids corporel et âge pour chaque exercice.",
        de: "Shiba Muscle Datenkatalog mit Durchschnittsgewichten, Kraftstandards sowie Tabellen nach Körpergewicht und Alter für jede Übung.",
        id: "Katalog data Shiba Muscle berisi rata-rata beban, standar kekuatan, serta tabel berdasarkan berat badan dan usia untuk setiap latihan.",
        "pt-br": "Catálogo de dados do Shiba Muscle com cargas médias, padrões de força e tabelas por peso corporal e idade para cada exercício.",
        en: "Shiba Muscle data catalog covering average loads, strength standards, and bodyweight and age tables for each exercise."
    };

    return descriptions[locale] || descriptions.en;
}

function getExerciseDatePublished(exercise) {
    return getSourceCreatedIso(join(EXERCISE_SRC_ROOT, `${exercise.slug}.json`));
}

function absoluteAssetUrl(file) {
    if (/^https?:\/\//i.test(file || "")) {
        return file;
    }

    return `${SITE_ORIGIN}/assets/${String(file || "").replace(/^\.?\/?assets\//, "")}`;
}

function addTableHeaders(html) {
    return html
        .replace(/<thead>([\s\S]*?)<\/thead>/g, (head) => head.replaceAll("<th>", '<th scope="col">'))
        .replace(/<tbody>([\s\S]*?)<\/tbody>/g, (body) =>
            body.replace(/(<tr>\s*)<t[hd]>([^<]*)<\/t[hd]>/g, '$1<th scope="row">$2</th>'));
}

function measurementInfo(exercise, locale) {
    const copy = interfaceCopy(locale);
    const tags = inferEquipmentTags(exercise);
    const weight = exercise.metadata.measurementKind === "weight";
    const dumbbell = weight && tags.includes("ダンベル");
    const machine = weight && tags.some((tag) => ["マシン", "ケーブル", "スミスマシン"].includes(tag));
    const extra = dumbbell ? `<b>${escapeHtml(copy.dumbbell)}</b> · ` : "";
    return {
        headline: extra + escapeHtml(weight ? copy.strength : copy.perSet),
        note: escapeHtml(machine ? copy.machine : copy.estimate)
    };
}

function renderComparisonTip(slug, unit, locale) {
    const tip = comparisonTip(slug, unit, locale);
    if (!tip) return "";
    const text = escapeHtml(tip).replace(/\{([a-z0-9-]+)\}/g, (_, target) => {
        const linked = exerciseBySlug.get(target);
        if (!linked || target === slug) throw new Error(`${slug}: invalid comparison link to ${target}`);
        return `<a href="${escapeAttribute(linked.variants[unit].file)}"${NO_VIGNETTE}>${escapeHtml(getExerciseName(linked, locale))}</a>`;
    });
    if (/[{}]/.test(text)) throw new Error(slug + ": unresolved comparison link");
    return `<p class="data-source-note">${text}</p>`;
}

function renderLocalizedExerciseBlock(html, options) {
    const { locale, unit, exercise, block } = options;
    const copy = interfaceCopy(locale);
    const reps = exercise.metadata.measurementKind === "reps";
    const { headline, note } = measurementInfo(exercise, locale);
    const shared = standardNotes.shared.find((pair) => pair.includes(exercise.slug));
    const sibling = shared?.find((slug) => slug !== exercise.slug);
    let content = localizeExerciseHtml(html, options);
    if (block === "average") {
        const example = unit === "kg" ? `<span class="example">${escapeHtml(standardExample(exercise, locale))} </span>` : "";
        const comparison = renderComparisonTip(exercise.slug, unit, locale);
        const jump = options.questions.length ? ' · <a href="#questions">よくある質問</a>' : "";
        const sharedNote = sibling ? `<p class="data-source-note">${escapeHtml(copy.sharedValues.replace("{other}", getExerciseName(exerciseBySlug.get(sibling), locale)))}</p>` : "";
        content = content
            .replace('<div class="container">', '<div class="summary-table">')
            .replace(/<img class="gender-icon"[^>]*\/(male|female)-icon\.webp"[^>]*>/gi,
                (_, gender) => escapeHtml(getUiText(locale, gender.toLowerCase())))
            .replace(/<h2 class="section-title">[\s\S]*?<\/h2>/, `<div class="reading-title">
            <h2 class="section-title" id="compare-title">${escapeHtml(reps ? copy.repGuide : copy.weightGuide)}</h2>
            ${options.unitSwitchHtml}
        </div>
        <div class="reading-note">
            <p class="headline-note">${headline}</p>
            ${reps ? "" : `<a class="estimate-trigger" href="methodology.html#estimate"${unit === "kg" ? NO_VIGNETTE : ""}>${icon("calculator")}${escapeHtml(copy.calc)}</a>`}
        </div>
        <div class="compare-tabs" role="group" aria-labelledby="compare-title" hidden>
            <button type="button" data-view="average" aria-pressed="true">${escapeHtml(copy.average)}</button>
            <button type="button" data-view="By bodyweight" aria-pressed="false">${escapeHtml(copy.bodyweight)}</button>
            <button type="button" data-view="By Age" aria-pressed="false">${escapeHtml(copy.age)}</button>
        </div>
        <div class="compare-picker" hidden>
            <label for="compare-row"></label>
            <div class="stepper">
                <button type="button" data-offset="-1" aria-label="${escapeAttribute(copy.decrease)}">${icon("previous")}</button>
                <select id="compare-row"></select>
                <button type="button" data-offset="1" aria-label="${escapeAttribute(copy.increase)}">${icon("next")}</button>
            </div>
        </div>`)
            .replace(/<p class="average-section-note">[\s\S]*?<\/p>/, `<p class="avg-note">${example}${note} <a href="methodology.html">${escapeHtml(copy.guide)}</a>${jump}</p>${comparison}${sharedNote}`);
    }
    if (block === "standards") {
        const missing = standardNotes.unconfirmed[exercise.slug];
        // Retain the original cells. Replace the controls and add an explicit axis
        // and unit, even when only the bodyweight column uses a weight unit.
        content = content
            .replace(/(<h2 class="section-title">)[\s\S]*?<\/h2>/, `$1${escapeHtml(copy.standards)}</h2>`)
            .replace(/(<li\b[^>]*data-tab="([^"]+)"[^>]*>)\s*<a\b[^>]*>([\s\S]*?)<\/a>\s*<\/li>/gi,
                (_, start, key, label) => {
                    const text = /^(Male|Female)$/.test(key) ? escapeHtml(getUiText(locale, key.toLowerCase())) : label.trim();
                    const selected = start.includes("is-active");
                    return `${start}<button type="button" aria-pressed="${selected}">${text}</button></li>`;
                })
            .replace(/(<div class="tab[^"]*" id="((Male|Female)-By (bodyweight|Age))">[\s\S]*?)<h4 class="subtitle-standards">[\s\S]*?<\/h4>([\s\S]*?<thead>\s*<tr>\s*)<th>[^<]+<\/th>/g,
                (_, start, id, gender, axis, beforeHeader) => {
                    const mass = axis === "bodyweight";
                    const axisLabel = escapeHtml(mass ? copy.bodyweight : copy.age);
                    const sex = escapeHtml(getUiText(locale, gender.toLowerCase()));
                    const qualifier = reps ? copy.perSet : `1RM (${unit})`;
                    const warning = missing?.unit === unit && missing.panel === id ? copy.missingValues
                        : unit === "lb" && standardNotes.converted[exercise.slug] === id ? copy.converted : "";
                    const metric = locale === "ja" ? `${axisLabel}別の${reps ? "回数（1セット）" : "基準重量（" + unit + "）"}` : `${axisLabel} · ${escapeHtml(qualifier)}`;
                    const caption = `<h3 class="subtitle-standards"><span class="sr-only">${sex} · </span>${metric}</h3>`;
                    const text = warning ? `<p class="data-source-note">${escapeHtml(warning)}</p>` : "";
                    const label = mass ? `${axisLabel}<small class="head-unit"> ${unit}</small>` : axisLabel;
                    return `${start}${caption}${text}${beforeHeader}<th>${label}</th>`;
                })
            .replace(/<p class="average-section-note">[\s\S]*?<\/p>/, `<p class="average-section-note">${headline}</p>`);
    }
    if (block === "about") {
        content = content.replace(/(<h2 class="section-title" id="about-table">)[\s\S]*?<\/h2>/, `$1${escapeHtml(copy.levels)}</h2>`);
    }
    if (block === "records") {
        const title = exercise.slug === "dumbbell-bench-press" ? copy.inclineRecord : copy.records;
        content = localizeRecordDetails(content, locale, exercise).replace(/<h2 class="section-title">.*?<\/h2>/, `<h2 class="section-title">${escapeHtml(title)}</h2>`);
    }
    if (block === "standards") {
        content = content.trim()
            .replace('<div class="container">', '<section class="container reference-section" id="reference-standards">')
            .replace(/<\/div>$/, "</section>");
    } else if (block !== "average") {
        content = content.trim()
            .replace(/<div class="container">\s*(<h2\b[^>]*>[\s\S]*?<\/h2>)/, `<div class="container reference-section">
        <details class="exercise-disclosure" id="reference-${block}">
            <summary>$1</summary>`)
            .replace(/<\/div>$/, '    </details>\n    </div>');
        if (!content.includes('class="exercise-disclosure"')) throw new Error(`Missing heading in ${block} / ${exercise.slug} / ${locale}`);
    }
    return normalizeTargetBlankRel(normalizeContentImageLoading(addTableHeaders(content))).trim().replace(/[ \t]+$/gm, "");
}

// Preserve the event's original title in the tooltip. On translated pages,
// use the exercise name from the catalogue and the event's actual category.
function recordTitle(title, exercise, locale) {
    const labels = recordLabels[locale];
    if (labels?.titles?.[title]) return labels.titles[title];
    const f = labels?.fields;
    const incline = title.includes("Incline Dumbbell Bench Press");
    if (!f) return incline ? `${title} · ${interfaceCopy(locale).dumbbell}` : "";
    const gender = /Women's|Female/.test(title) ? getUiText(locale, "female")
        : /Men's|Male/.test(title) ? getUiText(locale, "male") : "";
    const name = incline ? f.incline
        : title.includes("Tricep Dip") ? f.dips
        : title.includes("Single Leg") ? f.leg
        : getExerciseName(exercise, locale);
    const parts = [name, gender, title.match(/\((\+?\d+ kg)\)/)?.[1]];
    if (incline) parts.push(interfaceCopy(locale).dumbbell);
    if (title.includes("Powerlifting")) parts.push("Powerlifting");
    if (title.includes("SS)")) parts.push("SS");
    for (const [term, key] of [
        ["Raw", "raw"], ["Sumo Deadlift", "sumo"], ["Unlimited", "unlimited"], ["Multi-ply", "multi"],
        ["Strongman", "strong"], ["Strongwoman", "woman"], ["Video", "video"], ["Chest-to-Ground", "chest"],
        ["Nose-to-Ground", "nose"], ["(One Arm)", "arm"], ["Own Bodyweight", "own"], ["Consecutive", "series"],
        ["Weighted", "added"]
    ]) {
        if (title.includes(term)) parts.push(f[key]);
    }
    if (/Most Weight|Heaviest Deadlift in/.test(title)) parts.push(f.total);
    const duration = title.match(/in (One|Three|12|24) (Minute|Hour)/);
    if (duration) {
        const amount = { One: 1, Three: 3 }[duration[1]] || duration[1];
        const space = /^(ko|zh-)/.test(locale) ? "" : " ";
        parts.push(`${amount}${space}${duration[2] === "Hour" ? f.hour : f.minute}`);
    }
    return parts.filter(Boolean).join(" · ");
}

function localizeRecordDetails(html, locale, exercise) {
    const countries = new Intl.DisplayNames([locale], { type: "region" });
    const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
    const labels = recordLabels[locale];

    // Show country names from the source instead of requesting third-party images
    // for each athlete. Keep the holder's name and original source link intact.
    let content = html
        .replace(/^\s*<img\b[^>]*\bclass="profile-photo"[^>]*>\s*$/gmi, "")
        .replace(/<img\b(?=[^>]*countryflags\.com)[^>]*\salt="([^"]+)"[^>]*>/gi, (_, country) => {
            const code = recordLabels.regions[country.trim()];
            return `<span class="record-country">${escapeHtml(code ? countries.of(code) : country)}</span>`;
        })
        .replace(/<p class="record-title">([^<]+)<\/p>/g, (_, raw) => {
            const title = decodeHtml(raw);
            const label = recordTitle(title, exercise, locale);
            return label
                ? `<p class="record-title" title="${escapeAttribute(title)}">${escapeHtml(label)}</p>`
                : `<p class="record-title" lang="en">${raw}</p>`;
        })
        .replace(/<p class="update-info">([^<]+)<\/p>/g, (_, text) => {
            const dateMatch = text.match(/([A-Za-z]+\s+\d{1,2},\s+\d{4})$/);
            if (dateMatch) {
                const rendered = text.replace(dateMatch[1], date.format(new Date(`${dateMatch[1]} 00:00:00 UTC`)))
                    .replace(/^Last Updated:\s*/, escapeHtml(localeLabels(locale).updated) + " ");
                return `<p class="update-info">${rendered}</p>`;
            }
            const note = labels?.info?.[decodeHtml(text)];
            return note
                ? `<p class="update-info">${escapeHtml(note)}</p>`
                : `<p class="update-info" lang="en">${text}</p>`;
        });

    if (baseLanguage(locale) !== "en") {
        const extra = locale === "ja" ? "加重" : labels.fields.added;
        const repetitions = interfaceCopy(locale).repetitions;
        const space = /^(ja|ko|zh-)/.test(locale) ? "" : " ";
        content = content.replace(/alt="Official Record"/g, `alt="${escapeAttribute(localeLabels(locale).official)}"`)
            .replace(/(<p class="record-weight">)([\d,.]+ (?:kg|lb)) added weight<\/p>/g, `$1${extra} $2</p>`)
            .replace(/(<p class="record-weight">)([\d,.]+) (?:reps|burpees|chin-ups|dips|handstand push-ups|jump squats|jumping jacks|lunges|muscle-ups|pistol squats|pull-ups|push[ -]ups|ring dips|ring muscle-ups|squats|sumo squats)<\/p>/gi,
                `$1$2${space}${escapeHtml(repetitions)}</p>`);
    }
    // Keep the precision in the source. In particular 1,280 reps in English
    // means 1.280 in Brazilian Portuguese and 1 280 in French.
    return content.replace(/<p class="record-weight">([^<]+)<\/p>/g, (_, value) => {
        const formatted = value.replace(/[\d,]+(?:\.\d+)?/g, (number) => {
            const precision = number.split(".")[1]?.length || 0;
            return Number(number.replaceAll(",", "")).toLocaleString(locale, {
                useGrouping: true, minimumFractionDigits: precision, maximumFractionDigits: precision
            });
        });
        return `<p class="record-weight">${formatted}</p>`;
    });
}

function normalizeContentImageLoading(html) {
    return html.replace(/<img\b[^>]*>/gi, (tag) => {
        let next = tag;

        if (!/\sloading="/i.test(next)) {
            next = next.replace(/>$/, ' loading="lazy">');
        }

        if (!/\sdecoding="/i.test(next)) {
            next = next.replace(/>$/, ' decoding="async">');
        }

        if (/\sloading="lazy"/i.test(next) && !/\sfetchpriority="/i.test(next)) {
            next = next.replace(/>$/, ' fetchpriority="low">');
        }

        if (!/\swidth="/i.test(next) || !/\sheight="/i.test(next)) {
            const sizeAttributes = getContentImageSizeAttributes(next);
            if (sizeAttributes) {
                next = next
                    .replace(/\swidth=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, "")
                    .replace(/\sheight=(?:"[^"]*"|'[^']*'|[^\s>]+)/i, "")
                    .replace(/>$/, `${sizeAttributes}>`);
            }
        }

        return next;
    });
}

function getContentImageSizeAttributes(tag) {
    const src = tag.match(/\ssrc="([^"]+)"/i)?.[1] || "";
    if (!src) {
        return "";
    }

    return imageSizeAttributes(src);
}

function normalizeTargetBlankRel(html) {
    return html.replace(/<a\b(?=[^>]*\btarget=(?:"_blank"|'_blank'|_blank))[^>]*>/gi, (tag) => {
        const relAttributePattern = /\srel=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
        const relMatch = tag.match(relAttributePattern);
        const tokens = new Set((relMatch?.[1] || relMatch?.[2] || relMatch?.[3] || "").split(/\s+/).filter(Boolean));

        tokens.add("noopener");
        tokens.add("noreferrer");

        const relAttribute = ` rel="${escapeAttribute(Array.from(tokens).join(" "))}"`;
        if (relMatch) {
            return tag.replace(relAttributePattern, relAttribute);
        }

        return tag.replace(/>$/, `${relAttribute}>`);
    });
}

function renderHero(exercise, locale) {
    const name = getExerciseName(exercise, locale);
    const muscles = getLocalizedPrimaryMuscles(exercise, locale);
    const copy = interfaceCopy(locale);
    const source = assetHref(exercise.image.src, locale);
    const poster = stills.get(exercise.slug);
    const animate = poster && exercise.image.src.endsWith("-gif.webp");
    const image = `<img loading="eager" fetchpriority="high" decoding="async" src="${escapeAttribute(source)}" alt="${escapeAttribute(name)}" class="workout-main-image"${imageSizeAttributes(source)}>`;

    return `
    <section class="exercise-hero">
        <div class="exercise-hero-copy">
            <div class="exercise-title"><h1>${escapeHtml(name)}</h1>${renderBookmark(locale)}</div>
            ${muscles.length ? `<p class="hero-description"><span>${escapeHtml(getUiText(locale, "musclesHeading"))}</span>${muscles.map((name) => `<span class="muscle">${escapeHtml(name)}</span>`).join("")}</p>` : ""}
        </div>
        <div class="exercise-hero-media">
            ${animate ? `<picture data-motion>
                <source media="(prefers-reduced-motion: reduce)" srcset="${escapeAttribute(assetHref(poster, locale))}">
                ${image}
            </picture>
            <button class="motion-toggle" hidden type="button">
                <span data-play>${icon("play")}<span>${escapeHtml(copy.play)}</span></span>
                <span data-pause>${icon("pause")}<span>${escapeHtml(copy.pause)}</span></span>
            </button>` : image}
        </div>
        <div class="exercise-hero-actions">
            ${renderAppStoreBadge(locale, "exercise_hero")}
        </div>
    </section>
`;
}

function renderQuestions(name, questions) {
    if (!questions.length) return "";
    return `    <section class="container exercise-questions" id="questions" aria-labelledby="questions-title">
        <h2 id="questions-title">${escapeHtml(name)}のよくある質問</h2>
        ${questions.map(({ question, answer }, index) => `<details class="exercise-disclosure"${index === 0 ? " open" : ""}>
            <summary><h3>${escapeHtml(question)}</h3></summary>
            <p>${escapeHtml(answer)}</p>
        </details>`).join("\n        ")}
    </section>`;
}

function renderAppAnalysisCta(locale, name, measurementKind) {
    const ui = interfaceCopy(locale);
    const japanese = locale === "ja";
    const reps = measurementKind === "reps";
    const title = japanese ? name + (reps ? "の回数を記録しよう" : "の成長を記録しよう") : ui.recordWorkout;
    const description = japanese
        ? (reps ? "Shibaにセットごとの回数を残して、前回の記録と比べられます。"
            : "Shibaに重量と回数を記録すると、総重量や推定1RMの変化を週ごとのグラフで振り返れます。")
        : getAppAnalysisCtaCopy(locale).description;

    return `
    <section class="container exercise-app-cta-band">
        <div>
            <h2>${escapeHtml(title)}</h2>
            <p>${escapeHtml(description)}</p>${japanese ? "<small>iPhone向け・基本無料・登録不要</small>" : ""}
        </div>
        ${renderAppStoreBadge(locale, "exercise_mid")}${japanese && !reps ? `
        <img src="${escapeAttribute(analysisPreview)}" alt="${escapeAttribute(home.screens.analytics.alt)}"${imageSizeAttributes(analysisPreview)} loading="lazy" fetchpriority="low" decoding="async">` : ""}
    </section>
`;
}

function getLocalizedPrimaryMuscles(exercise, locale) {
    return getLocalizedMuscleGroups(exercise, locale)[0]?.items || [];
}

function decodeHtml(text) {
    const named = {
        amp: "&",
        lt: "<",
        gt: ">",
        quot: "\"",
        apos: "'",
        nbsp: " "
    };

    return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
        if (entity[0] === "#") {
            const codePoint = entity[1].toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10);
            return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match;
        }

        return named[entity.toLowerCase()] || match;
    });
}

function getAppAnalysisCtaCopy(locale) {
    if (dictionary(locale)) return { description: dictionary(locale).detail.review };
    locale = baseLanguage(locale);
    const copy = {
        ko: {
            title: "기록과 분석은 Shiba 앱에서",
            description: "중량, 반복 횟수, 성장 변화를 한곳에서 확인할 수 있습니다."
        },
        "zh-hant": {
            title: "用 Shiba App 記錄與分析",
            description: "集中查看重量、次數與進步變化。"
        },
        "zh-hans": {
            title: "用 Shiba App 记录与分析",
            description: "集中查看重量、次数与进步变化。"
        },
        es: {
            title: "Registra y analiza en la app Shiba",
            description: "Consulta pesos, repeticiones y progreso en un solo lugar."
        },
        fr: {
            title: "Suivi et analyse dans l'app Shiba",
            description: "Consultez poids, répétitions et progression au même endroit."
        },
        de: {
            title: "Tracking und Analyse in der Shiba App",
            description: "Gewichte, Wiederholungen und Fortschritt an einem Ort."
        },
        id: {
            title: "Catat dan analisis di aplikasi Shiba",
            description: "Lihat beban, repetisi, dan perkembangan di satu tempat."
        },
        "pt-br": {
            title: "Registre e analise no app Shiba",
            description: "Revise carga, repetições e progresso em um só lugar."
        }
    };

    return copy[locale] || {
        title: "Track and analyze in the Shiba app",
        description: "Review weight, reps, and progress in one place."
    };
}
