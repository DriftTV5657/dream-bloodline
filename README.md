# 夢の産駒シミュレーター — OPEN BETA Ver.0.22

あの日、叶わなかった夢の続きを。

無料・登録不要の非公式ブラウザゲーム。Ver.0.21のゲームエンジン・セーブ形式を維持しています。

## GitHub Pagesで公開

1. GitHubでPublicリポジトリ `dream-bloodline` を作成し、READMEの初期作成を有効にする。
2. ZIPを解凍し、このREADMEと同じ場所の `index.html`, `logo.png`, `favicon.png`, `ogp.png`, `changelog.html`, `.nojekyll`, `README.md` をリポジトリ直下へアップロード。ZIP自体や親フォルダごとではありません。`.nojekyll` が見えない場合は省略可。
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → main → /(root) → Save。
4. Pagesに出る公開URLで起動を確認する。例: `https://YOUR-NAME.github.io/dream-bloodline/`。
5. Xのカード用に、index.htmlの `og:image` と `twitter:image` の `content="ogp.png"` を、実際の公開URLに `ogp.png` を付けた絶対URLに変更する（2か所）。クローラーのキャッシュ等により表示は保証されません。
6. Settings → General → Features → Issues を有効にする（公開報告を受け付ける場合）。

公式手順: https://docs.github.com/ja/pages/getting-started-with-github-pages/creating-a-github-pages-site

## セーブと更新

既存のローカルHTML版でJSONを書き出してから公開サイトへ読み込む。公開サイトを更新する場合は同じURL・リポジトリを使用し、事前にJSONをバックアップする。セーブはブラウザのlocalStorageに保持し、サーバーには送信しません。別端末との自動同期はありません。配合・馬名・シードを含む結果URLは共有相手に公開されます。

## βテスト・注意事項

ゲーム内の報告フォームは文章作成・コピー用で、送信サーバーはありません。GitHub Issuesまたは招待者へ報告してください。Issuesは公開されます。実在馬・騎手の名前や参考データを使用した非公式ゲームで、能力・適性・危険度・戦績は架空です。全件の史実照合・データ利用条件の監査は未実施。外部記事本文・競走馬写真は転載せず、採用イラストはAI生成素材です。実在の馬券や配合の判断には使わないでください。収録データの誤りや権利上の懸念は報告してください。

参考リンク: ゲーム内「データ出典」を参照。無断転載・再配布を許可するライセンスは付与していません。公開前に必要な権利確認を行ってください。
