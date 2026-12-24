---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/cards/textParser.ts（5848行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L131 **export** fn `normalizeText`
- L362 **export** fn `lineDefKey`
- L383 fn `findLineDef`
- L395 fn `restate`
- L403 fn `stripIcons`
- L408 fn `normalizeKeepSpace`
- L555 **export** fn `applyKeywordLine`
- L616 type `ParsedTrigger`
- L643 fn `parseOtherTrigger`
- L678 fn `parseTrigger`
- L779 fn `stripOptional`
- L806 fn `parseMods`
- L896 fn `civList`
- L903 fn `setRaces`
- L928 fn `parseObject`
- L1000 type `Zone`
- L1001 type `VerbRule`
- L1047 fn `parseSelfVerb`
- L1065 fn `parseTargeted`
- L1110 fn `parseGrant`
- L1132 **export** fn `parseSubject`
- L1174 fn `refTarget`
- L1180 fn `refAnyZone`
- L1186 fn `choosesCards`
- L1194 fn `parseRefSentence`
- L1273 fn `parseSentence`
- L1277 fn `parseSentenceByRegex`
- L1855 fn `splitClauses`
- L1872 interface `Group`
- L1878 fn `flattenGroups`
- L1883 fn `hasRealEffect`
- L1893 fn `parseBothCondition`
- L1930 fn `parseBody`
- L2461 fn `pushGroup`
- L2470 fn `parseLook`
- L2613 fn `parseLookMulti`
- L2677 fn `parseRevealAll`
- L2696 fn `parseRevealIf`
- L2723 fn `parsePickWhat`
- L2795 fn `parsePer`
- L2820 fn `parseSelfCost`
- L2846 fn `parseStatic`
- L3204 fn `parseFromReminder`
- L3259 fn `mergeParsed`
- L3271 fn `parseGateTrigger`
- L3294 fn `parseZoneGate`
- L3324 fn `parseGrantFrame`
- L3340 **export** fn `splitAbilityLines`
- L3420 fn `fixRaces`
- L3448 fn `dropMisread`
- L3459 fn `markFromGrave`
- L3480 **export** fn `parseAbilityText`
- L3526 fn `waveBodies`
- L3534 fn `parseAbilityLines`
- L3993 fn `parseOverloadBody`
- L4013 fn `readByGrammar`
- L4035 **export** type `ManualDiagnosis`
- L4054 **export** fn `diagnoseManualLine`
- L4085 fn `cardInfoOf`
- L4090 fn `auditGrammar`
- L4121 fn `mergeGrammar`
- L4132 type `Snapshot`
- L4133 fn `snapshot`
- L4137 fn `restore`
- L4150 fn `parseAwakenLink`
- L4163 fn `splitCondition`
- L4483 fn `parseLine`
- L5364 fn `isUnsafe`
- L5369 fn `selfKeywordStatic`
- L5383 **export** fn `parseMark`
- L5476 fn `parseAltPlay`
- L5551 fn `evolveFilter`
- L5580 fn `parseEvolveSpec`
- L5634 fn `sClassZones`
- L5650 fn `parseSwapCondition`
- L5697 fn `parseReplacement`
- L5831 **export** fn `explainManual`

