---
tags: [codemap, generated]
generated: 2026-12-25
---
# コード地図（316ファイル）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

250行以上のファイルは「地図」に関数・メソッドと行番号がある。小さいファイルは直接読んでよい。

| ファイル | 行 | 中身（先頭コメント / export / describe） | 地図 |
|---|---|---|---|
| `e2e/smoke.spec.ts` | 18 |  |  |
| `src/__scratch__/b4probe.test.ts` | 14 |  |  |
| `src/__scratch__/b5.test.ts` | 15 |  |  |
| `src/__scratch__/b5probe.test.ts` | 9 |  |  |
| `src/__scratch__/b6parse.test.ts` | 14 |  |  |
| `src/__scratch__/b6probe.test.ts` | 13 |  |  |
| `src/__scratch__/b7parse.test.ts` | 16 |  |  |
| `src/__scratch__/b7probe.test.ts` | 15 |  |  |
| `src/__scratch__/cover.test.ts` | 49 |  |  |
| `src/__scratch__/d.test.ts` | 1 |  |  |
| `src/__scratch__/dbg.test.ts` | 23 |  |  |
| `src/__scratch__/diag.test.ts` | 28 |  |  |
| `src/__scratch__/fetch.test.ts` | 34 |  |  |
| `src/__scratch__/jenny.test.ts` | 28 |  |  |
| `src/__scratch__/jprobe.test.ts` | 24 |  |  |
| `src/__scratch__/keep.test.ts` | 2055 | 古い言い回しの読み取り / DM-06 の古い言い回し / DM-07 の古い言い回し / DM-08 の古い言い回し | [[codemap/src-__scratch__-keep.test\|地図]] |
| `src/__scratch__/keys.test.ts` | 27 |  |  |
| `src/__scratch__/madogu.test.ts` | 19 |  |  |
| `src/__scratch__/measure.test.ts` | 33 |  |  |
| `src/__scratch__/measureSd1.test.ts` | 32 |  |  |
| `src/__scratch__/nown.test.ts` | 11 |  |  |
| `src/__scratch__/p30.test.ts` | 17 |  |  |
| `src/__scratch__/probe.test.ts` | 20 |  |  |
| `src/__scratch__/probe29.test.ts` | 14 |  |  |
| `src/__scratch__/sd1fetch.test.ts` | 26 |  |  |
| `src/__scratch__/sim.test.ts` | 81 |  |  |
| `src/__scratch__/snapshot.test.ts` | 22 |  |  |
| `src/core/ai/agentPick.ts` | 11 | vite.config から読まれるので、エンジンを import しない（エンジンを編集するたびに開発サーバーが再起動してしまう） |  |
| `src/core/ai/agentView.test.ts` | 102 | 外部AIとの対戦 |  |
| `src/core/ai/agentView.ts` | 175 | 外部のAI（Muse・Claude など）に渡す盤面。見えてよい情報だけを文にし、取れる行動は番号つきの選択肢にする。 |  |
| `src/core/ai/cpu.ts` | 251 | CPU AI。ゲーム状態を見て合法なアクションを1つ返す（1回の呼び出しで1手）。 | [[codemap/src-core-ai-cpu\|地図]] |
| `src/core/cards/abilityWordList.ts` | 35 | 能力語の一覧（design/ability-coverage.md の「特殊能力」352種から作った、並びは文字コード順）。 |  |
| `src/core/cards/cards.basic.test.ts` | 1351 | textParser / 能力テキストの読み取り / 読み取った効果がエンジンで動く / 能力テキストの読み取り（公式の書式・キーワード・フィルター） | [[codemap/src-core-cards-cards.basic.test\|地図]] |
| `src/core/cards/cards.classic.test.ts` | 3153 | 古い言い回しの読み取り / DM-06 の古い言い回し / DM-07 の古い言い回し / DM-08 の古い言い回し | [[codemap/src-core-cards-cards.classic.test\|地図]] |
| `src/core/cards/cards.deck13.test.ts` | 101 | ウラギリダムスの読み取り / ウラギリダムスの処理 / 追加の言い回し |  |
| `src/core/cards/cards.decks.test.ts` | 565 | deckCards / デッキのカードがすべて自動処理になる / savedCards / 読み取り | [[codemap/src-core-cards-cards.decks.test\|地図]] |
| `src/core/cards/cards.diagnose.test.ts` | 23 | 手動の能力の診断（diagnoseManualLine） |  |
| `src/core/cards/cards.engine.test.ts` | 3568 | engineMore / 読み取り / エンジンで動く / 別のコストでの使い方 | [[codemap/src-core-cards-cards.engine.test\|地図]] |
| `src/core/cards/cards.hardF.test.ts` | 367 | officialHardF | [[codemap/src-core-cards-cards.hardF.test\|地図]] |
| `src/core/cards/cards.hayabusa.test.ts` | 12 | 呪文面が公式データに無いツインパクト |  |
| `src/core/cards/cards.kizunaP.test.ts` | 16 | キズナ（公式の表記） |  |
| `src/core/cards/cards.lastD.test.ts` | 462 | officialLastD | [[codemap/src-core-cards-cards.lastD.test\|地図]] |
| `src/core/cards/cards.lastE.test.ts` | 288 | officialLastE | [[codemap/src-core-cards-cards.lastE.test\|地図]] |
| `src/core/cards/cards.manualG.test.ts` | 241 | breakShields の確認が二重に積まれない / officialManualG |  |
| `src/core/cards/cards.manualH.test.ts` | 166 | H担当：公式の文の自動処理 |  |
| `src/core/cards/cards.manualI.test.ts` | 124 | officialManualI |  |
| `src/core/cards/cards.newParser.test.ts` | 1010 | lexer / 語に分ける / 動詞の活用 / カッコ・カード名・能力語 | [[codemap/src-core-cards-cards.newParser.test\|地図]] |
| `src/core/cards/cards.official.test.ts` | 2481 | 公式の言い回し：読み取り / 公式の言い回し：挙動 / 公式の言い回し：2回目に足したもの / 公式の言い回し：3回目に足したもの（2023〜2024年の商品） | [[codemap/src-core-cards-cards.official.test\|地図]] |
| `src/core/cards/cards.realWorld.test.ts` | 20 | 実物が必要な文 |  |
| `src/core/cards/cards.restA.test.ts` | 177 | 公式の残りの手動カード |  |
| `src/core/cards/cards.restB.test.ts` | 241 | 残りの公式の文（B） |  |
| `src/core/cards/cards.restC.test.ts` | 356 | 公式カードの残り（restC） | [[codemap/src-core-cards-cards.restC.test\|地図]] |
| `src/core/cards/cards.restD.test.ts` | 387 | 残りの公式の文（D） | [[codemap/src-core-cards-cards.restD.test\|地図]] |
| `src/core/cards/cards.restDM26.test.ts` | 174 | DM-26〜32 の文 |  |
| `src/core/cards/cards.restDM33.test.ts` | 158 | DM-33〜35 / DM-36〜39 |  |
| `src/core/cards/cards.restDmc.test.ts` | 807 | DMC の旧カード | [[codemap/src-core-cards-cards.restDmc.test\|地図]] |
| `src/core/cards/cards.restE.test.ts` | 325 | 残りの公式の文（E） | [[codemap/src-core-cards-cards.restE.test\|地図]] |
| `src/core/cards/cards.restEZ.test.ts` | 76 | REST_EZ |  |
| `src/core/cards/cards.restEx01.test.ts` | 59 | ex01 |  |
| `src/core/cards/cards.restEx02.test.ts` | 44 | ex02 |  |
| `src/core/cards/cards.restEx03.test.ts` | 34 | ex03 |  |
| `src/core/cards/cards.restEx04.test.ts` | 40 | ex04 |  |
| `src/core/cards/cards.restEx05.test.ts` | 60 | ex05 |  |
| `src/core/cards/cards.restEx08.test.ts` | 99 | ex08 |  |
| `src/core/cards/cards.restEx10.test.ts` | 465 | ex10・ex09 / ex07 / ex06 | [[codemap/src-core-cards-cards.restEx10.test\|地図]] |
| `src/core/cards/cards.restEx12.test.ts` | 411 | ex11・ex12 | [[codemap/src-core-cards-cards.restEx12.test\|地図]] |
| `src/core/cards/cards.restEx14.test.ts` | 414 | ex13・ex14 | [[codemap/src-core-cards-cards.restEx14.test\|地図]] |
| `src/core/cards/cards.restEx15.test.ts` | 369 | ex15 | [[codemap/src-core-cards-cards.restEx15.test\|地図]] |
| `src/core/cards/cards.restEx16.test.ts` | 256 | ex16 | [[codemap/src-core-cards-cards.restEx16.test\|地図]] |
| `src/core/cards/cards.restEx17.test.ts` | 367 | ex17 | [[codemap/src-core-cards-cards.restEx17.test\|地図]] |
| `src/core/cards/cards.restEx18.test.ts` | 462 | ex18 | [[codemap/src-core-cards-cards.restEx18.test\|地図]] |
| `src/core/cards/cards.restExMisc.test.ts` | 18 | EX の残り |  |
| `src/core/cards/cards.restF.test.ts` | 314 | 残りの公式の文（F） / 残りの公式の文（F）その2 | [[codemap/src-core-cards-cards.restF.test\|地図]] |
| `src/core/cards/cards.restG.test.ts` | 309 | 残りの公式の文（G） | [[codemap/src-core-cards-cards.restG.test\|地図]] |
| `src/core/cards/cards.restH.test.ts` | 279 | 残りの公式の文（H） | [[codemap/src-core-cards-cards.restH.test\|地図]] |
| `src/core/cards/cards.restHA.test.ts` | 193 | officialRestHA の定義 |  |
| `src/core/cards/cards.restHB.test.ts` | 94 | REST_HB |  |
| `src/core/cards/cards.restHC.test.ts` | 179 | officialRestHC の定義 |  |
| `src/core/cards/cards.restI.test.ts` | 358 | 残り分I / 26RP4 境界主クゥオーン・ゲルド（ディメンジョン・セル） | [[codemap/src-core-cards-cards.restI.test\|地図]] |
| `src/core/cards/cards.restJ.test.ts` | 240 | rp11 / rp11 エンジンの追加 |  |
| `src/core/cards/cards.restK.test.ts` | 549 | rp10 | [[codemap/src-core-cards-cards.restK.test\|地図]] |
| `src/core/cards/cards.restL.test.ts` | 456 | rp09 | [[codemap/src-core-cards-cards.restL.test\|地図]] |
| `src/core/cards/cards.restM.test.ts` | 564 | rp08 | [[codemap/src-core-cards-cards.restM.test\|地図]] |
| `src/core/cards/cards.restMX.test.ts` | 187 | 足した仕組みがエンジンで動く |  |
| `src/core/cards/cards.restMY.test.ts` | 220 | 足した仕組みがエンジンで動く |  |
| `src/core/cards/cards.restN.test.ts` | 557 | rp07 | [[codemap/src-core-cards-cards.restN.test\|地図]] |
| `src/core/cards/cards.restO.test.ts` | 443 | rp06 | [[codemap/src-core-cards-cards.restO.test\|地図]] |
| `src/core/cards/cards.restP.test.ts` | 377 | rp05 | [[codemap/src-core-cards-cards.restP.test\|地図]] |
| `src/core/cards/cards.restPR.test.ts` | 30 | プロモの手動だった文 |  |
| `src/core/cards/cards.restR01.test.ts` | 129 | DMR の手動だった文 |  |
| `src/core/cards/cards.restRP.test.ts` | 40 | DMRPの手動だった文 |  |
| `src/core/cards/cards.restRPengine.test.ts` | 57 | DMRPの定義がエンジンで動く |  |
| `src/core/cards/cards.restSD.test.ts` | 44 | デッキ商品の定義がエンジンで動く |  |
| `src/core/cards/cards.restX.test.ts` | 921 | officialRestX（DMX-26） / officialRestX（DMX-25・DMR-23・DMX-24） | [[codemap/src-core-cards-cards.restX.test\|地図]] |
| `src/core/cards/cards.restX2.test.ts` | 520 | DMR-22 / DMX-23 / 種族として読み違えていた条件 | [[codemap/src-core-cards-cards.restX2.test\|地図]] |
| `src/core/cards/cards.restX3.test.ts` | 618 | DMR-21 / DMR-20 | [[codemap/src-core-cards-cards.restX3.test\|地図]] |
| `src/core/cards/cards.restY.test.ts` | 338 | DMX-22・DMR-19 | [[codemap/src-core-cards-cards.restY.test\|地図]] |
| `src/core/cards/cards.restY10.test.ts` | 27 | DMR-08s・DMX-12 |  |
| `src/core/cards/cards.restY11.test.ts` | 29 | DMR-08・DMX-13 |  |
| `src/core/cards/cards.restY12.test.ts` | 29 | DMR-07・DMX-11 |  |
| `src/core/cards/cards.restY13.test.ts` | 15 | DMX-08 |  |
| `src/core/cards/cards.restY14.test.ts` | 37 | DMR-04 / DMR-07：自分より小さいパワーだけ破壊する |  |
| `src/core/cards/cards.restY2.test.ts` | 331 | DMX-21・DMR-18 | [[codemap/src-core-cards-cards.restY2.test\|地図]] |
| `src/core/cards/cards.restY3.test.ts` | 352 | DMX-20・DMR-17・DMX-19 | [[codemap/src-core-cards-cards.restY3.test\|地図]] |
| `src/core/cards/cards.restY4.test.ts` | 148 | DMR-16・DMR-15・DMX-18 |  |
| `src/core/cards/cards.restY5.test.ts` | 83 | DMR-14・DMX-17 |  |
| `src/core/cards/cards.restY6.test.ts` | 64 | DMR-13・DMX-16 |  |
| `src/core/cards/cards.restY7.test.ts` | 42 | DMR-12・DMR-11 |  |
| `src/core/cards/cards.restY8.test.ts` | 64 | DMX-15・DMR-10 |  |
| `src/core/cards/cards.restY9.test.ts` | 55 | DMR-09・DMX-14 |  |
| `src/core/cards/cards.restZ.test.ts` | 119 | officialRestZ |  |
| `src/core/cards/cards.restZA.test.ts` | 230 | 残り組Aの定義 |  |
| `src/core/cards/cards.restZB.test.ts` | 233 | officialRestZB |  |
| `src/core/cards/cards.restZC.test.ts` | 290 | officialRestZC | [[codemap/src-core-cards-cards.restZC.test\|地図]] |
| `src/core/cards/cards.ruling.test.ts` | 15 | 各ターンに一度（公式Q&A 44212：使わなければ次の機会に使える） |  |
| `src/core/cards/cards.sample10.test.ts` | 308 | 例文10の読み取り / 例文10の動作 | [[codemap/src-core-cards-cards.sample10.test\|地図]] |
| `src/core/cards/cards.sample11.test.ts` | 303 | 例文11の読み取り / 例文11の動作 | [[codemap/src-core-cards-cards.sample11.test\|地図]] |
| `src/core/cards/cards.sample12.test.ts` | 308 | 例文12の読み取り / 例文12の動作 | [[codemap/src-core-cards-cards.sample12.test\|地図]] |
| `src/core/cards/cards.sample13.test.ts` | 490 | 例文13の読み取り / 例文13の動作 / 山札の上を表向きにし、そのコスト分までマナへ | [[codemap/src-core-cards-cards.sample13.test\|地図]] |
| `src/core/cards/cards.sample14.test.ts` | 197 | 例文14 / 言い方の揺れ（別表記） |  |
| `src/core/cards/cards.sample15.test.ts` | 330 | 例文15 | [[codemap/src-core-cards-cards.sample15.test\|地図]] |
| `src/core/cards/cards.sample16.test.ts` | 289 | 例文16 | [[codemap/src-core-cards-cards.sample16.test\|地図]] |
| `src/core/cards/cards.sample17.test.ts` | 154 | 例文17 |  |
| `src/core/cards/cards.sample18.test.ts` | 223 | 例文18 |  |
| `src/core/cards/cards.sample19.test.ts` | 140 | 例文19 |  |
| `src/core/cards/cards.sample20.test.ts` | 148 | 例文20：次の中から2回選ぶ（決断の呪文） / 手動で手札からバトルゾーンに出す時もマナを払う |  |
| `src/core/cards/cards.sample21.test.ts` | 389 | 例文21 / 効果の文の「サイキック」の絞り込み / レッドゾーン系の手動だった能力 | [[codemap/src-core-cards-cards.sample21.test\|地図]] |
| `src/core/cards/cards.sample22.test.ts` | 149 | 例文22 |  |
| `src/core/cards/cards.sample23.test.ts` | 253 | 例文23 | [[codemap/src-core-cards-cards.sample23.test\|地図]] |
| `src/core/cards/cards.sample24.test.ts` | 261 | 例文24 | [[codemap/src-core-cards-cards.sample24.test\|地図]] |
| `src/core/cards/cards.sample25.test.ts` | 592 | 例文25 / シビルカウントの「以下の能力が与えられる」と、期限つきの全体パワー低下 / アビス系の7文（コスト軽減・強制ブロック・マナから出す・捨てた呪文・墓地へ・かわりに・さら | [[codemap/src-core-cards-cards.sample25.test\|地図]] |
| `src/core/cards/cards.sample26.test.ts` | 262 | 例文26 | [[codemap/src-core-cards-cards.sample26.test\|地図]] |
| `src/core/cards/cards.sample27.test.ts` | 556 | 例文27 | [[codemap/src-core-cards-cards.sample27.test\|地図]] |
| `src/core/cards/cards.sample28.test.ts` | 490 | 例文28：読み取り / 例文28：挙動 | [[codemap/src-core-cards-cards.sample28.test\|地図]] |
| `src/core/cards/cards.sample30.test.ts` | 999 | 例文30：読み取り / 例文30：挙動 / 例文30：挙動（G城） / 例文30：挙動（覚醒） | [[codemap/src-core-cards-cards.sample30.test\|地図]] |
| `src/core/cards/cards.sample31.test.ts` | 535 | 例文31：読み取り / 例文31：挙動（依頼1） / 例文31：挙動（依頼2） / 例文31：挙動（依頼3） | [[codemap/src-core-cards-cards.sample31.test\|地図]] |
| `src/core/cards/cards.sample7.test.ts` | 141 | 例文7の読み取り / 例文7の動作 |  |
| `src/core/cards/cards.sample8.test.ts` | 127 | 例文8の読み取り / 例文8の動作 |  |
| `src/core/cards/cards.sample9.test.ts` | 221 | 例文9の読み取り / 例文9の動作 |  |
| `src/core/cards/cards.sd1b1.test.ts` | 517 | SD1その1の読み取り / SD1その1の動作 | [[codemap/src-core-cards-cards.sd1b1.test\|地図]] |
| `src/core/cards/cards.sd1b2.test.ts` | 415 | SD1その2の読み取り / SD1その2の動作 | [[codemap/src-core-cards-cards.sd1b2.test\|地図]] |
| `src/core/cards/cards.sd1b3.test.ts` | 398 | SD1その3の読み取り / SD1その3の動作 | [[codemap/src-core-cards-cards.sd1b3.test\|地図]] |
| `src/core/cards/cards.sd1b4.test.ts` | 513 | SD1その4の読み取り / SD1その4の動作 | [[codemap/src-core-cards-cards.sd1b4.test\|地図]] |
| `src/core/cards/cards.sd1b5.test.ts` | 456 | SD1その5の読み取り / SD1その5の動作 | [[codemap/src-core-cards-cards.sd1b5.test\|地図]] |
| `src/core/cards/cards.sd1b6.test.ts` | 554 | SD1その6の読み取り / SD1その6の動作 | [[codemap/src-core-cards-cards.sd1b6.test\|地図]] |
| `src/core/cards/cards.sd1b7.test.ts` | 602 | SD1その7の読み取り / SD1その7の動作 | [[codemap/src-core-cards-cards.sd1b7.test\|地図]] |
| `src/core/cards/cards.special.test.ts` | 1743 | hyperspatial / 読み取り / 覚醒・解除 / ドラグハート | [[codemap/src-core-cards-cards.special.test\|地図]] |
| `src/core/cards/cards.thirdface.test.ts` | 38 | 3面のドラグハート |  |
| `src/core/cards/customCard.test.ts` | 80 | オリジナルカード / 呪文と呪文のツインパクト |  |
| `src/core/cards/customCard.ts` | 83 | 利用者が画面で作るオリジナルカード。能力は公式と同じ書き方の日本語で書き、公式カードと同じ読み取りで自動処理にする。 |  |
| `src/core/cards/effects.ts` | 53 | 移動先ごとの情報。新しい移動先を足す時はここと MoveDest に1行足すだけで、 |  |
| `src/core/cards/grammar.ts` | 2626 | 能力テキストの構文解析：字句解析（lexer.ts）で分けた語の並びを、誘発・条件・目的語・動詞の部品として読み、効果定義を組み立てる。 | [[codemap/src-core-cards-grammar\|地図]] |
| `src/core/cards/labelFrames.ts` | 685 | 能力語の行と、その本文の行（または同じ行の続き）を組にして読む。 | [[codemap/src-core-cards-labelFrames\|地図]] |
| `src/core/cards/lexer.ts` | 503 | 能力テキストの字句解析：カードの能力の文を「語」に分け、語ごとに品詞（種類）と意味を付ける。 | [[codemap/src-core-cards-lexer\|地図]] |
| `src/core/cards/lineDefs.ts` | 1525 | 能力の文ごとの効果定義。 | [[codemap/src-core-cards-lineDefs\|地図]] |
| `src/core/cards/linePatterns.ts` | 1264 | 能力の文の「形」ごとの効果定義。lineDefs が1文ずつの定義なのに対し、こちらは枚数・コスト・文明・種族を文から取る。 | [[codemap/src-core-cards-linePatterns\|地図]] |
| `src/core/cards/officialClassic.ts` | 1089 | 初期の商品（DM-01〜）の古い言い回し。ほかの読み方で読めない行だけに使う（textParser の parseAbilityText・findLineDef）。 | [[codemap/src-core-cards-officialClassic\|地図]] |
| `src/core/cards/officialConvert.ts` | 545 | 公式カード検索の詳細（OfficialCardDetail）を、デッキ構築・対戦で使うカード定義に変換する。 | [[codemap/src-core-cards-officialConvert\|地図]] |
| `src/core/cards/officialHardF.ts` | 86 | 手動が残っていた公式カードの難しい文（F）。キーは文そのまま（lineDefKey は呼ばれる時に作る） |  |
| `src/core/cards/officialLastD.ts` | 149 | 手動が残っていた公式カードの文（3回目の担当分）。キーは文そのまま（lineDefKey は呼ばれる時に作る） |  |
| `src/core/cards/officialLastE.ts` | 103 | 手動が残っていた公式カードの文（最後の難しい分）。キーは文そのまま（lineDefKey は呼ばれる時に作る） |  |
| `src/core/cards/officialManualG.ts` | 145 | 手動が残っていた公式カードの文（G担当）。キーは文そのまま（lineDefKey は呼ばれる時に作る） |  |
| `src/core/cards/officialManualH.ts` | 64 | 手動が残っていた公式カードの文（H担当）。キーは文そのまま（lineDefKey は呼ばれる時に作る） |  |
| `src/core/cards/officialManualI.ts` | 86 | 再録で言い回しが違うだけで手動だった文（I担当）。定義は、自動で読めている元の文の読み取り結果と同じ |  |
| `src/core/cards/officialPatterns.ts` | 5152 | 公式カード検索で見つかった「まだ読めない言い回し」を足す場所。 | [[codemap/src-core-cards-officialPatterns\|地図]] |
| `src/core/cards/officialRestB.ts` | 164 | 手動が残っていた公式カードの文（残り分B）。キーは lineDefKey(文) |  |
| `src/core/cards/officialRestC.ts` | 66 | 手動が残っていた公式カードの文（残り分C）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestD.ts` | 72 | 手動が残っていた公式カードの文（新しい仕組みが要ったもの）。キーは lineDefKey(文) |  |
| `src/core/cards/officialRestDM26.ts` | 546 | DM-26〜32 で手動が残っていた公式カードの文（BUILT_IN_LINE_DEFS に混ぜる）。部品は officialRestX.ts。 | [[codemap/src-core-cards-officialRestDM26\|地図]] |
| `src/core/cards/officialRestDM33.ts` | 123 | DM-33〜39 の1文ごとの定義 |  |
| `src/core/cards/officialRestDM36.ts` | 175 | DM-36〜39 の1文ごとの定義 |  |
| `src/core/cards/officialRestDmc.ts` | 528 | 手動が残っていた公式カードの文（DMC：コロコロ・構築済みデッキの旧カード）。BUILT_IN_LINE_DEFS に混ぜる | [[codemap/src-core-cards-officialRestDmc\|地図]] |
| `src/core/cards/officialRestE.ts` | 241 | 手動が残っていた公式カードの文（新しい仕組みが要ったもの）。キーは lineDefKey(文) |  |
| `src/core/cards/officialRestEZ.ts` | 105 | 全商品の手動で残っていた文のうち、今ある部品で書けるもの |  |
| `src/core/cards/officialRestEx01.ts` | 93 | 手動が残っていた公式カードの文（ex01）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx02.ts` | 96 | 手動が残っていた公式カードの文（ex02）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx03.ts` | 89 | 手動が残っていた公式カードの文（ex03）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx04.ts` | 57 | 手動が残っていた公式カードの文（ex04）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx05.ts` | 26 | 手動が残っていた公式カードの文（ex05）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx08.ts` | 281 | 手動が残っていた公式カードの文（ex08）。BUILT_IN_LINE_DEFS に混ぜる | [[codemap/src-core-cards-officialRestEx08\|地図]] |
| `src/core/cards/officialRestEx10.ts` | 168 | 手動が残っていた公式カードの文（ex10・ex09・ex07・ex06）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx12.ts` | 114 | 手動が残っていた公式カードの文（ex11・ex12）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx14.ts` | 160 | 手動が残っていた公式カードの文（ex13・ex14）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx15.ts` | 132 | 手動が残っていた公式カードの文（ex15）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx16.ts` | 180 | 手動が残っていた公式カードの文（ex16）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestEx17.ts` | 350 | 手動が残っていた公式カードの文（ex17）。BUILT_IN_LINE_DEFS に混ぜる | [[codemap/src-core-cards-officialRestEx17\|地図]] |
| `src/core/cards/officialRestEx18.ts` | 255 | 手動が残っていた公式カードの文（ex18）。BUILT_IN_LINE_DEFS に混ぜる | [[codemap/src-core-cards-officialRestEx18\|地図]] |
| `src/core/cards/officialRestExMisc.ts` | 30 | 手動が残っていた公式カードの文（EX の残り）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestF.ts` | 235 | 手動が残っていた公式カードの文（残り分F）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestG.ts` | 158 | 手動が残っていた公式カードの文（残り分G）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestH.ts` | 183 | 手動が残っていた公式カードの文（残り分H）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestHA.ts` | 58 | 手動の文（全キャッシュを文字列順に並べた偶数番目）を定義した分。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestHB.ts` | 68 | 手動の文（文字列順の後半）のうち、今ある部品で書けるもの |  |
| `src/core/cards/officialRestHC.ts` | 47 | 手動の文のうち、今ある部品（小さな条件の追加まで）で書けるもの。 |  |
| `src/core/cards/officialRestI.ts` | 55 | 手動が残っていた公式カードの文（残り分I）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestJ.ts` | 141 | 手動が残っていた公式カードの文（rp11）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestK.ts` | 145 | 手動が残っていた公式カードの文（rp10）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestL.ts` | 100 | 手動が残っていた公式カードの文（rp09）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestM.ts` | 160 | 手動が残っていた公式カードの文（rp08）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestMX.ts` | 57 | エンジンに仕組みを足して自動化した文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestMY.ts` | 46 | エンジンに仕組みを足して自動化した文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestN.ts` | 142 | 手動が残っていた公式カードの文（rp07）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestO.ts` | 68 | 手動が残っていた公式カードの文（rp06）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestP.ts` | 58 | 手動が残っていた公式カードの文（rp05）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestPR.ts` | 235 | プロモ（promoy・corocoroy・spdeck・art）の手動だった文。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestR01.ts` | 262 | DMR-01・02・03・05（2013〜2014年の商品）で手動が残っていた公式カードの文。BUILT_IN_LINE_DEFS に混ぜる。 | [[codemap/src-core-cards-officialRestR01\|地図]] |
| `src/core/cards/officialRestRP01.ts` | 160 | DMRP-01〜03 の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestRP04.ts` | 104 | DMRP-04 の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestRP20.ts` | 225 | DMRP-20〜22 の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestSD.ts` | 244 | デッキ商品（DMD / DMSD / DMBD ほか）の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される） |  |
| `src/core/cards/officialRestX.ts` | 775 | DMX・DMR（2011〜2017年の商品）で手動が残っていた公式カードの文。 | [[codemap/src-core-cards-officialRestX\|地図]] |
| `src/core/cards/officialRestX01.ts` | 107 | DMX-01〜10（2011〜2013年の商品）で手動が残っていた公式カードの文。BUILT_IN_LINE_DEFS に混ぜる。 |  |
| `src/core/cards/officialRestY.ts` | 1024 | 公式カードの1文ごとの定義（DMX-22・DMR-19 より古い商品）。共通の部品は officialRestX.ts | [[codemap/src-core-cards-officialRestY\|地図]] |
| `src/core/cards/officialRestZ.ts` | 125 | 古い商品に残った手動の文（今ある部品で書けるもの） |  |
| `src/core/cards/officialRestZA.ts` | 85 | 手動が残っていた公式カードの文（残り組A）。BUILT_IN_LINE_DEFS に混ぜる |  |
| `src/core/cards/officialRestZB.ts` | 134 | 古い商品に残った手動の文（その2） |  |
| `src/core/cards/officialRestZC.ts` | 173 | 古い商品に残った手動の文（その3） |  |
| `src/core/cards/officialRestate.ts` | 102 | 公式の文のうち、言い回しだけが違うものを、すでに読める文に言い換える表（1行まるごと。textParser の parseAbilityText が、読めない行だけに使う） |  |
| `src/core/cards/registry.ts` | 93 | カードIDからカード定義を引く辞書。エンジン・UI 共通で使う。 |  |
| `src/core/cards/textParser.ts` | 5965 | 公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。 | [[codemap/src-core-cards-textParser\|地図]] |
| `src/core/cards/types.ts` | 3091 | カードの基本情報（カードデータ）の型定義。 | [[codemap/src-core-cards-types\|地図]] |
| `src/core/deck/deckShare.test.ts` | 35 | デッキの URL 共有 |  |
| `src/core/deck/deckShare.ts` | 75 | デッキ構成を URL で共有する。deckToText のテキストを URL のハッシュ（#deck=…）に入れる。 |  |
| `src/core/deck/deckText.test.ts` | 106 | parseDeckText / カード名の照合 / deckToText |  |
| `src/core/deck/deckText.ts` | 196 | AI やメモで書いたデッキリスト（表・箇条書き）のテキストから「カード名と枚数」を読み取る。 |  |
| `src/core/deck/defaultDecks.test.ts` | 24 | DEFAULT_DECKS |  |
| `src/core/deck/defaultDecks.ts` | 681 | 最初から用意しておくデッキ（デッキ一覧の「デフォルトデッキ」から追加する）。 | [[codemap/src-core-deck-defaultDecks\|地図]] |
| `src/core/deck/hallOfFame.test.ts` | 23 | 殿堂レギュレーション |  |
| `src/core/deck/hallOfFame.ts` | 154 | 公式の殿堂レギュレーション（2026/8/10 適用）。2026/12/22 に取得。 |  |
| `src/core/deck/rules.test.ts` | 86 | デッキ構成チェック / カード検索 / 同名の別イラスト版 / 何枚入れてもよいカード |  |
| `src/core/deck/rules.ts` | 157 | デッキ構成ルール。フォーマットごとに差し替えられる。 |  |
| `src/core/engine/effects.test.ts` | 425 | 常在効果 / 置換効果 / 誘発タイミング / ツインパクト | [[codemap/src-core-engine-effects.test\|地図]] |
| `src/core/engine/engine.test.ts` | 451 | ゲーム開始 / ターン進行 / 終わらない処理 / 誘発を1つずつ解決 | [[codemap/src-core-engine-engine.test\|地図]] |
| `src/core/engine/engine.ts` | 12005 | ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、 | [[codemap/src-core-engine-engine\|地図]] |
| `src/core/engine/facesNamed.test.ts` | 13 |  |  |
| `src/core/engine/gacha.ts` | 28 | ドギラゴン・ガチャ（DMD-34）／ドキンダム・ガチャ（DMD-35）の6つの目。出る確率は均等とする（中身は dmwiki で確認） |  |
| `src/core/engine/legal.ts` | 76 | 入力待ちでない時にターンプレイヤーが取れる合法アクションの一覧。 |  |
| `src/core/engine/loop.test.ts` | 55 | ループ証明 |  |
| `src/core/engine/loop.ts` | 121 | ループ証明：1周分の操作を記録し、もう1周同じ操作ができて増減が同じなら、相手の承認を得て勝敗がつくまでくり返す |  |
| `src/core/engine/order.test.ts` | 165 | 効果の処理順 / 各ターンに一度（公式Q&A 44212） / 置換効果が2つ以上ある時 |  |
| `src/core/engine/queries.ts` | 2495 | ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。 | [[codemap/src-core-engine-queries\|地図]] |
| `src/core/engine/queryCache.test.ts` | 25 |  |  |
| `src/core/engine/rng.ts` | 10 | 決定的な乱数（mulberry32）。状態を GameState に保存するので保存・復元・リプレイで再現できる。 |  |
| `src/core/engine/setup.ts` | 133 | PlayerSetup, NewGameOptions, createGame |  |
| `src/core/engine/simRegression.test.ts` | 75 | 大量対戦で見つかった不具合 / 身代わり |  |
| `src/core/engine/timing.test.ts` | 191 | 総合ルールの処理順 / 手動操作 |  |
| `src/core/engine/types.ts` | 604 | 対戦中のカード個体。同名カードでも iid で個別に識別する。 | [[codemap/src-core-engine-types\|地図]] |
| `src/core/print/proxyPdf.test.ts` | 59 | proxyLayout / buildPdf |  |
| `src/core/print/proxyPdf.ts` | 184 | プロキシカード印刷用の A4 レイアウトと、最小限の PDF 書き出し（外部ライブラリなし）。 |  |
| `src/core/testing/abilitySamples.ts` | 86 | 能力テキストの例文集（ユーザーが挙げた実際のカードの文）。 |  |
| `src/core/testing/cardHarness.ts` | 117 | FaceOpt, face, c, two, spell, lineFinder |  |
| `src/core/testing/fixtureCards.ts` | 243 | テスト専用のカード（アプリには含めない）。 |  |
| `src/db/backup.test.ts` | 61 | backup |  |
| `src/db/backup.ts` | 154 | カード・画像・デッキを1つの JSON ファイルに書き出し、別のブラウザ（GitHub Pages 版など）で読み込む。 |  |
| `src/db/db.ts` | 81 | SettingRow, MatchRecord, SavedGame, ImageRow, ParsedCardRow, AppDB |  |
| `src/db/imageCache.ts` | 125 | IndexedDB に保存した画像を object URL にして表示する。 |  |
| `src/main.tsx` | 18 | オリカの枠の文字（同梱するのでオフラインでも同じ見た目） |  |
| `src/net/agentLink.ts` | 41 | 外部のAIとの対戦：ブラウザから窓口（src/server/agentRoom.ts）へ盤面を送り、AIが選んだ番号を受け取る。 |  |
| `src/net/peer.ts` | 100 | PeerJS の薄いラッパー。シグナリングには PeerJS の公開サーバー（0.peerjs.com）を使い、 |  |
| `src/net/protocol.test.ts` | 49 | online protocol helpers |  |
| `src/net/protocol.ts` | 79 | オンライン対戦（PeerJS）でやり取りするメッセージ。 |  |
| `src/server/agentApi.ts` | 40 | 外部のAIとの対戦の窓口（ローカル版）。開発サーバーの /ai で動く。やり取りの中身は agentRoom.ts を参照。 |  |
| `src/server/agentRoom.ts` | 115 | 外部のAIとの対戦の部屋。盤面はブラウザが持っているので、ここは「ブラウザ ⇄ AI」の受け渡しだけをする。 |  |
| `src/server/dmApi.ts` | 43 | 公式カード検索の中継の本体（Vite のサーバーと、Pages 版のブラウザ内ブリッジで共有する）。 |  |
| `src/server/dmOfficial.test.ts` | 124 | 公式カード検索の解析 / 公式カードの変換 / 画像の中継 / 同名カードの効果をそろえる |  |
| `src/server/dmOfficial.ts` | 349 | デュエル・マスターズ公式カード検索（https://dm.takaratomy.co.jp/card/）の | [[codemap/src-server-dmOfficial\|地図]] |
| `src/server/parserHash.ts` | 27 | カードの読み取りに関わるコード（src/core）の指紋。変わったら、ブラウザに保存した読み取り結果を作り直す（appStore.ts） |  |
| `src/server/vitePlugin.ts` | 42 | 公式カード検索の中継。開発サーバー（npm run dev）とプレビュー（npm run preview）で動く。経路は dmApi.ts を参照。 |  |
| `src/store/appStore.ts` | 225 | 能力を読み終えたカード（同名カードをそろえる前）。1枚足した時に、ほかのカードを読み直さないために持つ |  |
| `src/store/battleStore.ts` | 220 | BattleMode, Opponent, NetBridge, setNetBridge, isCpuTurnPlayer, useBattle |  |
| `src/store/officialCards.ts` | 184 | isOfficialSaved, saveOfficialCard, repairBackImages, saveOfficialCards, saveAllPrintsOf, d |  |
| `src/store/onlineStore.ts` | 430 | OnlineRole, OnlineStatus, useOnline | [[codemap/src-store-onlineStore\|地図]] |
| `src/store/parsedCards.ts` | 98 | perCard, usePerCard, parseCards |  |
| `src/ui/App.tsx` | 109 | App |  |
| `src/ui/battleBackground.ts` | 56 | 対戦画面の背景画像（ユーザーが選んだ画像）。IndexedDB の images テーブルに Blob で保存する。 |  |
| `src/ui/cardLooks.ts` | 137 | カードの見た目の好み（カード名ごと）：どのイラストで表示するか、キラ加工をかけるか。 |  |
| `src/ui/components/AppShell.tsx` | 49 | アプリ全体の枠組み（design/app-ui.md）：左ナビ 64px ＋ 上部バー 48px ＋ メイン。対戦画面だけは枠なしの全画面。 |  |
| `src/ui/components/BridgeImport.tsx` | 55 | ブックマークレット（またはユーザースクリプトの「DMシミュへ保存」）を押したページ（公式の検索結果・カード詳細）に出ていたカードを、自動で保存する。 |  |
| `src/ui/components/CardDetail.tsx` | 280 | manualEffectTexts, manualDiags, manualLines, ManualLines, Modal, CardDetail | [[codemap/src-ui-components-CardDetail\|地図]] |
| `src/ui/components/CardEditor.tsx` | 332 | CardEditor | [[codemap/src-ui-components-CardEditor\|地図]] |
| `src/ui/components/CardFilter.tsx` | 67 | カード検索フォーム（デッキ構築・図鑑で共用）。2列にまとめて縦に伸ばさない |  |
| `src/ui/components/CardView.tsx` | 282 | CIV_COLOR, civGradient, CardSize, CardView | [[codemap/src-ui-components-CardView\|地図]] |
| `src/ui/components/DeckPicker.tsx` | 94 | デッキの代表カード（指定したカード、なければコストが一番高いカード）と文明ごとの枚数 |  |
| `src/ui/components/DeckTextImport.tsx` | 269 | DeckTextImport | [[codemap/src-ui-components-DeckTextImport\|地図]] |
| `src/ui/components/LoopBar.tsx` | 33 | ループ証明の記録中・承認待ちの帯 |  |
| `src/ui/components/ManualCopy.test.ts` | 11 |  |  |
| `src/ui/components/ManualCopy.tsx` | 69 | manualOf, groupManualLines, manualToText, ManualCopyButton |  |
| `src/ui/components/ManualDiag.tsx` | 29 | 手動の能力の「文のどこで読めなくなったか」を色分けして出す（未対応画面・カード詳細・公式検索で共用） |  |
| `src/ui/components/MoreOnScroll.tsx` | 28 | 長いカード一覧を、下へスクロールした分だけ描く（数千枚を一度に描くとブラウザが固まるため）。 |  |
| `src/ui/components/OfficialBridgePanel.tsx` | 87 | 中継サーバーのない版（GitHub Pages）で、公式サイトとつなぐ手順とブックマークレットを出す。 |  |
| `src/ui/components/OfficialConditions.tsx` | 134 | 公式カード検索の条件欄とページ送り（公式カード検索の画面と、デッキ構築の「公式から探す」で共通）。 |  |
| `src/ui/components/OfficialDetail.tsx` | 103 | OfficialDetail |  |
| `src/ui/components/OfficialPicker.tsx` | 142 | OfficialPicker |  |
| `src/ui/components/OnlineDeckChange.tsx` | 49 | オンライン対戦中にデッキを変える・編集する（次の対戦から。相手に知らせる） |  |
| `src/ui/components/ProxyPrintDialog.tsx` | 98 | ProxyPrintDialog |  |
| `src/ui/components/SleevePicker.tsx` | 70 | スリーブの見本1枚 |  |
| `src/ui/cutoutImage.test.ts` | 36 | cutoutWhite |  |
| `src/ui/cutoutImage.ts` | 93 | 形が四角でないカード（最終禁断：5枚が十字に並んだ画像）の、カードのない部分を透過する。 |  |
| `src/ui/officialApi.ts` | 45 | 公式カード検索の中継（/dm-api/*）を呼ぶ小さなヘルパー |  |
| `src/ui/officialBridge.ts` | 259 | 中継サーバーのない環境（GitHub Pages 版）で公式カード検索を使うための「ブリッジ」。 | [[codemap/src-ui-officialBridge\|地図]] |
| `src/ui/proxyPrint.ts` | 204 | デッキからプロキシ印刷用の A4 PDF を作る。 |  |
| `src/ui/screens/Battle.tsx` | 1549 | BattleScreen | [[codemap/src-ui-screens-Battle\|地図]] |
| `src/ui/screens/BattleSetup.tsx` | 115 | BattleSetupScreen |  |
| `src/ui/screens/Coverage.tsx` | 127 | CoverageScreen |  |
| `src/ui/screens/DeckBuilder.tsx` | 418 | DeckBuilderScreen | [[codemap/src-ui-screens-DeckBuilder\|地図]] |
| `src/ui/screens/Home.tsx` | 258 | HomeScreen, DeckListScreen | [[codemap/src-ui-screens-Home\|地図]] |
| `src/ui/screens/Library.tsx` | 218 | LibraryScreen |  |
| `src/ui/screens/Menus.tsx` | 323 | SettingsScreen, HistoryScreen | [[codemap/src-ui-screens-Menus\|地図]] |
| `src/ui/screens/OfficialSearch.tsx` | 124 | OfficialSearchScreen |  |
| `src/ui/screens/Online.tsx` | 189 | OnlineScreen |  |
| `src/ui/screens/battleDrag.test.ts` | 65 | B・A・D を手札から出す時に使い方を選ぶ / 支払うマナを自分で選ぶ |  |
| `src/ui/screens/battleDrag.ts` | 124 | ドラッグの落とし先。盤面の要素に data-drop="zone:0:mana" / "card:<iid>" / "plate:1" で付ける |  |
| `src/ui/screens/battleFlights.tsx` | 199 | CardFlights |  |
| `src/ui/screens/battleFx.tsx` | 645 | ForbiddenSeals, ActionFx | [[codemap/src-ui-screens-battleFx\|地図]] |
| `src/ui/sleeves.ts` | 97 | スリーブ（カードの裏面の見た目）。 |  |
| `src/virtual.d.ts` | 5 |  |  |
