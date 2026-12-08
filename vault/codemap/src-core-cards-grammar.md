---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/cards/grammar.ts（2592行）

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
- L535 fn `parseObject`
- L550 interface `VerbPhrase`
- L556 fn `endMay`
- L561 fn `parseDest`
- L588 fn `parseVerbPhrase`
- L710 interface `Ctx`
- L720 interface `Group`
- L726 fn `refTarget`
- L732 fn `parseEffectSentence`
- L869 fn `parseFixedSentence`
- L1186 fn `parseDeckTopClause`
- L1214 fn `parseClause`
- L1268 fn `parseSpecialSentence`
- L1325 fn `parseDeckTopShield`
- L1348 fn `parseLookSentences`
- L1451 fn `parseEffectSentences`
- L1512 fn `flatten`
- L1519 interface `Trig`
- L1541 fn `parseTrigger`
- L1692 fn `parseTriggerList`
- L1733 interface `Cond`
- L1742 fn `parseOneCondition`
- L1902 fn `zoneHere`
- L1917 fn `parseConditions`
- L1940 fn `parseRestriction`
- L1952 fn `parseDuration`
- L1969 fn `parseStaticSentence`
- L2063 fn `parseRestrictionSentence`
- L2078 fn `parseEnterInstead`
- L2121 fn `parseInsteadBody`
- L2150 fn `parseReplacementSentence`
- L2197 fn `parsePer`
- L2221 fn `parseSelfCost`
- L2263 fn `parsePlaySelf`
- L2279 **export** fn `parseByGrammar`
- L2352 **export** fn `diagnoseFirstSentence`
- L2369 fn `parseEvolveHead`
- L2391 fn `merge`
- L2402 fn `parseReminderAsAbility`
- L2418 fn `readAbility`
- L2581 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

