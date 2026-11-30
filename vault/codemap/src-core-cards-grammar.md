---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/grammar.ts（2552行）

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
- L460 fn `toTarget`
- L482 interface `Obj`
- L490 fn `parseFrom`
- L514 fn `parseCount`
- L523 fn `parseObject`
- L538 interface `VerbPhrase`
- L544 fn `endMay`
- L549 fn `parseDest`
- L576 fn `parseVerbPhrase`
- L698 interface `Ctx`
- L708 interface `Group`
- L714 fn `refTarget`
- L720 fn `parseEffectSentence`
- L857 fn `parseFixedSentence`
- L1162 fn `parseDeckTopClause`
- L1190 fn `parseClause`
- L1244 fn `parseSpecialSentence`
- L1301 fn `parseDeckTopShield`
- L1324 fn `parseLookSentences`
- L1427 fn `parseEffectSentences`
- L1488 fn `flatten`
- L1495 interface `Trig`
- L1517 fn `parseTrigger`
- L1660 fn `parseTriggerList`
- L1701 interface `Cond`
- L1710 fn `parseOneCondition`
- L1862 fn `zoneHere`
- L1877 fn `parseConditions`
- L1900 fn `parseRestriction`
- L1912 fn `parseDuration`
- L1929 fn `parseStaticSentence`
- L2023 fn `parseRestrictionSentence`
- L2038 fn `parseEnterInstead`
- L2081 fn `parseInsteadBody`
- L2110 fn `parseReplacementSentence`
- L2157 fn `parsePer`
- L2181 fn `parseSelfCost`
- L2223 fn `parsePlaySelf`
- L2239 **export** fn `parseByGrammar`
- L2312 **export** fn `diagnoseFirstSentence`
- L2329 fn `parseEvolveHead`
- L2351 fn `merge`
- L2362 fn `parseReminderAsAbility`
- L2378 fn `readAbility`
- L2541 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

