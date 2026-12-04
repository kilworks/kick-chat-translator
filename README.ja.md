<div align="center">

<img src="public/icons/icon128.png" alt="" width="96" height="96">

# Kick Chat Translator

**Kick のどのチャットも自分の言語で読み、チャンネルの言語で返信できます。**<br>
無料、アカウント不要、設定も不要。チャットでも拡張機能の画面でも、43 言語に対応。

[![Chrome、Brave、Edge に追加](https://img.shields.io/badge/Add_to-Chrome%2C_Brave%2C_Edge-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox に追加](https://img.shields.io/badge/Add_to-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![Discord に参加](https://img.shields.io/badge/Join_the-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Chrome users](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkilworks%2Fkick-chat-translator%2Fstats%2Fusers.json&label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/kilworks/kick-chat-translator/badge)](https://scorecard.dev/viewer/?uri=github.com/kilworks/kick-chat-translator)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<img src="screenshots/demo.gif" alt="スペイン語のチャットが一件ずつ届き、それぞれの下に英語の訳が付く。続いて英語の返信を入力すると、チャット欄の上にスペイン語のプレビューが現れ、Tab で置き換わる" width="360">

[実際のチャットで動いている様子を見る](https://www.youtube.com/watch?v=Kg1bu-LjDpY) &nbsp;·&nbsp; Twitch も見ていますか？ [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) が Twitch で同じことをします。

<details>
<summary>このページを他の言語で読む</summary>
<br>

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

</details>

</div>

## 使い方

1. インストールして、Kick の配信を開きます。チャット上部の緑のバーが、動作中であることを示します。
2. メッセージが届くたびに、そのすぐ下にブラウザの言語で訳が表示されます。ライブ配信でも VOD のアーカイブでも同じです。
3. 返信は自分の言語で入力します。チャット欄の上にチャンネルの言語でプレビューが表示され、Tab を押すかクリックすると、入力した文がその訳に置き換わります。

チャンネルの言語は Kick から直接読み取るので、設定は要りません。どちらの言語も設定で変更でき、読む言語はチャンネルごとに記憶させることもできます。

## 主な機能

- **43 言語**。右から左に書く言語（アラビア語、ヘブライ語、ペルシア語）も含み、地域の変種は別扱いです（ブラジル・ポルトガル語とヨーロッパ・ポルトガル語、簡体字と繁体字の中国語、広東語）
- **拡張機能自体も 43 言語で表示**: 設定、ポップアップ、チャットのバーが対応し、国旗つきのメニューから選べます
- **そのまま無料**で使える Google 翻訳。ヨーロッパ言語の品質を上げたいなら、自分の無料 DeepL キーを追加できます。エンジンが失敗したとき、または 8 秒以内に応答がないときは、MyMemory と Lingva が引き継ぎます
- **端末内翻訳**: ブラウザが提供する場合、Chrome と Edge で使えます。既定ではフォールバックとして、選べば最優先で動作します。1.6 秒かかるところが 22 ms になり、テキストはマシンの外に出ません。ただし、試した 6 言語すべてで Google より精度が低いことを計測しています
- **フィルター**: ボットを飛ばす、ユーザーやチャンネルをミュート、特定の単語を含む行を隠す、選んだ言語だけを翻訳
- **流れの速いチャット向け**: 7TV のエモートはそのまま残し、絵文字の連投とリンクは送信前に取り除きます。エンジンが崩す名前のための用語集と、翻訳キャッシュもあります
- **四つの表示スタイル**: メッセージの下、同じ行、メッセージと置き換え、ホバー時のみ
- **一つのチャンネルだけ一時停止**: チャットバーから操作でき、ほかのチャンネルは止まりません。チャンネルを切り替えても、拡張機能を更新しても、開いているタブは再読み込みなしで翻訳を続けます
- **オンデマンドで開始**: オプションを有効にすると、新しいチャンネルはチャットバーかツールバーのポップアップでオンにするまで翻訳されません。選択はそのタブの間だけ有効で、リストには何も追加されません
- **中国語、日本語、広東語のチャット**: 漢字だけで書かれた行は、そのチャンネルの話す言語で判定し、繁体字と簡体字の中国語を区別し、広東語が中心のチャットも認識します。計測結果は公開しています: [docs/han-detection.md](docs/han-detection.md)
- **Chrome、Brave、Edge、Firefox**

| 流れるチャットをそのまま翻訳 | ツールバーのポップアップ |
|---|---|
| <img src="screenshots/chat.png" alt="スペイン語の各メッセージの下に英語の訳が付いた Kick のチャット。一覧の上に拡張機能のステータスバー" width="360"> | <img src="screenshots/popup.png" alt="翻訳先の言語、表示モード、プロバイダーの一覧、その日のリクエスト数が並ぶ拡張機能のポップアップ" width="360"> |

| 送信する前の入力文 | 言語を選ぶ、または任せる |
|---|---|
| <img src="screenshots/compose.png" alt="英語のメッセージが入ったチャット欄と、その上に送信されるスペイン語版のプレビュー" width="360"> | <img src="screenshots/languages.png" alt="国旗と言語名を検索できる一覧。チャンネルの言語が先頭" width="360"> |

<sub>このリポジトリが作った架空のチャットルームで、公開中のビルドから撮影しています。ユーザー名とメッセージは架空で、翻訳はローカルで返しているため、実在の人のハンドルはこのページに載りません。</sub>

## プライバシー

アカウントも独自のサーバーもありません。アクセス解析は、同意した場合に 1 日 1 回 Google Analytics へ送る匿名集計（使ったエンジン、エラー、速度、行を訳さなかった理由）だけで、メッセージ、名前、チャンネルは一切送りません。チャットのメッセージは選んだ翻訳プロバイダーにだけ送られ、端末内モードではそこにも送られません。ストアから入れた拡張機能はほかに何も通信しません。手動で入れたものは、更新バッジを出すかどうかを知るために、最長で六時間に一度 GitHub に最新リリースのタグを問い合わせます。[詳細](PRIVACY.md)

## インストール

上部のボタンから入れてください。ストア版は自動で更新されます。

<details>
<summary><b>手動でインストール</b>、リリースの zip から</summary>
<br>

[Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) からブラウザに合った zip をダウンロードして展開します。

- Chrome、Brave、Edge 111 以降（`…-chromium.zip`）: `chrome://extensions` を開き、デベロッパーモードをオンにして「パッケージ化されていない拡張機能を読み込む」からフォルダを選びます。
- Firefox 121 以降（`…-firefox.zip`）: `about:debugging#/runtime/this-firefox` を開き、「一時的なアドオンを読み込む」から `manifest.json` を選びます。

ストア版も入っている場合は先にオフにしてください。そうしないと、すべてのメッセージが二重に翻訳されます。この方法で入れたものは自動更新されません。新しいバージョンがあるとアイコンにバッジが付き、ポップアップからストアに移動できます。

</details>

## 詳細

<details>
<summary><b>翻訳エンジン</b>: 四つのプロバイダーの連鎖と、ブラウザ自身の翻訳機</summary>
<br>

一つが失敗すると次が引き継ぎます。順番は自分で決められます。

| プロバイダー | キー | 備考 |
|---|---|---|
| Google | 不要 | 既定、すぐに使えます |
| DeepL | 無料 | 最高品質、[無料キー](https://www.deepl.com/pro-api)で月 100 万文字 |
| MyMemory | 不要 | 予備 |
| Lingva | 不要 | 予備、自分のインスタンス（https のみ）を指定しない限り公開インスタンス lingva.lunar.icu を使用 |

Chromium 内蔵の翻訳機はどれよりも速く動きます。ライブ配信で計測すると、メッセージが現れてから訳が画面に出るまで 22 ms、クラウド経由では 1618 ms でした。ネットワークもクォータも使いません。Chrome と Edge 138 以降で使える場合がありますが、すべての環境で使えるわけではなく、言語ペアごとにバーからワンクリックでモデルを一度ダウンロードする必要があります。Firefox にはありません。使えない環境ではクラウドが引き継ぎ、何も壊れません。

</details>

<details>
<summary><b>設定</b>: オプションページの各タブの内容</summary>
<br>

チャットのバーの歯車をクリックするか、拡張機能のアイコンを右クリックして「オプション」を選びます。ページは「表示」タブで開きます。

- **表示**: 翻訳先の言語、表示スタイル、原文と翻訳元言語のバッジ、文字サイズ、行間、書体、密度、アクセントカラー、チャットのテーマ、入力プレビューとそのクリック時の動作、訳文に置き換えるキー、チャンネルを自動で始めるかオンデマンドで始めるか
- **翻訳サービス**: エンジンの順番と各エンジンの状態、モード（端末内を優先、クラウドを優先、端末内のみ）、DeepL を順番に入れたときの DeepL キー
- **フィルター**: ボット、ユーザー、チャンネル、キーワード（単語単位で一致）、翻訳元の言語、置換の用語集
- **詳細設定**: キャッシュのサイズと期限、同時リクエスト数、チャンネルごとのレート制限、バックアップと復元（ファイルには DeepL キー、MyMemory のメールアドレス、Lingva のアドレスが含まれません。インポートしても、それらと統計の選択はこの端末の状態のまま保たれます。チャンネルとユーザーのリストは含まれるので、共有する前に中身を確認してください）
- **アクティビティ**: 翻訳したメッセージ数、キャッシュのヒット、チャットで見かけた全言語、直近 50 行それぞれを訳した理由と訳さなかった理由
- **バージョン情報**: このコピーのバージョン、メッセージが翻訳になるまでの流れ、その裏付けとなる研究。公開リポジトリへのリンクつき
- **キーボード**: Alt+T でチャット翻訳、Alt+W で入力プレビューをオン・オフ
- チャットのアクションバーにある言語ボタン: クリックでチャンネルの言語と直前の選択を切り替え、長押しで一覧、二文字入力で絞り込み

</details>

<details>
<summary><b>対応言語</b>: 全 43 言語</summary>
<br>

英語 · フランス語 · スペイン語 · ポルトガル語 · ポルトガル語（ブラジル） · ドイツ語 · イタリア語 · オランダ語 · ポーランド語 · スウェーデン語 · チェコ語 · スロバキア語 · ルーマニア語 · ロシア語 · ウクライナ語 · トルコ語 · アラビア語 · ヘブライ語 · 日本語 · 韓国語 · 中国語（簡体字） · 中国語（繁体字） · タイ語 · ベトナム語 · インドネシア語 · ヒンディー語 · フィンランド語 · ノルウェー語 · デンマーク語 · ギリシャ語 · ハンガリー語 · ブルガリア語 · カタルーニャ語 · スロベニア語 · エストニア語 · リトアニア語 · ラトビア語 · ペルシア語 · ベンガル語 · タミル語 · マレー語 · フィリピン語 · 広東語

チャットはどの言語にも翻訳でき、拡張機能自体の画面もそれぞれの言語で表示できます。

</details>

## よくある質問

<details>
<summary><b>メッセージが翻訳されない。</b></summary>
<br>

設定のアクティビティタブで「判定を読み込む」を押してください。直近 50 行と、それぞれを訳した理由、訳さなかった理由が表示されます。飛ばされた行のほとんどは意図的です。同じユーザーの繰り返し、チャットボット向けのコマンド、短すぎる行、絵文字や笑いだけの行、すでに読む言語で書かれている行などです。チャットのバーに小さなフィルターのマークが出ている場合は、翻訳元言語の許可リストが行を止めています。ポップアップから直接その設定に移動できます。タブに何も表示されない場合は拡張機能がチャットを見つけられていないので、issue を開いてください。

</details>

<details>
<summary><b>緑のバーが消えた。</b></summary>
<br>

ページを再読み込みしてください。また起きたら、チャンネルとその前にしたことを添えて [issue](https://github.com/kilworks/kick-chat-translator/issues) を開いてください。

</details>

<details>
<summary><b>翻訳の質を上げるには？</b></summary>
<br>

設定で無料の DeepL キーを追加してください。無料枠は月 100 万文字で、DeepL は無料エンジンより良くなる言語ペアにだけ使われます。

</details>

<details>
<summary><b>どの表示スタイルを使えばいい？</b></summary>
<br>

メッセージの下です。ほかの三つも動きますが、まだ調整中です。

</details>

<details>
<summary><b>拡張機能を自分の言語で使える？</b></summary>
<br>

はい。ブラウザの言語に合わせて表示され、設定の上部にあるメニューから 43 言語のどれにも切り替えられます。

</details>

<details>
<summary><b>VOD のアーカイブでも動く？</b></summary>
<br>

はい、ライブ配信と同じように動きます。

</details>

<details>
<summary><b>Kick の更新のあとで動かなくなった。</b></summary>
<br>

Kick はときどきチャットの構造を変えます。[issue](https://github.com/kilworks/kick-chat-translator/issues) を開いてもらえれば修正します。

</details>

<details>
<summary><b>Kick の公式？</b></summary>
<br>

いいえ。Kick とは関係のない、独立したオープンソースのプロジェクトです。

</details>

## 新機能

3.8.0 では、流れの速いチャットでも、Google が使えないときでも崩れない翻訳を目指しました。

- **大文字だけの行が文として読めます。** Google は大文字を見出しや略語として扱います（「TIKTOK LIVE」が「COchez EN DIRECT」で返ってきました）。大文字だけで書かれた 2 語以上の行は、小文字にしてからエンジンに渡すようにしました。6 言語の実際のチャット 170 行をブラインドで比べた結果、良くなったのが 104 件、悪くなったのが 32 件でした。1 語だけの行は入力どおりのままです。
- **チャンネルごとの予算が、ラベルどおりリクエストを数えます。** これまでは行がまとまって送られるのに、すべての行で消費していたため、流れの速い Kick のチャットでは 818 行のうち 173 行が自分の予算で落ちていました。すでに送信中のグループに加わる行は無料になりました。全体の上限は引き続きすべての行を数えます。
- **フォールバックエンジンで偽のエラーが出ません。** グループの中で Google が空のまま返した行は、最大 40 件の完了済みの翻訳を捨てて Google を保留にする代わりに、その行だけ次のエンジンに渡します。MyMemory の「select two distinct languages」という応答は、その行がすでに読む言語で書かれているという意味として扱います。Google が使えないとき、これまではフランス語のチャット 399 行のうち 137 行がエラーになり、MyMemory 自身も保留になっていました。
- **誤った言語と判定される行が減りました。** チャンネルの言語の短い語句を Google が別の言語と判定する場合（ドイツ語のチャンネルの「ja」がエストニア語と読まれる）は、チャンネルの言語を指定して再度問い合わせます。読み手自身の言語のチャンネルの実際の 2,900 行で、翻訳は 598 件から 310 件に減りました。原文を繰り返すだけの翻訳は表示せず、言語が判定されなかった行からは、紛らわしい「AU」バッジを外しました。
- **Kick が振り直した行番号を、繰り返しと誤認しません。** チャット一覧がいっぱいになると、Kick は新しいメッセージのたびにすべての行を振り直します。これが原因で、混雑したチャンネルの 2 分半の間に「同じユーザーがいま送った」という誤判定が 132 件出ていました。一時停止で訳されなかった行は、あらためて問い合わせます。
- **匿名統計は、読み手のいる場所で尋ねます。** オプトインの確認は、Chromium 系ブラウザで 20 行翻訳したあと、チャットバーの下に一度だけ表示されます（Firefox は従来のインストール時の確認のままです）。2 つ目の日次イベント `daily_skips` が、行を訳さなかった理由を数えます。すでにあなたの言語だった、変化なしで返ってきた、フィルターで除外した、自分のルール、端末内モデルがない、の 5 種類です。終わった日の分は、処理中の行ごとではなく 1 回だけ送られます。すべての項目は [PRIVACY.md](PRIVACY.md) に載っています。
- **キーボードと設定。** 言語グリッドの矢印キーは、自動選択の項目とお気に入りの周りで、画面に描かれた行どおりに動きます。端末内カードにはモデルのダウンロード率が表示されます。言語ピッカーはスクロールバーをドラッグしている間も開いたままです。色見本は Windows のハイコントラストでも色を保ちます。
- **ツールチェーン。** CI とリリースビルドは Node 26、Tailwind 4、Preact 11、TypeScript 7 です。TypeScript 7 は型検査が 6 倍速くなりました。ESLint は typescript-eslint が 7 に対応するまで、`@typescript/typescript6` を通じて TypeScript 6 の API を使い続けます。Tailwind 4 の `color-mix()` と `lab()` のため、Chrome 111 以降が必須になりました。Firefox は 121 のままです。ポップアップとオプションの全ページキャプチャ 14 枚のうち 12 枚は、3.7.0 とピクセル単位で同一で、残りの 2 枚は 1 ピクセルだけ違います。

3.7.0 では、オンデマンドで開始、漢字だけで書かれた中国語と日本語の行をチャンネルの言語で判定しつつ繁体字と簡体字を区別、設定と DeepL キーを kick.com ページのスクリプトから遮断、「Translation failed」を自分の言語で表示、翻訳機の裏付けとなる研究を扱う「バージョン情報」タブを追加しました。

3.6.3 では、より安全で軽くなりました。DeepL キーはこの端末にだけ残り（同期もされず、設定のエクスポートにも含まれません）、ブロックした単語は単語単位で一致し、Tab は古いテキストの訳を挿入せず、チャットのテキストはもう lingva.ml に送られず、ポップアップのコード量は 84 % 減りました。

3.6.0 では、設定をスイッチと色見本を中心に作り直し、各エンジンが準備できているかを表示するようになり、ポップアップは 43 のインターフェース言語すべてに収まるようになりました。

各リリースの変更点とその裏付けの計測は
[Releases](https://github.com/kilworks/kick-chat-translator/releases) と [CHANGELOG.md](CHANGELOG.md) にあります。

## 開発

<details>
<summary><b>ビルド、テスト、リリース</b></summary>
<br>

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # typecheck, lint, unit tests, build: the gate every package goes through
npm run build:firefox    # Firefox build, same dist/ folder
npm run package:all      # both zips, in release/
npm run dev              # HMR
```

ビルドは再現可能です。同じコミットからは、どのマシンでもバイト単位で同一の zip ができます。確認は、タグの `git archive` を空のフォルダでビルドしてハッシュを比べて行います。

[sister.txt](sister.txt) に挙げたファイルは、[Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) とバイト単位で同一です。そのどれかの修正は一度だけ行い、`node scripts/sister.mjs copy ../twitch-chat-translator` でコピーします。すべてのプルリクエストで走る Sister チェック（`.github/workflows/sister.yml`）が、もう一方のリポジトリの同名のブランチ、なければ master と比較します。

ユニットテストに加えて、43 のオフラインゲートがビルド済みの拡張機能を実際のブラウザに読み込み、操作して、その動作を検証します。ページはローカルで配信し、翻訳エンジンの応答もローカルです。Playwright が必要ですが、意図的に依存関係には入れていません。`node_modules` に Playwright が入っているフォルダを `UX_KIT` で指定するか、`npm i -D playwright` を実行してください。

```bash
node test/e2e/run-gates.mjs --headless                  # all 43, no window
node test/e2e/store-shots-fixture.mjs --lang=ja         # the store screenshots, in one listing language
node test/e2e/store-shots-fixture.mjs --gif             # English store screenshots, the README images and this GIF
```

インターフェースの文字列は `src/shared/i18n/`（ポップアップとオプション、英語の文をキーにしています）と `src/content/i18n/`（チャットのバー、id をキーにして英語の文を代替とします）にあり、言語ごとに 1 ファイルです。テストはすべてのファイルに完全なキーの集合を求めます。ストア向けの文章は [store/](store/) にあり、リリースはバージョンタグです。CI がビルドと検査を行って両方のストアに公開し、zip のビルド来歴に署名します（`gh attestation verify <zip> -R kilworks/kick-chat-translator`）。ストアのキーは公開ジョブだけが読め、そのジョブは何もインストールしません。Dependabot と OpenSSF Scorecard が依存関係とワークフローを監視します。脆弱性を報告するには [SECURITY.md](SECURITY.md) を参照してください。

技術スタック: Manifest V3、Vite 8、TypeScript 7、Preact 11、Tailwind 4。ビルドとリリースは Node 26 で行います。

</details>

<details>
<summary><b>検出、翻訳品質、負荷の計測</b></summary>
<br>

検出は、2 人の独立したアノテーターが注釈をつけた実際の Kick のチャットでも計測しています。そのチャットは他人のものなので、リポジトリには入れません。`test/e2e/capture-chat.mjs` と `test/e2e/real-bench.mjs` がローカルのフォルダにベンチを作り、`KCT_BENCH=<folder> npx vitest run src/content/realBench.test.ts` がその保留分の半分で計測します。`KCT_BENCH` がなければそのテストはスキップされます。`test/e2e/translation-quality.mjs` と
`test/e2e/translation-score.mjs` は、拡張機能と同じやり方でベンチの行を翻訳し、MQM のエラー表で採点します。`test/e2e/exclusivity-check.mjs` は、検出器の「この単語を書くのはこの言語だけ」というルールすべてを、単語頻度リストのある 42 言語分（OpenSubtitles、リポジトリの外に保管）と照合し、ほかの言語も書いてしまうルールを一覧にします。

`test/e2e/charge-chat.mjs` は、流れの速いチャットで拡張機能にかかるコストと、そのコストがセッション中に増えるかどうかを計測します。シード付きのチャットを指定したレートで再生し（`--debit`、`--duree`）、すべてのエンジンに指定した遅延、429 の連発、固まった呼び出しでローカルに応答し、一定間隔ごとに CPU、レイアウト、ヒープ、ノード、表示の遅延を採取して、ドリフトの判定を出します（`--temoin-seul` は拡張機能なしでページだけを動かし、`--recyclage` は Kick の一覧のように行を再利用します）。`--live --decouvrir` は Kick のライブ一覧で最も混んでいるチャンネルを順位づけし、`--live --chaine <name>` は kick.com で同じ計測を読み取り専用で行い、各メッセージを WebSocket のフレームから行になるまで計時します（`--moteur-reel` は実際のエンジンを使い、最長 15 分です）。

どの表にも載っていない行は、ブラウザ自身の検出器 `i18n.detectLanguage` で確認します。確実に判定できたものが優先され、こちらの推測は最有力候補が一致した場合にだけ採用され、それ以外は言語不明の行になります。この結果は、英語のスキップ、翻訳元の許可リスト、言語の国旗に反映されますが、エンジンに送る翻訳元言語には使いません。

</details>

<details>
<summary><b>研究: 端末内の言語識別</b>（一時停止中）</summary>
<br>

franc のフォールバックに置き換えるための、学習済みの言語分類器が `feat/lid-inference` ブランチにあります。どのリリースにも入っていません。新しいチャット 5,248 行で計測したところ、現状のブランチは Brave で検出コストを 27 % 下げ、Chrome と Firefox はほとんど変わりません。手元にある再学習済みのモデルなら、3 つすべてで 42 から 58 % 下がります。小さなニューラルネットワークも試しましたが、線形モデルを上回りませんでした。手法、結果、リリースまでに残る 7 項目: [docs/language-identification.md](docs/language-identification.md)。

</details>

## 関連プロジェクト

- [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator)、Twitch のチャット向けの同じ拡張機能
- [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request)、ユーザーから寄せられたリクエストと、それぞれに答えるために行った調査
- [kct-detection-langue](https://github.com/kilworks/kct-detection-langue)、言語識別の研究と、動くデモ
- [kick-translator-research](https://github.com/kilworks/kick-translator-research)、リアルタイムのチャット翻訳の言語的、構造的な限界を、この拡張機能で計測したもの
- [docs/han-detection.md](docs/han-detection.md)、中国語、日本語、広東語に関する変更の裏付けとなる計測

## 利用統計

![Kick Chat Translator と Twitch Chat Translator の利用統計](https://raw.githubusercontent.com/kilworks/kick-chat-translator/stats/stats.png)

毎日更新されます。ストアの合計は、拡張機能をインストールしたすべての人を数えます。割合は、匿名統計にオプトインしたユーザーだけから出しています（既定はオフ、[PRIVACY.md](PRIVACY.md) を参照）。3 人未満のグループは「その他」として表示されます。

## ライセンス

MIT。Kick とは関係ありません。
