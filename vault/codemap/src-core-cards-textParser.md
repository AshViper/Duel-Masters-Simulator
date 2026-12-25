---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/textParser.ts（5912行）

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
- L3554 fn `waveBodies`
- L3562 fn `parseAbilityLines`
- L4057 fn `parseOverloadBody`
- L4077 fn `readByGrammar`
- L4099 **export** type `ManualDiagnosis`
- L4118 **export** fn `diagnoseManualLine`
- L4149 fn `cardInfoOf`
- L4154 fn `auditGrammar`
- L4185 fn `mergeGrammar`
- L4196 type `Snapshot`
- L4197 fn `snapshot`
- L4201 fn `restore`
- L4214 fn `parseAwakenLink`
- L4227 fn `splitCondition`
- L4547 fn `parseLine`
- L5428 fn `isUnsafe`
- L5433 fn `selfKeywordStatic`
- L5447 **export** fn `parseMark`
- L5540 fn `parseAltPlay`
- L5615 fn `evolveFilter`
- L5644 fn `parseEvolveSpec`
- L5698 fn `sClassZones`
- L5714 fn `parseSwapCondition`
- L5761 fn `parseReplacement`
- L5895 **export** fn `explainManual`

