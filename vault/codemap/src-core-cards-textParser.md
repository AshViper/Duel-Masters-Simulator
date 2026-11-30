---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4803行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L275 **export** fn `lineDefKey`
- L282 fn `findLineDef`
- L292 fn `stripIcons`
- L297 fn `normalizeKeepSpace`
- L425 **export** fn `applyKeywordLine`
- L485 type `ParsedTrigger`
- L509 fn `parseOtherTrigger`
- L540 fn `parseTrigger`
- L635 fn `stripOptional`
- L662 fn `parseMods`
- L744 fn `civList`
- L748 fn `setRaces`
- L763 fn `parseObject`
- L831 type `Zone`
- L832 type `VerbRule`
- L878 fn `parseSelfVerb`
- L896 fn `parseTargeted`
- L940 fn `parseGrant`
- L962 fn `parseSubject`
- L993 fn `refTarget`
- L999 fn `refAnyZone`
- L1005 fn `choosesCards`
- L1013 fn `parseRefSentence`
- L1092 fn `parseSentence`
- L1096 fn `parseSentenceByRegex`
- L1585 fn `splitClauses`
- L1602 interface `Group`
- L1608 fn `flattenGroups`
- L1613 fn `hasRealEffect`
- L1623 fn `parseBothCondition`
- L1655 fn `parseBody`
- L2087 fn `pushGroup`
- L2096 fn `parseLook`
- L2232 fn `parseLookMulti`
- L2296 fn `parseRevealAll`
- L2315 fn `parseRevealIf`
- L2342 fn `parsePickWhat`
- L2402 fn `parsePer`
- L2427 fn `parseSelfCost`
- L2441 fn `parseStatic`
- L2775 fn `parseFromReminder`
- L2830 fn `mergeParsed`
- L2842 fn `parseGateTrigger`
- L2865 fn `parseZoneGate`
- L2888 fn `parseGrantFrame`
- L2897 **export** fn `splitAbilityLines`
- L2950 **export** fn `parseAbilityText`
- L3221 fn `parseOverloadBody`
- L3239 fn `readByGrammar`
- L3247 **export** type `ManualDiagnosis`
- L3266 **export** fn `diagnoseManualLine`
- L3297 fn `cardInfoOf`
- L3302 fn `auditGrammar`
- L3333 fn `mergeGrammar`
- L3343 type `Snapshot`
- L3344 fn `snapshot`
- L3348 fn `restore`
- L3361 fn `parseAwakenLink`
- L3369 fn `splitCondition`
- L3669 fn `parseLine`
- L4381 fn `isUnsafe`
- L4386 fn `selfKeywordStatic`
- L4400 fn `parseMark`
- L4488 fn `parseAltPlay`
- L4550 fn `evolveFilter`
- L4573 fn `parseEvolveSpec`
- L4614 fn `sClassZones`
- L4630 fn `parseSwapCondition`
- L4674 fn `parseReplacement`
- L4786 **export** fn `explainManual`

