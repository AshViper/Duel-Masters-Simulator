---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/cards/lexer.ts（501行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

能力テキストの字句解析：カードの能力の文を「語」に分け、語ごとに品詞（種類）と意味を付ける。

## トップレベル

- L12 **export** type `VerbForm`
- L37 **export** type `PlayerWord`
- L38 **export** type `NounWord`
- L43 **export** type `StatWord`
- L44 **export** type `CompareWord`
- L45 **export** type `QuantWord`
- L46 **export** type `DemoWord`
- L47 **export** type `RelWord`
- L48 **export** type `TimeWord`
- L49 **export** type `ConjWord`
- L50 **export** type `AuxWord`
- L51 **export** type `AdvWord`
- L52 **export** type `AdjWord`
- L54 **export** type `AdjForm`
- L56 **export** type `Token`
- L84 **export** type `TokenKind`
- L87 type `Entry`
- L147 type `VerbClass`
- L191 **export** fn `conjugate`
- L233 fn `add`
- L269 **export** fn `normalizeForLexer`
- L290 fn `closing`
- L300 fn `dictWordAt`
- L306 fn `readAt`
- L366 fn `tokenizeNormalized`
- L408 **export** fn `tokenize`
- L425 **export** fn `registerRaces`
- L433 **export** fn `isRaceWord`
- L444 **export** fn `formatTokens`
- L448 fn `formatToken`
- L480 **export** fn `unknownStats`

## switch の case（`ラベル:行`）

### formatToken
player:450 · zone:451 · noun:452 · stat:453 · civ:454 · number:455 · count:456 · compare:457 · quant:458 · demo:459 · rel:460 · time:461 · adv:462 · adj:463 · verb:464 · aux:465 · conj:466 · particle:467 · keyword:468 · punct:469 · cardName:470 · icon:471 · label:472 · quote:473 · reminder:474 · word:475

