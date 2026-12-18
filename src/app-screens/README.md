# ホームのアプリ画面を更新する

日本語の画面は `src/app-screens/ja/` に置きます。たとえば、最初に見せる分析画面だけを入れ替える場合は `ja/analytics.png` の1枚で十分です。

| ホームでの表示 | ファイル名 | 見出しや説明を変える場合のキー |
| --- | --- | --- |
| 分析 | `analytics.png` | `analytics` |
| セット記録 | `rest-timer.png` | `logging` |
| メニュー | `today.png` | `today` |
| ヒートマップ | `heatmap.png` | `heatmap` |
| サマリー | `overview.png` | `overview` |
| シェア | `share-summary.png` | `shareCard` |

1. iPhoneの縦長スクリーンショットを端末枠や背景なしで保存します。PNG、JPG、JPEGに対応します。1画面につき1ファイルを置きます。画面内に個人情報や通知がないことを確認してください。
2. リポジトリのルートで `node scripts/build-site.mjs` を実行します。Macでは標準の `sips`、それ以外の環境ではImageMagickの `magick` を使います。新しい画像がない場合、変換ツールは不要です。
3. ホームの通常表示と拡大表示を確認し、`assets/app/website/` 以下の更新されたJPGと再生成されたHTMLなどを一緒に公開します。更新が済んだら作業用の原画像はこのフォルダの外に移せます。

スマホの枠と角丸はサイト側で付けます。画像は縦横比を維持し、余った部分には黒い余白が入ります。現行画面の縦横比は幅442に対して高さ960です。差し替えた画像だけに新しいキャッシュ識別子が付き、他の画面はそのまま使えます。

## 言語とテキスト

言語ごとに `ja`、`en`、`ko`、`zh-hant`、`zh-hans`、`es`、`fr`、`de`、`id`、`pt-br` のいずれかのフォルダを使います。ファイル名は各言語共通です。

画面の内容が変わった場合は [ホームの原稿](../pages/home.json) の `screens` 内で `label`、`caption`、`alt` も更新してください。日本語以外は `locales` 内にあります。

このフォルダに置いた作業用の画像はGitの対象外です。公開用JPGにはビルドで反映されます。共有用のOG画像は英語のメニュー・記録・分析画面を使うため、これらが変わったときはChromeまたはChromiumのある環境で `SHIBA_REFRESH_SOCIAL=1 node scripts/build-site.mjs` を実行します。
