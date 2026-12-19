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
- checks the 144px and 512px WebP files in `assets/cards/`. The generated files are committed. Only new or changed exercise stills require ImageMagick (`magick`). Run `node scripts/prepare-card-images.mjs` to prepare them separately.
- writes `assets/search/<locale>.json` from the same catalog, terms and aliases as the full library. Rebuild the static pages before the exercise pages so every header references the current index version.
- generates dedicated OG assets in `assets/og/`
- audits SEO, analytics, breadcrumbs, locale routing, search indexes, exercise controls and localized output quality

The shared browser code and styles are in `app.js` and `styles.css`. Exercise links and full reference tables work without JavaScript. The compact comparison uses the rows of those same tables. Bookmarks use exercise slugs in local storage. Temporary return navigation uses the current tab, and calculator inputs stay on the page.

Bootstrap / re-extract source from the current generated HTML:

```bash
node scripts/extract-exercise-source.mjs
```

The generated root HTML files and locale HTML files under `/ko/`, `/zh-hant/`, `/zh-hans/`, `/es/`, `/fr/`, `/de/`, `/id/`, `/pt-br/`, and `/en/` are build outputs. Edit `src/` instead of editing the generated exercise pages directly.

Today this covers the homepage, the 287-exercise library at `exercises.html`, contact page, privacy policy, and all exercise pages. `Shift2ics.html` is a hand-maintained notice at the former converter URL. Keep it free of scripts, trackers and file or name inputs. The normalizer still supplies its icons and page metadata.

### Browser security

GitHub Pages serves static HTML. `scripts/site-security.mjs` hashes the exact trusted loader, redirect and ad initialization code before rendering. Keep executable code in these templates. Never derive the list of trusted scripts from page content. Run `node scripts/build-site.mjs` after changes to the templates or `app.js`. The site audit checks the policy, scripts and referrer settings on every generated page.

The site loads its own UI separately from Google Analytics and AdSense. Only primary kg exercise pages load ads. Test navigation with third-party requests blocked and with simulated tags as described in [verification.md](verification.md). Static hashes differ from the per-response nonce in [Google's AdSense guidance](https://support.google.com/adsense/answer/16283098?hl=en). Check delivery and consent behavior after deployment without interacting with live ads.

Keep [Enforce HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) enabled for the custom domain. The [`frame-ancestors` directive](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors) requires an HTTP response header. Configure it at the hosting layer if embedding needs to be blocked. Jekyll exclusions reduce what is served on the site origin. All committed files remain public in GitHub.

Localization notes:

- Japanese exercise numeric data, standards, and section structure are canonical.
- Localized pages reuse the same filenames and slugs under their locale directory.
- Localized copy should use natural local gym terminology and must not visibly fall back to Japanese.
- Simplified Chinese copy must use Simplified Chinese terminology and must not visibly fall back to Japanese, Traditional Chinese, or old Chinese subdomain URLs.
- SEO normalization owns canonical, hreflang, OG/Twitter tags, footer language URLs, and sitemap entries for generated locales.
