---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/cards/grammar.ts（2625行）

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
- L1215 fn `parseDeckTopClause`
- L1243 fn `parseClause`
- L1297 fn `parseSpecialSentence`
- L1354 fn `parseDeckTopShield`
- L1377 fn `parseLookSentences`
- L1480 fn `parseEffectSentences`
- L1541 fn `flatten`
- L1548 interface `Trig`
- L1570 fn `parseTrigger`
- L1725 fn `parseTriggerList`
- L1766 interface `Cond`
- L1775 fn `parseOneCondition`
- L1935 fn `zoneHere`
- L1950 fn `parseConditions`
- L1973 fn `parseRestriction`
- L1985 fn `parseDuration`
- L2002 fn `parseStaticSentence`
- L2096 fn `parseRestrictionSentence`
- L2111 fn `parseEnterInstead`
- L2154 fn `parseInsteadBody`
- L2183 fn `parseReplacementSentence`
- L2230 fn `parsePer`
- L2254 fn `parseSelfCost`
- L2296 fn `parsePlaySelf`
- L2312 **export** fn `parseByGrammar`
- L2385 **export** fn `diagnoseFirstSentence`
- L2402 fn `parseEvolveHead`
- L2424 fn `merge`
- L2435 fn `parseReminderAsAbility`
- L2451 fn `readAbility`
- L2614 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

