---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5722行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L131 **export** fn `normalizeText`
- L360 **export** fn `lineDefKey`
- L367 fn `findLineDef`
- L378 fn `restate`
- L386 fn `stripIcons`
- L391 fn `normalizeKeepSpace`
- L537 **export** fn `applyKeywordLine`
- L598 type `ParsedTrigger`
- L625 fn `parseOtherTrigger`
- L660 fn `parseTrigger`
- L761 fn `stripOptional`
- L788 fn `parseMods`
- L878 fn `civList`
- L885 fn `setRaces`
- L910 fn `parseObject`
- L982 type `Zone`
- L983 type `VerbRule`
- L1029 fn `parseSelfVerb`
- L1047 fn `parseTargeted`
- L1092 fn `parseGrant`
- L1114 **export** fn `parseSubject`
- L1156 fn `refTarget`
- L1162 fn `refAnyZone`
- L1168 fn `choosesCards`
- L1176 fn `parseRefSentence`
- L1255 fn `parseSentence`
- L1259 fn `parseSentenceByRegex`
- L1837 fn `splitClauses`
- L1854 interface `Group`
- L1860 fn `flattenGroups`
- L1865 fn `hasRealEffect`
- L1875 fn `parseBothCondition`
- L1912 fn `parseBody`
- L2440 fn `pushGroup`
- L2449 fn `parseLook`
- L2592 fn `parseLookMulti`
- L2656 fn `parseRevealAll`
- L2675 fn `parseRevealIf`
- L2702 fn `parsePickWhat`
- L2774 fn `parsePer`
- L2799 fn `parseSelfCost`
- L2825 fn `parseStatic`
- L3183 fn `parseFromReminder`
- L3238 fn `mergeParsed`
- L3250 fn `parseGateTrigger`
- L3273 fn `parseZoneGate`
- L3303 fn `parseGrantFrame`
- L3313 **export** fn `splitAbilityLines`
- L3375 fn `fixRaces`
- L3403 fn `dropMisread`
- L3414 fn `markFromGrave`
- L3435 **export** fn `parseAbilityText`
- L3477 fn `waveBodies`
- L3485 fn `parseAbilityLines`
- L3874 fn `parseOverloadBody`
- L3894 fn `readByGrammar`
- L3916 **export** type `ManualDiagnosis`
- L3935 **export** fn `diagnoseManualLine`
- L3966 fn `cardInfoOf`
- L3971 fn `auditGrammar`
- L4002 fn `mergeGrammar`
- L4013 type `Snapshot`
- L4014 fn `snapshot`
- L4018 fn `restore`
- L4031 fn `parseAwakenLink`
- L4044 fn `splitCondition`
- L4364 fn `parseLine`
- L5244 fn `isUnsafe`
- L5249 fn `selfKeywordStatic`
- L5263 **export** fn `parseMark`
- L5356 fn `parseAltPlay`
- L5431 fn `evolveFilter`
- L5460 fn `parseEvolveSpec`
- L5508 fn `sClassZones`
- L5524 fn `parseSwapCondition`
- L5571 fn `parseReplacement`
- L5705 **export** fn `explainManual`

