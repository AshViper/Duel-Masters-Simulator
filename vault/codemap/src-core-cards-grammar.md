---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/cards/grammar.ts（2596行）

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
- L1696 fn `parseTriggerList`
- L1737 interface `Cond`
- L1746 fn `parseOneCondition`
- L1906 fn `zoneHere`
- L1921 fn `parseConditions`
- L1944 fn `parseRestriction`
- L1956 fn `parseDuration`
- L1973 fn `parseStaticSentence`
- L2067 fn `parseRestrictionSentence`
- L2082 fn `parseEnterInstead`
- L2125 fn `parseInsteadBody`
- L2154 fn `parseReplacementSentence`
- L2201 fn `parsePer`
- L2225 fn `parseSelfCost`
- L2267 fn `parsePlaySelf`
- L2283 **export** fn `parseByGrammar`
- L2356 **export** fn `diagnoseFirstSentence`
- L2373 fn `parseEvolveHead`
- L2395 fn `merge`
- L2406 fn `parseReminderAsAbility`
- L2422 fn `readAbility`
- L2585 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

