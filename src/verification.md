# 基準値と広告配置の検証

## 数値の更新

日本語の原表を全言語で共用する。`exercises/*.json` を更新し、リポジトリのルートで `node scripts/build-site.mjs` を実行する。`node scripts/audit-standards.mjs` で原表だけを先に確認できる。生成された HTML への直接修正は次のビルドで消える。

2026年12月18日（UTC）の照合では [2024年6月版の初期資料](https://github.com/Takahshiba/shibamuscle.github.io/tree/a17f97c9aeef1ca022ce7b322d09ad31e2440ac6/ShibaMuscle/WorkoutMenu) と [2025年1月版の kg・lb 表](https://github.com/Takahshiba/shibamuscle.github.io/tree/9bc0f5036f2ecfe6b791456144af3c0ed41ba7b2) を参照し、アプリに対応表がある場合はその値とも突き合わせた。旧名は `slug-aliases.json` にある。

- 当時の各年齢表では、25歳・30歳・35歳・40歳の値が各レベルの平均表と対応する。4行と原資料が合うことを確認して、転記違いを直した。これは掲載データ固有の関係で、母集団の年齢構成や平均値の計算式を示すものではない。調査人数、集計対象と期間は確認できていない。
- [ダンベルランジ](https://github.com/Takahshiba/shibamuscle.github.io/blob/a17f97c9aeef1ca022ce7b322d09ad31e2440ac6/ShibaMuscle/WorkoutMenu/DumbbellLunge.html) と [ウォールボール](https://github.com/Takahshiba/shibamuscle.github.io/blob/a17f97c9aeef1ca022ce7b322d09ad31e2440ac6/ShibaMuscle/WorkoutMenu/WallBall.html) は元の重量表にそろえた。回数種目では kg・lb を切り替えても、同じ条件の回数は変えない。
- [チンニング](https://github.com/Takahshiba/shibamuscle.github.io/blob/9bc0f5036f2ecfe6b791456144af3c0ed41ba7b2/kg_chin-ups.html) の女性・体重別の lb 表は、kg 表の17行の体重だけを lb に変換し、全レベルの回数と「1回未満」の区別を保持した。
- [スナッチ](https://github.com/Takahshiba/shibamuscle.github.io/blob/9bc0f5036f2ecfe6b791456144af3c0ed41ba7b2/kg_snatch.html) の女性・年齢別の lb 表は kg 表の15〜90歳の16行に戻した。25〜40歳の4行は既存の lb 平均表と kg 表が丸めの範囲で一致するため、lb 平均表の値を優先した。それ以外は kg 表の整数から最も近い整数 lb へ換算した。
- 重量の換算は [NIST の定義](https://www.nist.gov/system/files/documents/2025/12/23/2026_HB130-IV_A_UPLR-20251215.pdf#page=42) に従い 1 lb = 0.45359237 kg とする。独立に整数に丸めた値は、最大で `0.5 / 0.45359237 + 0.5` lb の差を許容する。kg と lb で体重の刻みが異なる場合、同じ行番号を同じ体重として扱わない。
- [リストカール](https://github.com/Takahshiba/shibamuscle.github.io/blob/9bc0f5036f2ecfe6b791456144af3c0ed41ba7b2/kg_wrist-curl.html) の女性40 kg 行は、初期資料と旧版で基礎2・初級1と逆転している。この2セルは `—` で表示し理由を添える。確定した根拠が見つかったときに原表と `standards-notes.json` の両方を直す。並び替えや前段階の値での上書きはしない。
- 基準表が全て同一の3組は両種目に注記を付けた。独立した原表が入手できた場合は `shared` の記載も更新する。

## 競技記録

記録は各リンク先で条件・選手・数値を確認する。更新日はサイトの確認日であり、記録達成日とは異なる。重量と回数の基準表には混ぜない。

- 階級は [IWFシニア男子](https://iwf.sport/results/world-records/) と [シニア女子](https://iwf.sport/results/world-records/?ranking_agegroup=Senior&ranking_curprog=current&ranking_gender=w&x=16&y=10) を分ける。選手名のない World Standard と合計重量は含めない。階級名は lb ページでも kg 表記を保つ。
- 大会ごとの規則と器具を区別する。例えば [Giants Live](https://giants-live.com/news/thor-retains-open-title-as-flores-pulls-511kg/) とパワーリフティングの記録は別枠で示す。ギネスの総重量は公式 kg 値を基準にし、併記された lb が誤っている場合は換算し直す。
- ダンベルベンチプレスは [インクラインの映像に関する記事](https://barbend.com/larry-wheels-incline-press-world-record/) が出典で、重量は片手分。フラット種目の公認記録として扱わない。

## 配置と計測

kg 種目詳細の手動広告は、基準表の後・関連6枚の後・一覧ボタンの後の3枠。`site-template.mjs` で2枠目を初めから6枚目と7枚目の間に出力する。配信後のフレームを移動しない。未配信と判定された枠は外側の余白ごと閉じる。lb 種目詳細、ホーム、一覧に手動枠はない。自動広告の有無や量は配信アカウント側の設定を確認する。

同じ広告ユニットIDを3枠で使うため、ID別の集計だけで中段の収益は判定できない。公開時刻を境に、端末、言語、流入経路、曜日、通貨とタイムゾーンをそろえて比較する。

| 確認項目 | 計測の範囲 |
| --- | --- |
| 対象1,000訪問あたり収益 | kg 詳細への対象訪問に紐づく広告収益合計 ÷ 未配信も含む同じ対象の訪問数 × 1,000。紐づけできない場合は対象ページの RPM と閲覧数を別々に記録 |
| 詳細の表示 | 既存の計測タグに `exercise_layout_view` を送信。kg では `layout_version=related_6`。過去の比較には両期間にあるページ閲覧イベントを同じ条件で使用 |
| 関連種目の到達 | `related_exercise_view` の `position` が 1・6・7・12。カードの50%以上が表示領域に入ったときに各1回。広告の表示や視認性の指標とは別に扱う |
| 次の行動 | `related_exercise_open`、`library_exercise_open`、`app_store_click`。検索語、選択した体重や年齢、広告のクリックは独自イベントに含めない |

導線は実広告を操作せず、外部配信を止めて見本を使って確認する。配置変更と同時にデザインも更新したため、公開前後の比較だけから配置単独の効果を断定しない。
