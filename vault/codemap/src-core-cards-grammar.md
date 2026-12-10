---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/cards/grammar.ts（2598行）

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
- L1188 fn `parseDeckTopClause`
- L1216 fn `parseClause`
- L1270 fn `parseSpecialSentence`
- L1327 fn `parseDeckTopShield`
- L1350 fn `parseLookSentences`
- L1453 fn `parseEffectSentences`
- L1514 fn `flatten`
- L1521 interface `Trig`
- L1543 fn `parseTrigger`
- L1698 fn `parseTriggerList`
- L1739 interface `Cond`
- L1748 fn `parseOneCondition`
- L1908 fn `zoneHere`
- L1923 fn `parseConditions`
- L1946 fn `parseRestriction`
- L1958 fn `parseDuration`
- L1975 fn `parseStaticSentence`
- L2069 fn `parseRestrictionSentence`
- L2084 fn `parseEnterInstead`
- L2127 fn `parseInsteadBody`
- L2156 fn `parseReplacementSentence`
- L2203 fn `parsePer`
- L2227 fn `parseSelfCost`
- L2269 fn `parsePlaySelf`
- L2285 **export** fn `parseByGrammar`
- L2358 **export** fn `diagnoseFirstSentence`
- L2375 fn `parseEvolveHead`
- L2397 fn `merge`
- L2408 fn `parseReminderAsAbility`
- L2424 fn `readAbility`
- L2587 **export** fn `probeGrammar`

## メソッド

- L81 `peek`
- L84 `text`
- L88 `lit`
- L94 `any`
- L109 `try`
- L118 `rest`

