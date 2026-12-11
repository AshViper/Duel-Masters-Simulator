---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/cards/grammar.ts（2620行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

能力テキストの構文解析：字句解析（lexer.ts）で分けた語の並びを、誘発・条件・目的語・動詞の部品として読み、効果定義を組み立てる。

## トップレベル

- L12 type `SentenceFallback`
- L14 **export** fn `setSentenceFallback`
- L21 **export** fn `parseSentenceByGrammar`
- L30 **export** fn `getSentenceFallback`
- L35 **export** interface `GrammarResult`
- L52 type `Kind`
- L53 type `Zone`
- L60 class `Cur`
- L124 fn `splitBy`
- L138 interface `NP`
- L151 fn `parseZoneAt`
- L167 fn `addCost`
- L176 fn `parsePowerRel`
- L193 fn `parseNP`
- L470 fn `toTarget`
- L492 interface `Obj`
- L500 fn `parseFrom`
- L526 fn `parseCount`
- L535 fn `parseTotalLimit`
- L550 fn `parseObject`
- L565 interface `VerbPhrase`
- L571 fn `endMay`
- L576 fn `parseDest`
- L603 fn `parseVerbPhrase`
- L725 interface `Ctx`
- L735 interface `Group`
- L741 fn `refTarget`
- L747 fn `parseEffectSentence`
- L884 fn `parseFixedSentence`
- L1210 fn `parseDeckTopClause`
- L1238 fn `parseClause`
- L1292 fn `parseSpecialSentence`
- L1349 fn `parseDeckTopShield`
- L1372 fn `parseLookSentences`
- L1475 fn `parseEffectSentences`
- L1536 fn `flatten`
- L1543 interface `Trig`
- L1565 fn `parseTrigger`
- L1720 fn `parseTriggerList`
- L1761 interface `Cond`
- L1770 fn `parseOneCondition`
- L1930 fn `zoneHere`
- L1945 fn `parseConditions`
- L1968 fn `parseRestriction`
- L1980 fn `parseDuration`
- L1997 fn `parseStaticSentence`
- L2091 fn `parseRestrictionSentence`
- L2106 fn `parseEnterInstead`
- L2149 fn `parseInsteadBody`
- L2178 fn `parseReplacementSentence`
- L2225 fn `parsePer`
- L2249 fn `parseSelfCost`
- L2291 fn `parsePlaySelf`
- L2307 **export** fn `parseByGrammar`
- L2380 **export** fn `diagnoseFirstSentence`
- L2397 fn `parseEvolveHead`
- L2419 fn `merge`
- L2430 fn `parseReminderAsAbility`
- L2446 fn `readAbility`
- L2609 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

