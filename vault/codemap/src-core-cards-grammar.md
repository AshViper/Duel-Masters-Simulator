---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/cards/grammar.ts（2626行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

能力テキストの構文解析：字句解析（lexer.ts）で分けた語の並びを、誘発・条件・目的語・動詞の部品として読み、効果定義を組み立てる。

## トップレベル

- L12 type `SentenceFallback`
- L14 **export** fn `setSentenceFallback`
- L21 **export** fn `parseSentenceByGrammar`
- L30 **export** fn `getSentenceFallback`
- L35 **export** interface `GrammarResult`
- L53 type `Kind`
- L54 type `Zone`
- L61 class `Cur`
- L125 fn `splitBy`
- L139 interface `NP`
- L152 fn `parseZoneAt`
- L168 fn `addCost`
- L177 fn `parsePowerRel`
- L194 fn `parseNP`
- L471 fn `toTarget`
- L493 interface `Obj`
- L501 fn `parseFrom`
- L527 fn `parseCount`
- L536 fn `parseTotalLimit`
- L551 fn `parseObject`
- L566 interface `VerbPhrase`
- L572 fn `endMay`
- L577 fn `parseDest`
- L604 fn `parseVerbPhrase`
- L726 interface `Ctx`
- L736 interface `Group`
- L742 fn `refTarget`
- L748 fn `parseEffectSentence`
- L885 fn `parseFixedSentence`
- L1216 fn `parseDeckTopClause`
- L1244 fn `parseClause`
- L1298 fn `parseSpecialSentence`
- L1355 fn `parseDeckTopShield`
- L1378 fn `parseLookSentences`
- L1481 fn `parseEffectSentences`
- L1542 fn `flatten`
- L1549 interface `Trig`
- L1571 fn `parseTrigger`
- L1726 fn `parseTriggerList`
- L1767 interface `Cond`
- L1776 fn `parseOneCondition`
- L1936 fn `zoneHere`
- L1951 fn `parseConditions`
- L1974 fn `parseRestriction`
- L1986 fn `parseDuration`
- L2003 fn `parseStaticSentence`
- L2097 fn `parseRestrictionSentence`
- L2112 fn `parseEnterInstead`
- L2155 fn `parseInsteadBody`
- L2184 fn `parseReplacementSentence`
- L2231 fn `parsePer`
- L2255 fn `parseSelfCost`
- L2297 fn `parsePlaySelf`
- L2313 **export** fn `parseByGrammar`
- L2386 **export** fn `diagnoseFirstSentence`
- L2403 fn `parseEvolveHead`
- L2425 fn `merge`
- L2436 fn `parseReminderAsAbility`
- L2452 fn `readAbility`
- L2615 **export** fn `probeGrammar`

## メソッド

- L82 `peek`
- L85 `text`
- L89 `lit`
- L95 `any`
- L110 `try`
- L119 `rest`

