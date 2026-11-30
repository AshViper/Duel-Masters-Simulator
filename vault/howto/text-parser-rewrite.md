---
tags: [howto, parser]
updated: 2026-11-27
---
# 能力テキストの読み取りの作り替え（字句解析 → 構文解析 → 効果定義）

`textParser.ts`（正規表現で文の形ごとに読む方式、約3200行）を、語の並びから組み立てる方式に**作り替える**（[[decisions]] 2026-11-27）。

## 段階
1. **字句解析** `src/core/cards/lexer.ts` … できた（2026-11-27）
2. **構文解析＋効果定義への変換** `src/core/cards/grammar.ts` … 最初の版ができた（2026-11-27）。いまは **textParser で読めなかった行と、一部だけ読めて手動の効果が残った行** を読む（`parseAbilityText` の最後の受け皿。`readByGrammar`）。grammar で全部読めたら textParser の結果を取り消して置き換える
3. grammar で読める形を広げ、読める範囲の textParser の正規表現を消していく … **2026-11-30 に grammar を先に読む順番に切り替えた**（`parseAbilityText` の本文の行）。次は使われなくなった正規表現を見つけて消す
   - 2026-11-30：カバレッジ（`@vitest/coverage-v8`。切り替え前＝`GRAMMAR_AUDIT` を付けて textParser 先、後＝ふつう）で比べると、使われなくなった textParser の行は63行だけ。正規表現の分岐として丸ごと消せたのは進化元（evoCivs・evo の18行）だけ
   - 消す前に、その正規表現が受け付ける書き方を一通り並べて grammar が同じ結果を出すか確かめる（テストで通らないだけでは、別の書き方を grammar が読めない可能性が残る）
   - 消せない一番の理由：grammar は読めない効果の文を textParser の parseSentence に任せている（sentenceFallback）。止めると「同じ」が 239→162 行になる＝約77行がこれに頼っている。正規表現を大きく減らすには、まず grammar の効果の文の部品を増やして sentenceFallback に頼る行を減らす
   - 任せている文の集め方：`GRAMMAR_FALLBACK_LOG=<ファイル> npx vitest run src/core/cards` で、textParser に任せた効果の文がファイルに書かれる。その中で grammar が1文だけでも読めない文（`setSentenceFallback(null)` にして `parseByGrammar(文, 'spell')` が null）が部品にすべき文
   - 2026-11-30：1文だけでも読めない文 83→66種類（`parseFixedSentence`：手札を捨てる3形・シールドをブレイク・ゲームに勝つ・山札から引く・相手が自分で選んで破壊・「〜につき」のくり返し・期間つきの禁止。名詞句：「「X」を持つ」「〜以外の」）→ 40種類（動かす節の「タップして」・シールド化・このカードを出す・タップまたはアンタップ、メクレイド・GR召喚・山札の上／一番下から置く・墓地を山札へ・移動元が先の目的語、名詞句のパワー比べ・一番大きい／小さい・サイキック・クリーチャー、期間「次の相手のターン中」）→ 27種類（名詞句：進化クリーチャーでない・クロスギアをクロスしている・ドラグハート・下にあった・その数字と同じコスト、「新しいシールドとして置く」、「選んで破壊し、」、2つ目からの節で決まった文、その攻撃の後、数字を選ぶ、期間つきの与える・離れない、「〜はすべて、攻撃もブロックもできない」）→ 19種類（合計の上限 maxTotalCost／maxTotalPower／maxTotalPowerOfSource、封印、「このクリーチャーに含まれるカード1枚につき」、「このターンに破壊された」、「ゲームに負けず、勝てない」）→ 12種類（1枚ごとの決まった文：含まれるカードの枚数まで山札からマナ、各プレイヤーのシールドを残す、ゴッドのリンクを外す、墓地とマナの入れ替え、クロスギアをクロス、2つのゾーンから最大1枚ずつ下に置く、各ターン1度しか攻撃もブロックもできない）。残りは前の文の結果を細かく指す文（「こうして〜」「表向きにした」「その枚数より」）や「各プレイヤーは、〜」の特殊な文
   - 比べる時の落とし穴：`parseAbilityText` は grammar 優先なので、textParser の本当の結果は `GRAMMAR_AUDIT=<ファイル>` を付けて動かした時だけ得られる
   - 2026-11-30（2回目）：textParser に任せる文を12種類まで減らしてからカバレッジを比べると、使われなくなった行は119行。正規表現が受け付ける書き方を並べて grammar 単独で同じ結果になることを確かめ、parseSentence の8分岐（下にあったカード・2つのゾーンから最大1枚ずつ・墓地とマナの入れ替え・パワーの合計がこのクリーチャー以下・相手の手札を見て選ぶ2つ・含まれるカードの枚数まで・このカードを出す）を消した
   - **逆向きの受け渡し**：textParser の `parseSentence` は、正規表現（`parseSentenceByRegex`）に当たらなければ grammar の `parseSentenceByGrammar` で読む。選択肢（▶）・補足説明など textParser の中から呼ばれる文でも、消した正規表現のかわりに grammar が読む。grammar から textParser に任せる文（sentenceFallback）は正規表現だけ（往復させない。往復させると「AすべてとBをすべてタップする。〜それらは」の組み合わせが間違った形で読めてしまった）
   - grammar から textParser に任せる文には、文脈（「その」「それ」が誘発の原因・前の文で選んだカードを指せるか）を渡す（`setSentenceFallback((x, ref) => …)`。textParser は読む間だけ refCtx に入れる）。渡さないと前の行の読み取りの状態のまま読み、「相手のクリーチャーが攻撃する時、そのクリーチャーと〜を破壊する」の「その」が選んだカードになっていた
   - 前の文の効果が対象を2つ以上持ち、次の文が「それら」で指す時は grammar は読まない（どちらを指すか表せない）
   - 「〜（自分自身）を〜に置いてもよい。そうしたら、〜」は ifChosen で包まない（selfAction は選んだカードを記録しないので、包むと続きが行われない）
   - grammar は自分自身以外を超次元ゾーンに置く文を読まない（相手のクリーチャーは置けない。textParser の専用の読み取りに任せる）
   - 正規表現を消した行は、audit（textParser 先）で別の部品が拾って「違う」に出ることがある（進化元は parseEvolveSpec が evolveSpec として拾う）。実際は grammar が先に読むので動きは変わらない
4. 既存のテスト（`src/core/cards/*.test.ts`）がすべて grammar で通るようになったら、textParser を置き換える

## 進み具合の測り方（段階3〜4）
- `npm run grammar:audit` → `vault/reports/grammar-audit.md`。全テストのカード文のうち、textParser が読めた行を grammar だけでも読めるかを「同じ／違う／読めない」で数え、読めない行を文の頭（「〜時、」）ごとに多い順に並べる。**大きいので grep で引く**
- 2026-11-30：595行中 同じ 163 / 違う 4 / 読めない 428 → 同日 173 / 6 / 416（条件「〜があれば／なければ」、選んだクリーチャーとのバトル、選んだカードへの期間つき制限、自分自身の誘発（破壊された・離れた・ブロックした・タップした・攻撃された・バトルに勝った）を追加）。違う4行は意味が同じ（任意の包み方の違い、ドラゴンに cardType: creature が付く） → 177 / 8 / 410（「〜時または〜時、」のつないだ誘発、召喚によって出た時、相手に選ばれた時）→ 208 / 5 / 382（主語つきの他のクリーチャーの誘発、「各ターンに一度、」「各ターン、〜はじめて」、常在効果の文 `parseStaticSentence`（与える・パワー±・ブロックされない・攻撃されない、前に条件や「自分のターン中、」））→ 218 / 5 / 373（名詞句：ツインパクト・「A または B」の種族・「魔導具クリーチャー」、数の条件「〜がN枚以上あれば／以下なら／なければ」、下にあるカードの数・墓地に置く、選んだカードに「X」を与える（出す効果なら grant にまとめる））→ 245 / 5 / 348（GrammarResult に card（evolvesFrom・neoEvolution・attackSwap・evolveSpec）を足し、進化・NEO進化・侵略・革命チェンジの見出し `parseEvolveHead`、文明の「、または」並び）→ 255 / 5 / 340（常在効果：コストの増減 costMod・「相手は呪文を唱えられない」cannotCast・「パワーを+Nし、「A」を与える」、破壊される時の置換（マナ・山札の上／下へ）、名詞句「光ではない」「サムライ・カード」）→ 253 / 5 / 338（全596行。別の作業でテストのカード文が減った）（山札を見る：「そのうちの1枚を〜加え、残りを〜」、「選ぶ」のない「〜を1体、手札に加えてもよい」）
- 「違う」の多くは grammar が `cardType: 'creature'` まで付ける・任意の包み方が違うだけで、意味は同じ。「召喚によって出た時」の2行は **grammar のほうが正しい**（textParser は召喚の条件を落としていた）
- **読めない理由の内訳**（レポートの「読めなくなる文」。1文目は誘発で止まったか本文で止まったかを `diagnoseFirstSentence` で分ける）：誘発の言い方・クリーチャーの常在効果がいちばん多い（約270行。能力語の本体＝進化・革命チェンジ・NEO進化・ニンジャ・シンパシーなど、「各ターンに一度、」、常在効果（コストを少なく・攻撃できない条件・パワー+）を含む）。次が本文の山札の上を見る文・前の文の結果を指す文・パワーを変える文・数を数えて使う文
- 部品を足す順の方針：誘発 → 常在効果の文 → 本文の部品。能力語の本体（altPlay など）は textParser の専用の読み取りが担っているので最後
- 進め方：レポートの多いまとまりから grammar の部品を足す → audit で「同じ」が増え「違う」が増えていないことを確かめる。「同じ」になった形の textParser の正規表現は消してよい
- 仕組み：環境変数 `GRAMMAR_AUDIT` があるとき、`parseAbilityText` が行ごとに `auditGrammar` で記録する（ブラウザでは何もしない）

## 構文解析（grammar.ts）の作り
- 入口 `parseByGrammar(line, kind, applyKeywordLine)` → `GrammarResult`（keywords / abilities / statics / replacements / handTriggers）。読めない語が残れば null（呼んだ側で手動処理）
- 部品：誘発 `parseTrigger`、条件 `parseConditions`（「〜いて、〜あれば、」をつなぐ）、名詞句 `parseNP`、目的語 `parseObject`、移動先 `parseDest`、動詞句 `parseVerbPhrase`、文のまとまり `parseEffectSentences`（任意・「そうしたら」・「その後」・「自分が勝ったら」）
- 決まった形：追加ターン・カードを引く・ガチンコ・山札から新しいシールド（`parseSpecialSentence`）、山札を見る3文（`parseLookSentences`）、攻撃の制限・期間（`parseRestriction` `parseDuration`）、出る時の置換（`parseEnterInstead`）、離れる時の置換（`parseReplacementSentence`）、手札にある間の誘発（`parsePlaySelf`）
- 行の頭の「能力語：」は見出しとして外して本文を読む。知らないキーワード＋補足説明は、補足説明を能力として読む
- 意味の分からないアイコン（{l} など）や行頭のラベルが残る行は読まない
- `Cur.try(() => …)` で読みかけを戻す。`c.lit(a) && c.kind(b)` のように2つ以上つなぐ時は必ず `c.try` で包む（途中で失敗すると語を消費したままになる）

## 字句解析の使い方
- `tokenize(line)` → `Token[]`。`formatTokens(tokens)` で `相手[player:opponent] の[p] クリーチャー[noun:creature] …` の1行にして確かめる
- 語の種類（`kind`）：player / zone / noun / stat / civ / number / count / compare / quant / demo / rel / time / adv / adj / verb / aux / conj / particle / keyword / punct / cardName / quote / reminder / icon / word（未知語）
- 動詞は `{ lemma: '破壊する', form: 'renyo' }` のように見出し語と活用形を持つ。活用形は `VerbForm`（plain / renyo / te / ta / cannot / passiveNai / causative …）
- カッコ（補足説明）・「」は中身も語に分けて `children` に入る
- 能力語は `abilityWordList.ts`（352語）から1語にまとめる

## 辞書の足し方
- `lexer.ts` の表（`NOUNS` `VERBS` `AUXES` など）に1行足す。動詞は見出し語と活用の種類（suru / ichidan / godan）だけ書けば活用形は自動
- 同じ表記はファイルの上の表が優先（名詞・動詞 ＞ 能力語）
- 辞書にないカタカナ語は1語の `word` として残す（種族名・カード名の候補。構文解析で「〜の〇〇を」の位置から種族と判断する予定）

## 確かめ方
- `npx vitest run src/core/cards/cards.newParser.test.ts -t lexer`（テストのカード文で未知語 5% 未満を確認）
- `npm run lexer:report` → `vault/reports/lexer-report.md`（未知語の多い順・未対応の能力語の文の分かれ方）。**大きいので grep で引く**

## 構文解析の目標の文
ユーザーが挙げた文は **`src/core/testing/abilitySamples.ts`（例文集）** にまとめてある。新しい例文は末尾に足す。
- 字句解析のテストで、例文の未知語が種族名（`SAMPLE_RACES`）だけであることを確かめている
- `npm run lexer:report` のレポートの「例文集」に、各行の分かれ方と、今の読み取り（textParser＋grammar）でも手動になる行（★）が出る。grammar を入れる前は44行中21行が★、入れた後は0行
- その21行の読み取りとエンジンでの動作は `src/core/cards/cards.newParser.test.ts` の grammar で確かめている

正解をメモしておく文（ほかは構文解析を作る時に決める）：
- 「ドルスザクを４体まで、自分の手札または墓地からコストを支払わずに召喚してもよい。」
  → 任意で `playFree`、target `{ owner: 'self', zone: 'hand', extraZones: ['graveyard'], count: 4, upTo: true, filter: { race: 'ドルスザク', cardType: 'creature' } }`
- 「このターンの後で自分のターンをもう一度行う。」→ `extraTurn`（textParser の正規表現は「後に／後、」と「もう一度自分のターン」の語順しか読めない）
- 「xB次の自分のターンの終わりまで、〜」はラベル xB の能力の本文。同じカードの「このクリーチャーにxB能力を与える」と対になる

## 落とし穴
- 「AすべてとBをすべてタップする。次の〜、それらはアンタップしない」：textParser は「それら」をタップごとに付ける（直前にタップしたカードを指すため）。grammar で2つの目的語を1つの文にまとめると最後のタップにしか付かず動きが変わるので、この形は textParser に任せている
- 墓地のエレメント（「自分の墓地から出す」）には element を付けない（textParser と同じ。手札のエレメントには付く）
- 「その数字と同じコスト」は refCost（直前に選んだカードと比べる）より先に costIsChosenNumber として読む
- parseNP は行頭の「この」「それ」を自分自身・選んだカードとして先に読む。「このクリーチャーよりパワーが小さい〜」のように「この」で始まる修飾は、その手前（parsePowerRel）で試す
- 行頭のキーワード（「アビス・メクレイド」「GR召喚」）は parseByGrammar がキーワード能力として読もうとして止まる。効果の文の頭になるキーワードは本文に回す
- 「そのうち」は1語（demo:among）。lit('その', 'うち') では当たらない。語の分かれ方は formatTokens で先に確かめる
- 残りの「山札を見る」行は、行き先が2つ以上（「1枚を手札に、もう1枚をマナに」）か、めくったカードで分かれる（「それが〜なら〜。それ以外なら〜」）形。lookAtTop では表せないので、新しい効果の組み立てが要る
- 「自分の〜クリーチャーが出た時／攻撃する時」は自分自身も含む（onSummon と onOtherSummon の2つ。条件の filter も両方に付ける）。「このクリーチャーまたは〜」の時だけ、自分自身の誘発に filter を付けない（textParser と同じ）
- 誘発が2つになる能力に「各ターンに一度」が付く時は onceKey を付けて合わせて数える
- 残りのいちばん大きなまとまりは「誘発の段階」の約230行。多くは能力語の本体（進化・革命チェンジ・NEO進化・ニンジャ・シンパシー・マナ武装など）。進化・NEO進化・侵略・革命チェンジは GrammarResult.card で表せるようになった。altPlays（リサイクルなど）はまだない
- audit はカード自体に付く情報（`CARD_INFO_KEYS`：evolvesFrom・attackSwap・selfCost など）も行ごとの変化で比べる。比べないと、何も出さない grammar が「同じ」になってしまう
- 「〜してもよい。そうしたら、〜」は `ifChosen` で包む（実際に行った時だけ続きを行う）。以前の grammar は包まずに続けていた（2026-11-30 に修正）
- 効果文を textParser の `parseSentence` に任せた（sentenceFallback）時、「〜てもよい」の任意が落ちることがある。1文なら readAbility で能力ごと任意にしている
- grammar を足す時は、今まで手動だった行を誤って自動処理にしていないか確かめる（全テスト＋ `design/ability-coverage.md` の未対応の文を流す）
- 英字1〜3文字の能力のラベル（xB、a、k など）は `label`。「〜能力」の前か、行の頭で後ろが日本語の時だけ。能力語（GR召喚など）のほうが長ければそちらを使う
- 漢字の種族名（魔導具・紅蓮族など）も辞書に入れず `word` のまま。名詞の位置に来たら種族として扱う
- カタカナ語の途中では切らないが、能力語の後ろに辞書の語が続く時は切る（区切りが抜けた「スピードアタッカーパワーアタッカー+5000」）
- 一段動詞の連用形は語幹だけ（「加え」「見」）なので、短い表記が他の語の途中に当たることがある。おかしな切れ方を見つけたらテストに足す
- 「まで」は aux:until 1つで、「2枚まで」（〜まで選べる）と「ターンの終わりまで」（期間）の区別は構文解析でする
- 「中」は rel:in。「その中から」「攻撃中」「ターン中」の区別は構文解析でする
