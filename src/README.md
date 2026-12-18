# Source Structure

`src/` is the editable source of truth for the site pages that are generated into the repo root and locale subdirectories.

- [app-screens/](app-screens/README.md)
  ホームのアプリ画面を1枚ずつ更新するためのフォルダです。先頭の分析画面は `app-screens/ja/analytics.png`、2枚目のセット記録は `app-screens/ja/rest-timer.png`、メニューは `app-screens/ja/today.png` で差し替えられます。
- `interface.json`
  Short interface labels for the header, footer and preview controls in each language.
- `record-labels.json`
  Localized event names, competition conditions, notes and country codes. Figures, athlete names, link targets and dates are in `exercises/*.json`.
- `exercise-names.json`
  Reviewed local exercise names. Keep the Japanese source and public slugs stable when editing a translation.
- `library-search.json`
  Locale-specific terms, spelling variants and the reviewed set of equipment-free movements. To add a movement, check the animation as well as the thumbnail.
- `standards-notes.json`
  Source exceptions shown to readers. [基準値と広告配置の検証](verification.md) describes the original tables and how to check a change.
- `catalog.json`
  Shared exercise library data used by the homepage, exercise library, and exercise pages. An exercise may appear in more than one category, so count unique slugs when displaying the library total.
- `exercises/*.json`
  One file per exercise slug. Each file keeps:
  - shared exercise data such as the Japanese name, image, muscle groups, and shared section blocks
  - source-driven `metadata` for category labels, measurement kind, primary muscles, descriptions, tags, and SEO copy
  - `kg` / `lb` variant blocks for the average and standards sections
- `slug-aliases.json`
  Legacy website slug to canonical app slug mappings. Canonical exercise files and links use the app slugs; the build keeps old URLs as `noindex` redirect pages for compatibility.
- `taxonomy.json`
  Canonical category labels, aliases, and shared vocabulary used to normalize section names and search terms.
- `pages/*.json`
  Source content for shared static pages like the homepage, contact page, and privacy policy.
- `locales.json`
  Locale routing and SEO configuration. Japanese is generated at `/`; Korean, Traditional Chinese, Simplified Chinese, Spanish, French, German, Indonesian, Brazilian Portuguese, and English are generated under `/ko/`, `/zh-hant/`, `/zh-hans/`, `/es/`, `/fr/`, `/de/`, `/id/`, `/pt-br/`, and `/en/`.

Build flow:

```bash
node scripts/build-site.mjs
```

The build keeps the existing site icons, social image and legacy App Store artwork by default. Use `SHIBA_REFRESH_ICONS=1` for the macOS icon generator, `SHIBA_REFRESH_SOCIAL=1` to render the social image with Chrome or Chromium, or `SHIBA_APP_SCREENSHOT_SOURCE` to export legacy App Store artwork from a local source directory. The Japanese home is also available at the previous `/ja/` URL as a non-indexed alias.

The build also:

- checks the original numeric tables with `node scripts/audit-standards.mjs` before writing derived metadata
- syncs exercise metadata back into `src/exercises/*.json` and `src/catalog.json`
- generates dedicated OG assets in `assets/og/`
- audits SEO, analytics, breadcrumbs, locale routing, and localized output quality

Bootstrap / re-extract source from the current generated HTML:

```bash
node scripts/extract-exercise-source.mjs
```

The generated root HTML files and locale HTML files under `/ko/`, `/zh-hant/`, `/zh-hans/`, `/es/`, `/fr/`, `/de/`, `/id/`, `/pt-br/`, and `/en/` are build outputs. Edit `src/` instead of editing the generated exercise pages directly.

Today this covers the homepage, the 287-exercise library at `exercises.html`, contact page, privacy policy, and all exercise pages. `Shift2ics.html` is still hand-maintained because it is a standalone PDF tool with its own inline runtime.

Localization notes:

- Japanese exercise numeric data, standards, and section structure are canonical.
- Localized pages reuse the same filenames and slugs under their locale directory.
- Localized copy should use natural local gym terminology and must not visibly fall back to Japanese.
- Simplified Chinese copy must use Simplified Chinese terminology and must not visibly fall back to Japanese, Traditional Chinese, or old Chinese subdomain URLs.
- SEO normalization owns canonical, hreflang, OG/Twitter tags, footer language URLs, and sitemap entries for generated locales.
