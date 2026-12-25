---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/textParser.ts（5920行）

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
- L4060 fn `parseOverloadBody`
- L4085 fn `readByGrammar`
- L4107 **export** type `ManualDiagnosis`
- L4126 **export** fn `diagnoseManualLine`
- L4157 fn `cardInfoOf`
- L4162 fn `auditGrammar`
- L4193 fn `mergeGrammar`
- L4204 type `Snapshot`
- L4205 fn `snapshot`
- L4209 fn `restore`
- L4222 fn `parseAwakenLink`
- L4235 fn `splitCondition`
- L4555 fn `parseLine`
- L5436 fn `isUnsafe`
- L5441 fn `selfKeywordStatic`
- L5455 **export** fn `parseMark`
- L5548 fn `parseAltPlay`
- L5623 fn `evolveFilter`
- L5652 fn `parseEvolveSpec`
- L5706 fn `sClassZones`
- L5722 fn `parseSwapCondition`
- L5769 fn `parseReplacement`
- L5903 **export** fn `explainManual`

