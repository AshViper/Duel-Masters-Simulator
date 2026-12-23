---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5660行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L73 **export** interface `ParsedAbilities`
- L125 **export** const `INFINITE_POWER`
- L130 **export** fn `normalizeText`
- L359 **export** fn `lineDefKey`
- L366 fn `findLineDef`
- L377 fn `stripIcons`
- L382 fn `normalizeKeepSpace`
- L526 **export** fn `applyKeywordLine`
- L587 type `ParsedTrigger`
- L614 fn `parseOtherTrigger`
- L649 fn `parseTrigger`
- L750 fn `stripOptional`
- L777 fn `parseMods`
- L867 fn `civList`
- L874 fn `setRaces`
- L899 fn `parseObject`
- L971 type `Zone`
- L972 type `VerbRule`
- L1018 fn `parseSelfVerb`
- L1036 fn `parseTargeted`
- L1081 fn `parseGrant`
- L1103 **export** fn `parseSubject`
- L1145 fn `refTarget`
- L1151 fn `refAnyZone`
- L1157 fn `choosesCards`
- L1165 fn `parseRefSentence`
- L1244 fn `parseSentence`
- L1248 fn `parseSentenceByRegex`
- L1826 fn `splitClauses`
- L1843 interface `Group`
- L1849 fn `flattenGroups`
- L1854 fn `hasRealEffect`
- L1864 fn `parseBothCondition`
- L1901 fn `parseBody`
- L2429 fn `pushGroup`
- L2438 fn `parseLook`
- L2581 fn `parseLookMulti`
- L2645 fn `parseRevealAll`
- L2664 fn `parseRevealIf`
- L2691 fn `parsePickWhat`
- L2763 fn `parsePer`
- L2788 fn `parseSelfCost`
- L2814 fn `parseStatic`
- L3172 fn `parseFromReminder`
- L3227 fn `mergeParsed`
- L3239 fn `parseGateTrigger`
- L3262 fn `parseZoneGate`
- L3292 fn `parseGrantFrame`
- L3301 **export** fn `splitAbilityLines`
- L3361 fn `dropMisread`
- L3372 fn `markFromGrave`
- L3393 **export** fn `parseAbilityText`
- L3435 fn `waveBodies`
- L3443 fn `parseAbilityLines`
- L3817 fn `parseOverloadBody`
- L3837 fn `readByGrammar`
- L3859 **export** type `ManualDiagnosis`
- L3878 **export** fn `diagnoseManualLine`
- L3909 fn `cardInfoOf`
- L3914 fn `auditGrammar`
- L3945 fn `mergeGrammar`
- L3956 type `Snapshot`
- L3957 fn `snapshot`
- L3961 fn `restore`
- L3974 fn `parseAwakenLink`
- L3987 fn `splitCondition`
- L4302 fn `parseLine`
- L5182 fn `isUnsafe`
- L5187 fn `selfKeywordStatic`
- L5201 **export** fn `parseMark`
- L5294 fn `parseAltPlay`
- L5369 fn `evolveFilter`
- L5398 fn `parseEvolveSpec`
- L5446 fn `sClassZones`
- L5462 fn `parseSwapCondition`
- L5509 fn `parseReplacement`
- L5643 **export** fn `explainManual`

