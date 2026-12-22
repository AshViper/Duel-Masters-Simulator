---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5442行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L32 **export** interface `ParsedAbilities`
- L83 **export** const `INFINITE_POWER`
- L88 **export** fn `normalizeText`
- L317 **export** fn `lineDefKey`
- L324 fn `findLineDef`
- L335 fn `stripIcons`
- L340 fn `normalizeKeepSpace`
- L477 **export** fn `applyKeywordLine`
- L538 type `ParsedTrigger`
- L565 fn `parseOtherTrigger`
- L600 fn `parseTrigger`
- L701 fn `stripOptional`
- L728 fn `parseMods`
- L814 fn `civList`
- L821 fn `setRaces`
- L846 fn `parseObject`
- L918 type `Zone`
- L919 type `VerbRule`
- L965 fn `parseSelfVerb`
- L983 fn `parseTargeted`
- L1028 fn `parseGrant`
- L1050 **export** fn `parseSubject`
- L1091 fn `refTarget`
- L1097 fn `refAnyZone`
- L1103 fn `choosesCards`
- L1111 fn `parseRefSentence`
- L1190 fn `parseSentence`
- L1194 fn `parseSentenceByRegex`
- L1766 fn `splitClauses`
- L1783 interface `Group`
- L1789 fn `flattenGroups`
- L1794 fn `hasRealEffect`
- L1804 fn `parseBothCondition`
- L1836 fn `parseBody`
- L2364 fn `pushGroup`
- L2373 fn `parseLook`
- L2516 fn `parseLookMulti`
- L2580 fn `parseRevealAll`
- L2599 fn `parseRevealIf`
- L2626 fn `parsePickWhat`
- L2686 fn `parsePer`
- L2711 fn `parseSelfCost`
- L2737 fn `parseStatic`
- L3094 fn `parseFromReminder`
- L3149 fn `mergeParsed`
- L3161 fn `parseGateTrigger`
- L3184 fn `parseZoneGate`
- L3214 fn `parseGrantFrame`
- L3223 **export** fn `splitAbilityLines`
- L3281 fn `dropMisread`
- L3299 **export** fn `parseAbilityText`
- L3335 fn `parseAbilityLines`
- L3630 fn `parseOverloadBody`
- L3648 fn `readByGrammar`
- L3670 **export** type `ManualDiagnosis`
- L3689 **export** fn `diagnoseManualLine`
- L3720 fn `cardInfoOf`
- L3725 fn `auditGrammar`
- L3756 fn `mergeGrammar`
- L3767 type `Snapshot`
- L3768 fn `snapshot`
- L3772 fn `restore`
- L3785 fn `parseAwakenLink`
- L3793 fn `splitCondition`
- L4108 fn `parseLine`
- L4966 fn `isUnsafe`
- L4971 fn `selfKeywordStatic`
- L4985 **export** fn `parseMark`
- L5078 fn `parseAltPlay`
- L5153 fn `evolveFilter`
- L5182 fn `parseEvolveSpec`
- L5229 fn `sClassZones`
- L5245 fn `parseSwapCondition`
- L5292 fn `parseReplacement`
- L5425 **export** fn `explainManual`

