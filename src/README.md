# Source Structure

`src/` is the editable source of truth for the site pages that are generated into the repo root and locale subdirectories.

- [app-screens/](app-screens/README.md)
  ホームのアプリ画面を1枚ずつ更新するためのフォルダです。先頭の分析画面は `app-screens/ja/analytics.png`、2枚目のセット記録は `app-screens/ja/rest-timer.png`、メニューは `app-screens/ja/today.png` で差し替えられます。
- `interface.json`
  Localized navigation, app preview, search, bookmark, comparison and calculator labels. Shared controls for saving exercises and estimating a one-rep max are in `scripts/training-tools.mjs`.
- `record-labels.json`
  Localized event names, competition conditions, notes and country codes. Figures, athlete names, link targets and dates are in `exercises/*.json`.
- `exercise-names.json`
  Reviewed local exercise names. Keep the Japanese source and public slugs stable when editing a translation.
- `exercise-seo.json`
  Public exercise title and description templates for the original ten editions. The other editions use the corresponding language or region dictionary. Write separate descriptions for a one-rep max and repetitions per set. The renderer inserts the name, unit, main muscles and, where space permits, the same complete 70 kg example that appears on the page. It never truncates an example. The older `metadata.seo` export in each exercise is not used for page rendering.
- `exercise-comparisons-ja.json`
  Short tips for comparing Japanese exercise records. A reference such as `{chin-up}` becomes a link to that exercise's kg page using its current Japanese name. Use canonical slugs and plain text. These links work without JavaScript.
- `exercise-questions-ja.json`
  Questions and answers for selected Japanese kg pages, keyed by canonical exercise slug. Keep both fields in plain text. In answers, use e.g. `{男性:70:中級}` to insert the men's 70 kg intermediate value from the bodyweight table, including its unit. Review any comparisons in the surrounding sentence when the reference data changes. The first answer opens by default. The whole section is in the static HTML.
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
  The 57 editions and their routing, language tags, direction, font, Apple metadata locale and store country. Keep Japanese at `/` and keep existing links such as `/ko/`, `/es/`, `/en/` and `/zh-hant/` stable.
- [i18n/](i18n/)
  Extra dictionaries for the site, exercise names, regional wording and translations of the app privacy policy. See the editing guide below.

## Language coverage

As of December 2026 the site covers all 50 [App Store metadata locales](https://developer.apple.com/documentation/appstoreconnectapi/managing-metadata-in-your-app-by-using-locale-shortcodes) and all 55 entries in [Apple’s iOS system language list](https://www.apple.com/ios/feature-availability/#system-language-system-language). Their union includes 57 language and region combinations. The seven additions to the App Store list are Bulgarian, Kazakh, Lithuanian, English for India, Spanish for Latin America and the United States, and Traditional Chinese for Hong Kong. For storefront defaults, refer to [App Store localizations](https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/).

Keep the URL, HTML language, search engine language tag, App Store metadata code and storefront as separate fields. For example, `/nb/` uses the Norwegian Bokmål language tag and Apple’s `no` metadata code. The Latin American route `/es-419/` uses `lang="es-419"` and general Spanish `hreflang="es"`. The Japanese root is the default destination. Use `dir="rtl"` for Arabic, Hebrew and Urdu. All editions start in kg and keep the original exercise slug and unit when switching languages.

## Editing a translation

1. For the original ten languages, edit the files listed above. For an additional language, edit `i18n/<code>.json` and `i18n/names/<code>.json`. Each exercise name must identify the movement in the picture. The JSON keys in page sections are field paths into the shared template, such as `sections.0.heading`. Preserve placeholders like `{count}`, URLs, measurements and examples. Use local gym vocabulary and verify the equipment, stance and number of limbs.
2. Regional editions inherit their declared base language. Use `i18n/regions/<code>.json` for local spelling, app terminology and exercise names. The three American Spanish editions share `i18n/names/es-mx.json` with individual corrections in the appropriate region file. The app policy’s English source is in `pages/shiba-privacy-policy.json`. Translations for the original language set are in `i18n/policies/`. Each translated policy links to the English original.
3. Website coverage and app UI support are independent. Use actual exported app screenshots. Where a matching export is unavailable the website shows the existing English screens with localized labels and descriptions. Store badges in `assets/app/badges/` come from [Apple Marketing Tools](https://toolbox.marketingtools.apple.com/). English, Hindi and Kazakh use the shared English artwork. Each QR code in `assets/app/qr/` must resolve to the same country and app ID as the download link. Bengali uses the India storefront.
4. Check the language inventory, names, translated fields, placeholders and referenced assets with `node scripts/audit-locales.mjs`. After changing hero text or screenshots, regenerate the 1200 × 630 share cards with `node scripts/generate-localized-previews.mjs --app`. Use `--exercises` after changing illustrations. The optional renderer uses Playwright, Chromium and local Noto fonts. Commit the JPEGs so ordinary builds need no browser.

## Building and testing

```bash
node scripts/build-site.mjs
```

The build keeps the existing site icons, social image and legacy App Store artwork by default. Use `SHIBA_REFRESH_ICONS=1` for the macOS icon generator, `SHIBA_REFRESH_SOCIAL=1` to render the social image with Chrome or Chromium, or `SHIBA_APP_SCREENSHOT_SOURCE` to export legacy App Store artwork from a local source directory. The Japanese home is also available at the previous `/ja/` URL as a non-indexed alias.

The build performs the following checks and updates.

- checks the original numeric tables with `node scripts/audit-standards.mjs` before writing derived metadata
- syncs exercise metadata back into `src/exercises/*.json` and `src/catalog.json`
- checks the 144px and 512px WebP files in `assets/cards/`. The generated files are committed. Only new or changed exercise stills require ImageMagick (`magick`). Run `node scripts/prepare-card-images.mjs` to prepare them separately.
- writes `assets/search/<locale>.json` from the same catalog, terms and aliases as the full library. Rebuild the static pages before the exercise pages so every header references the current index version.
- generates dedicated OG assets in `assets/og/` and uses the localized JPEGs for link previews
- audits SEO, analytics, breadcrumbs, locale routing, search indexes, exercise controls and localized output quality on the complete markup
- factors identical controls into `assets/layout/<code>.js` and then reads back all final HTML, checking table cells against the source, localized links, scripts, structured data and the [GitHub Pages size limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

Allow several GB for the intermediate HTML. On an existing checkout, `SHIBA_COMPACT_BUILD=1 node scripts/build-site.mjs` keeps the intermediate exercise markup in a temporary gzip cache and runs the same audits. New pages still use their normal paths. Full in-place normalization (`SHIBA_NORMALIZE_HTML=1`) requires the standard build.

Before committing, check the build’s final size report. Only the final compact files belong in the published tree. The main text, demonstration, kg/lb links, related exercises and full tables remain in the HTML. Recheck the existing output with `node scripts/audit-site.mjs`. To test page navigation, search, mobile layouts, right-to-left controls, saved exercises, the calculator and tables with JavaScript disabled, use `node scripts/verify-languages.mjs` with Playwright and Chromium. An optional list of codes limits the browser test, e.g. `node scripts/verify-languages.mjs ja ar or zh-hk`. This test serves generated files locally and blocks external requests. Set `SHIBA_BROWSER_TIMEOUT_MS` to increase the default 4,500 ms per action on a busy machine.

For the retired English, Korean and Simplified Chinese hosts, `node scripts/export-legacy-redirects.mjs` prints a CSV of proposed 301 redirects after checking the local destinations. This list includes aliases and paths beyond the Search Console examples. It makes no DNS or hosting changes. The legacy hosts need valid HTTPS certificates and server-side forwarding to serve the redirects.

The shared browser code and styles are in `app.js` and `styles.css`. Exercise links and full reference tables work without JavaScript. The compact comparison uses the rows of those same tables. Bookmarks use exercise slugs in local storage. Temporary return navigation uses the current tab, and calculator inputs stay on the page.

`exercise-ja.css` styles the Japanese questions and app links. The calculator dialog is shared across exercises of the same unit, so keep the exercise name in the page's own app introduction. The existing `app_store_click` event distinguishes `exercise_result` (exercise calculator), `methodology_result` (standalone calculator), and `exercise_mid` (page introduction). Never include input values in these events.

Root and locale HTML files are generated outputs. Do not run the legacy extractor on compact pages. They omit repeated controls that are stored separately.

Today this covers the homepage, the 287-exercise library at `exercises.html`, contact page, privacy policy, and all exercise pages. `Shift2ics.html` is a hand-maintained notice at the former converter URL. Keep it free of scripts, trackers and file or name inputs. The normalizer still supplies its icons and page metadata.

### Browser security

GitHub Pages serves static HTML. `scripts/site-security.mjs` hashes the exact trusted loader, redirect and ad initialization code before rendering. Keep executable code in these templates. Never derive the list of trusted scripts from page content. Run `node scripts/build-site.mjs` after changes to the templates or `app.js`. The site audit checks the policy, scripts and referrer settings on every generated page.

The site loads its own UI separately from Google Analytics and AdSense. Only primary kg exercise pages load ads. Test navigation with third-party requests blocked and with simulated tags as described in [verification.md](verification.md). Static hashes differ from the per-response nonce in [Google's AdSense guidance](https://support.google.com/adsense/answer/16283098?hl=en). Check delivery and consent behavior after deployment without interacting with live ads.

Keep [Enforce HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) enabled for the custom domain. The [`frame-ancestors` directive](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) requires an HTTP response header. Configure it at the hosting layer if embedding needs to be blocked. Jekyll exclusions reduce what is served on the site origin. All committed files remain public in GitHub.

## Localization checks

- Japanese exercise numeric data, standards, and section structure are canonical.
- Localized pages reuse the same filenames and slugs under their locale directory.
- Localized copy should use natural local gym terminology and must not visibly fall back to Japanese.
- Simplified Chinese copy must use Simplified Chinese terminology and must not visibly fall back to Japanese, Traditional Chinese, or old Chinese subdomain URLs.
- Check all 57 reciprocal language links and the default link in the HTML of each indexable page. The sitemap lists every canonical page. To keep the XML within protocol limits, alternate sets for exercise pages live in their HTML. The lb alternatives and previous slugs point to their canonical kg pages and stay out of the index.
