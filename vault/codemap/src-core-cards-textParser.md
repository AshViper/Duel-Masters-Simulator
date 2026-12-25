---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/textParser.ts（5946行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L134 **export** fn `normalizeText`
- L144 fn `normalizeUncached`
- L375 **export** fn `lineDefKey`
- L396 fn `findLineDef`
- L409 fn `restate`
- L417 fn `stripIcons`
- L422 fn `normalizeKeepSpace`
- L569 **export** fn `applyKeywordLine`
- L630 type `ParsedTrigger`
- L657 fn `parseOtherTrigger`
- L692 fn `parseTrigger`
- L793 fn `stripOptional`
- L820 fn `parseMods`
- L910 fn `civList`
- L917 fn `setRaces`
- L942 fn `parseObject`
- L1014 type `Zone`
- L1015 type `VerbRule`
- L1061 fn `parseSelfVerb`
- L1079 fn `parseTargeted`
- L1124 fn `parseGrant`
- L1146 **export** fn `parseSubject`
- L1188 fn `refTarget`
- L1194 fn `refAnyZone`
- L1200 fn `choosesCards`
- L1208 fn `parseRefSentence`
- L1287 fn `parseSentence`
- L1291 fn `parseSentenceByRegex`
- L1869 fn `splitClauses`
- L1886 interface `Group`
- L1892 fn `flattenGroups`
- L1897 fn `hasRealEffect`
- L1907 fn `parseBothCondition`
- L1944 fn `parseBody`
- L2475 fn `pushGroup`
- L2484 fn `parseLook`
- L2627 fn `parseLookMulti`
- L2691 fn `parseRevealAll`
- L2710 fn `parseRevealIf`
- L2737 fn `parsePickWhat`
- L2809 fn `parsePer`
- L2834 fn `parseSelfCost`
- L2860 fn `parseStatic`
- L3218 fn `parseFromReminder`
- L3273 fn `mergeParsed`
- L3285 fn `parseGateTrigger`
- L3308 fn `parseZoneGate`
- L3338 fn `parseGrantFrame`
- L3354 **export** fn `splitAbilityLines`
- L3442 fn `fixRaces`
- L3470 fn `dropMisread`
- L3481 fn `markFromGrave`
- L3502 **export** fn `parseAbilityText`
- L3557 fn `waveBodies`
- L3565 fn `parseAbilityLines`
- L4086 fn `parseOverloadBody`
- L4111 fn `readByGrammar`
- L4133 **export** type `ManualDiagnosis`
- L4152 **export** fn `diagnoseManualLine`
- L4183 fn `cardInfoOf`
- L4188 fn `auditGrammar`
- L4219 fn `mergeGrammar`
- L4230 type `Snapshot`
- L4231 fn `snapshot`
- L4235 fn `restore`
- L4248 fn `parseAwakenLink`
- L4261 fn `splitCondition`
- L4581 fn `parseLine`
- L5462 fn `isUnsafe`
- L5467 fn `selfKeywordStatic`
- L5481 **export** fn `parseMark`
- L5574 fn `parseAltPlay`
- L5649 fn `evolveFilter`
- L5678 fn `parseEvolveSpec`
- L5732 fn `sClassZones`
- L5748 fn `parseSwapCondition`
- L5795 fn `parseReplacement`
- L5929 **export** fn `explainManual`

