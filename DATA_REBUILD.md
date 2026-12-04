# データ再構築 — 公開再開ゲート
2026-12-04: JBIS担当から業務利用・二次利用禁止の回答。旧データは公開用として再利用しない。現行 index.html をメンテナンスページに置換。
## 再構築ルール
- 旧馬名リスト・父母・毛色・成績・兄弟馬・旧エンジン用配列を出典不明のまま移植しない。Wikipedia/Wikidataから独立収集する。
- Wikidata構造化データはCC0。Wikipediaの記事の文章・表の転載は原則避け、必要な事実のみ抽出し、各項目の出典URL・取得日・可能なら版ID・変更内容を記録する。転載・翻案がある場合はCC BY-SA条件を遵守し、第三者由来の制限対象は除外する。
- 出典がJBISのみに依存する項目、由来不明の一括データ、未確認の値は採用しない。父母・毛色など不明はnull、推測による補完禁止。
- 能力・距離適性・成長・体質は独自のゲーム値として別管理。
- 旧エンジンのデータも除外し、旧シードの完全再現は保証しない。過去のセーブは破壊せず、新データ版との互換性確認を別途実施。
- 旧コミット・公開済みキャッシュ・フォークはこのコミットで消去されない。GitHub Pages反映、旧版公開経路の遮断、履歴の扱いを別途確認。
## 再開条件（未完了）
- [ ] 全項目の独立出典確認
- [ ] 新データをエンジンから分離、旧データ・兄弟実績表・固定馬名リストの整理
- [ ] 番組、騎手名、素材の別個の権利確認
- [ ] クレジット・ライセンス・変更表示・出典一覧
- [ ] 旧セーブと旧共有URLの安全な扱い
- [ ] 全配合、競走、繁殖、保存、実機表示の回帰試験
- [ ] 旧版の公開経路確認
- [ ] 運営者の公開再開判断
参考: https://www.wikidata.org/wiki/Wikidata:Licensing
https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use/ja

## 再構築用ファイル
- `data/wiki-candidates.json`: 候補記事8件と項目確認ステータス。公開承認済み馬数ではない。
- `data/horses.json`: 出典確認済みデータのみ格納。項目確認済み5頭（公開再開の承認ではない）。未確認値はnull。
- `tools/validate-wiki-data.mjs`: 各項目の固定版URL、ライセンス、独立出典確認、確認日、重複、親の性別等の検査。承認フラグ自体は人による根拠確認が必要。空データでは公開不可。Node.js 18以上で `node tools/validate-wiki-data.mjs --self-test`、`node tools/validate-wiki-data.mjs` を実行。

初回データ：英語版Wikipediaの固定版2件から、Equinelineが脚注に明記された基本項目を抽出。元データベース自体の監査・権利保証は未実施。JBIS由来の成績表は取得しない。旧版の馬データは一切コピーせず、コントレイルの毛色は未確認扱い。新データはまだゲーム未接続。

## 第2バッチ（2026-12-04）
- 追加：ディープインパクト、オルフェーヴル、タピッツフライ（基本情報と父母のみ）。英語版記事のEquineline等の脚注を確認。タピッツフライの毛色はnull。
- イクイノックス・アーモンドアイ：英語版の基本情報・血統がJBISを参照するため保留。ジェンティルドンナ：血統の根拠が明記されていないため保留。
- オルフェーヴル・タピッツフライの版IDは閲覧記事のフッターで確認。固定版URL単体の再取得は失敗したため、再確認課題として残す。
- 基本構造・項目別出典・重複・登録済み父母の性別を簡易照合。Node.jsの既存検証スクリプトはこのバッチでは未実行。元データベースの監査・権利保証は未実施。公開停止とゲーム未接続を維持。


## 候補収集・出典スクリーニング（2026-12-04）
- `tools/discover-wiki-candidates.mjs`: 日本語・英語Wikipediaの競走馬カテゴリを順次巡回し、記事タイトル・ページID・固定版ID・Wikidata ID（ある場合）を収集。Wikidata IDまたは言語別ページIDで重複をまとめる。カテゴリに含まれる記事がすべて個体とは限らないため、同一馬・個体の確認は別途必要。Wikidata IDのない記事の言語間重複は手動確認。
- `tools/screen-wiki-sources.mjs`: 固定版の外部リンクをWikipedia APIから取得し、JBIS参照を含む記事を要確認として分類。外部サイト自体にはアクセスしない。JBISリンクがないことは独立出典・利用許諾の証明ではない。間接参照、リンクのない出典、各項目の根拠は人が確認する。
- 取得は直列、間隔・リトライ・上限あり。候補・スクリーニング結果はルートのレビュー用JSONにのみ出力し、既存ファイルは上書きしない。公開用データやゲームには書き込まない。レビュー用JSONは公開前に内容を確認し、原則ローカルに置く。
- 実行手順（Node.js 18以上、リポジトリ直下）:

```sh
node tools/discover-wiki-candidates.mjs --self-test
node tools/screen-wiki-sources.mjs --self-test
node tools/validate-wiki-data.mjs --self-test
node tools/validate-wiki-data.mjs
node tools/discover-wiki-candidates.mjs 3000
node tools/screen-wiki-sources.mjs 0 50
```

次のバッチは出力の nextOffset を使用。取得失敗時は失敗記事を再試行する。再実行時は既存のレビュー出力を別の場所に保存してから行う。3000は候補上限であって登録件数の保証ではない。
- 検証: GitHubから取得した候補収集の中核コードの模擬テスト7項目がJS環境で成功。出典スクリーニングの中核コードをNode.js 22へ転記して模擬7項目成功。既存5頭のvalidate関数はJS環境でエラー0。Node CLI全体・実際のWikipedia API通信・大量収集は未検証。公開再開条件は変更しない。
- 参考: https://www.mediawiki.org/wiki/API:Etiquette/ja 、https://www.mediawiki.org/wiki/API:Continue 、https://www.mediawiki.org/wiki/API:Parsing_wikitext


## 手動入力の開発用運用（2026-12-04）
運営者の指示により、出典未確認の個別手動入力を開発用に追加可能とする。既存の出典確認済みデータとは区別し、旧JBISデータの転記・出典の偽装・候補データ一括承認は行わない。手動入力を理由に公開利用の権利が確認されたとは扱わない。
- review/manual-horses.json にヘイロー・ウインドインハーヘアを手動入力の草稿として追加。記事URLは確認用のヒントであり、項目の独立出典を保証しない。
- tools/build-manual-preview.mjs は両データを開発専用に結合し、出典区分、公開未承認フラグ、重複・親の性別・出生年・循環、未解決の父母リンクを検査する。未知項目はnullのままにする。生成物は公開用 horses.json を上書きしない。
- 実行: node tools/build-manual-preview.mjs --self-test / node tools/build-manual-preview.mjs
- JS中核コードの模擬試験8項目合格、現行データの結合7+2=9頭、未解決父母リンク10件。Node CLI・ゲーム実装への接続は未検証。
- 海外拡張 run 47280427589 成功。英国349件追加、海外2010件、合計5010候補キー。海外Wikidata ID 2007件の取得成功。候補キーは実馬の確認数ではない。公開停止を維持。
