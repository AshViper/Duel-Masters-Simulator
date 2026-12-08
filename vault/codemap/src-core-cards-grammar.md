---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/cards/grammar.ts（2591行）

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
- L469 fn `toTarget`
- L491 interface `Obj`
- L499 fn `parseFrom`
- L525 fn `parseCount`
- L534 fn `parseObject`
- L549 interface `VerbPhrase`
- L555 fn `endMay`
- L560 fn `parseDest`
- L587 fn `parseVerbPhrase`
- L709 interface `Ctx`
- L719 interface `Group`
- L725 fn `refTarget`
- L731 fn `parseEffectSentence`
- L868 fn `parseFixedSentence`
- L1185 fn `parseDeckTopClause`
- L1213 fn `parseClause`
- L1267 fn `parseSpecialSentence`
- L1324 fn `parseDeckTopShield`
- L1347 fn `parseLookSentences`
- L1450 fn `parseEffectSentences`
- L1511 fn `flatten`
- L1518 interface `Trig`
- L1540 fn `parseTrigger`
- L1691 fn `parseTriggerList`
- L1732 interface `Cond`
- L1741 fn `parseOneCondition`
- L1901 fn `zoneHere`
- L1916 fn `parseConditions`
- L1939 fn `parseRestriction`
- L1951 fn `parseDuration`
- L1968 fn `parseStaticSentence`
- L2062 fn `parseRestrictionSentence`
- L2077 fn `parseEnterInstead`
- L2120 fn `parseInsteadBody`
- L2149 fn `parseReplacementSentence`
- L2196 fn `parsePer`
- L2220 fn `parseSelfCost`
- L2262 fn `parsePlaySelf`
- L2278 **export** fn `parseByGrammar`
- L2351 **export** fn `diagnoseFirstSentence`
- L2368 fn `parseEvolveHead`
- L2390 fn `merge`
- L2401 fn `parseReminderAsAbility`
- L2417 fn `readAbility`
- L2580 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

