---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/cards/lexer.ts（503行）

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
- L292 fn `closing`
- L302 fn `dictWordAt`
- L308 fn `readAt`
- L368 fn `tokenizeNormalized`
- L410 **export** fn `tokenize`
- L427 **export** fn `registerRaces`
- L435 **export** fn `isRaceWord`
- L446 **export** fn `formatTokens`
- L450 fn `formatToken`
- L482 **export** fn `unknownStats`

## switch の case（`ラベル:行`）

### formatToken
player:452 · zone:453 · noun:454 · stat:455 · civ:456 · number:457 · count:458 · compare:459 · quant:460 · demo:461 · rel:462 · time:463 · adv:464 · adj:465 · verb:466 · aux:467 · conj:468 · particle:469 · keyword:470 · punct:471 · cardName:472 · icon:473 · label:474 · quote:475 · reminder:476 · word:477

