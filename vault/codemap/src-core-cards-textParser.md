---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5219行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L30 **export** interface `ParsedAbilities`
- L81 **export** const `INFINITE_POWER`
- L86 **export** fn `normalizeText`
- L314 **export** fn `lineDefKey`
- L321 fn `findLineDef`
- L331 fn `stripIcons`
- L336 fn `normalizeKeepSpace`
- L471 **export** fn `applyKeywordLine`
- L531 type `ParsedTrigger`
- L558 fn `parseOtherTrigger`
- L593 fn `parseTrigger`
- L694 fn `stripOptional`
- L721 fn `parseMods`
- L804 fn `civList`
- L808 fn `setRaces`
- L823 fn `parseObject`
- L891 type `Zone`
- L892 type `VerbRule`
- L938 fn `parseSelfVerb`
- L956 fn `parseTargeted`
- L1001 fn `parseGrant`
- L1023 fn `parseSubject`
- L1059 fn `refTarget`
- L1065 fn `refAnyZone`
- L1071 fn `choosesCards`
- L1079 fn `parseRefSentence`
- L1158 fn `parseSentence`
- L1162 fn `parseSentenceByRegex`
- L1699 fn `splitClauses`
- L1716 interface `Group`
- L1722 fn `flattenGroups`
- L1727 fn `hasRealEffect`
- L1737 fn `parseBothCondition`
- L1769 fn `parseBody`
- L2259 fn `pushGroup`
- L2268 fn `parseLook`
- L2411 fn `parseLookMulti`
- L2475 fn `parseRevealAll`
- L2494 fn `parseRevealIf`
- L2521 fn `parsePickWhat`
- L2581 fn `parsePer`
- L2606 fn `parseSelfCost`
- L2632 fn `parseStatic`
- L2988 fn `parseFromReminder`
- L3043 fn `mergeParsed`
- L3055 fn `parseGateTrigger`
- L3078 fn `parseZoneGate`
- L3101 fn `parseGrantFrame`
- L3110 **export** fn `splitAbilityLines`
- L3163 **export** fn `parseAbilityText`
- L3455 fn `parseOverloadBody`
- L3473 fn `readByGrammar`
- L3495 **export** type `ManualDiagnosis`
- L3514 **export** fn `diagnoseManualLine`
- L3545 fn `cardInfoOf`
- L3550 fn `auditGrammar`
- L3581 fn `mergeGrammar`
- L3591 type `Snapshot`
- L3592 fn `snapshot`
- L3596 fn `restore`
- L3609 fn `parseAwakenLink`
- L3617 fn `splitCondition`
- L3932 fn `parseLine`
- L4755 fn `isUnsafe`
- L4760 fn `selfKeywordStatic`
- L4774 fn `parseMark`
- L4862 fn `parseAltPlay`
- L4937 fn `evolveFilter`
- L4966 fn `parseEvolveSpec`
- L5013 fn `sClassZones`
- L5029 fn `parseSwapCondition`
- L5076 fn `parseReplacement`
- L5202 **export** fn `explainManual`

