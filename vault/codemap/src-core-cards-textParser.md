---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/cards/textParser.ts（5841行）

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
- L2458 fn `pushGroup`
- L2467 fn `parseLook`
- L2610 fn `parseLookMulti`
- L2674 fn `parseRevealAll`
- L2693 fn `parseRevealIf`
- L2720 fn `parsePickWhat`
- L2792 fn `parsePer`
- L2817 fn `parseSelfCost`
- L2843 fn `parseStatic`
- L3201 fn `parseFromReminder`
- L3256 fn `mergeParsed`
- L3268 fn `parseGateTrigger`
- L3291 fn `parseZoneGate`
- L3321 fn `parseGrantFrame`
- L3337 **export** fn `splitAbilityLines`
- L3417 fn `fixRaces`
- L3445 fn `dropMisread`
- L3456 fn `markFromGrave`
- L3477 **export** fn `parseAbilityText`
- L3521 fn `waveBodies`
- L3529 fn `parseAbilityLines`
- L3986 fn `parseOverloadBody`
- L4006 fn `readByGrammar`
- L4028 **export** type `ManualDiagnosis`
- L4047 **export** fn `diagnoseManualLine`
- L4078 fn `cardInfoOf`
- L4083 fn `auditGrammar`
- L4114 fn `mergeGrammar`
- L4125 type `Snapshot`
- L4126 fn `snapshot`
- L4130 fn `restore`
- L4143 fn `parseAwakenLink`
- L4156 fn `splitCondition`
- L4476 fn `parseLine`
- L5357 fn `isUnsafe`
- L5362 fn `selfKeywordStatic`
- L5376 **export** fn `parseMark`
- L5469 fn `parseAltPlay`
- L5544 fn `evolveFilter`
- L5573 fn `parseEvolveSpec`
- L5627 fn `sClassZones`
- L5643 fn `parseSwapCondition`
- L5690 fn `parseReplacement`
- L5824 **export** fn `explainManual`

