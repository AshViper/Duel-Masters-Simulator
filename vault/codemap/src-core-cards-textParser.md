---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5746行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L131 **export** fn `normalizeText`
- L362 **export** fn `lineDefKey`
- L382 fn `findLineDef`
- L393 fn `restate`
- L401 fn `stripIcons`
- L406 fn `normalizeKeepSpace`
- L553 **export** fn `applyKeywordLine`
- L614 type `ParsedTrigger`
- L641 fn `parseOtherTrigger`
- L676 fn `parseTrigger`
- L777 fn `stripOptional`
- L804 fn `parseMods`
- L894 fn `civList`
- L901 fn `setRaces`
- L926 fn `parseObject`
- L998 type `Zone`
- L999 type `VerbRule`
- L1045 fn `parseSelfVerb`
- L1063 fn `parseTargeted`
- L1108 fn `parseGrant`
- L1130 **export** fn `parseSubject`
- L1172 fn `refTarget`
- L1178 fn `refAnyZone`
- L1184 fn `choosesCards`
- L1192 fn `parseRefSentence`
- L1271 fn `parseSentence`
- L1275 fn `parseSentenceByRegex`
- L1853 fn `splitClauses`
- L1870 interface `Group`
- L1876 fn `flattenGroups`
- L1881 fn `hasRealEffect`
- L1891 fn `parseBothCondition`
- L1928 fn `parseBody`
- L2456 fn `pushGroup`
- L2465 fn `parseLook`
- L2608 fn `parseLookMulti`
- L2672 fn `parseRevealAll`
- L2691 fn `parseRevealIf`
- L2718 fn `parsePickWhat`
- L2790 fn `parsePer`
- L2815 fn `parseSelfCost`
- L2841 fn `parseStatic`
- L3199 fn `parseFromReminder`
- L3254 fn `mergeParsed`
- L3266 fn `parseGateTrigger`
- L3289 fn `parseZoneGate`
- L3319 fn `parseGrantFrame`
- L3329 **export** fn `splitAbilityLines`
- L3391 fn `fixRaces`
- L3419 fn `dropMisread`
- L3430 fn `markFromGrave`
- L3451 **export** fn `parseAbilityText`
- L3493 fn `waveBodies`
- L3501 fn `parseAbilityLines`
- L3896 fn `parseOverloadBody`
- L3916 fn `readByGrammar`
- L3938 **export** type `ManualDiagnosis`
- L3957 **export** fn `diagnoseManualLine`
- L3988 fn `cardInfoOf`
- L3993 fn `auditGrammar`
- L4024 fn `mergeGrammar`
- L4035 type `Snapshot`
- L4036 fn `snapshot`
- L4040 fn `restore`
- L4053 fn `parseAwakenLink`
- L4066 fn `splitCondition`
- L4386 fn `parseLine`
- L5267 fn `isUnsafe`
- L5272 fn `selfKeywordStatic`
- L5286 **export** fn `parseMark`
- L5379 fn `parseAltPlay`
- L5454 fn `evolveFilter`
- L5483 fn `parseEvolveSpec`
- L5532 fn `sClassZones`
- L5548 fn `parseSwapCondition`
- L5595 fn `parseReplacement`
- L5729 **export** fn `explainManual`

