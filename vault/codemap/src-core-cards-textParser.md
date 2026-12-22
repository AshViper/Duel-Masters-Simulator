---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5327行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L31 **export** interface `ParsedAbilities`
- L82 **export** const `INFINITE_POWER`
- L87 **export** fn `normalizeText`
- L316 **export** fn `lineDefKey`
- L323 fn `findLineDef`
- L334 fn `stripIcons`
- L339 fn `normalizeKeepSpace`
- L474 **export** fn `applyKeywordLine`
- L534 type `ParsedTrigger`
- L561 fn `parseOtherTrigger`
- L596 fn `parseTrigger`
- L697 fn `stripOptional`
- L724 fn `parseMods`
- L808 fn `civList`
- L812 fn `setRaces`
- L827 fn `parseObject`
- L897 type `Zone`
- L898 type `VerbRule`
- L944 fn `parseSelfVerb`
- L962 fn `parseTargeted`
- L1007 fn `parseGrant`
- L1029 fn `parseSubject`
- L1065 fn `refTarget`
- L1071 fn `refAnyZone`
- L1077 fn `choosesCards`
- L1085 fn `parseRefSentence`
- L1164 fn `parseSentence`
- L1168 fn `parseSentenceByRegex`
- L1726 fn `splitClauses`
- L1743 interface `Group`
- L1749 fn `flattenGroups`
- L1754 fn `hasRealEffect`
- L1764 fn `parseBothCondition`
- L1796 fn `parseBody`
- L2318 fn `pushGroup`
- L2327 fn `parseLook`
- L2470 fn `parseLookMulti`
- L2534 fn `parseRevealAll`
- L2553 fn `parseRevealIf`
- L2580 fn `parsePickWhat`
- L2640 fn `parsePer`
- L2665 fn `parseSelfCost`
- L2691 fn `parseStatic`
- L3047 fn `parseFromReminder`
- L3102 fn `mergeParsed`
- L3114 fn `parseGateTrigger`
- L3137 fn `parseZoneGate`
- L3160 fn `parseGrantFrame`
- L3169 **export** fn `splitAbilityLines`
- L3222 **export** fn `parseAbilityText`
- L3516 fn `parseOverloadBody`
- L3534 fn `readByGrammar`
- L3556 **export** type `ManualDiagnosis`
- L3575 **export** fn `diagnoseManualLine`
- L3606 fn `cardInfoOf`
- L3611 fn `auditGrammar`
- L3642 fn `mergeGrammar`
- L3652 type `Snapshot`
- L3653 fn `snapshot`
- L3657 fn `restore`
- L3670 fn `parseAwakenLink`
- L3678 fn `splitCondition`
- L3993 fn `parseLine`
- L4851 fn `isUnsafe`
- L4856 fn `selfKeywordStatic`
- L4870 **export** fn `parseMark`
- L4963 fn `parseAltPlay`
- L5038 fn `evolveFilter`
- L5067 fn `parseEvolveSpec`
- L5114 fn `sClassZones`
- L5130 fn `parseSwapCondition`
- L5177 fn `parseReplacement`
- L5310 **export** fn `explainManual`

