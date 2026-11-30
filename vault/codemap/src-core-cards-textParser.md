---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4844行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L282 **export** fn `lineDefKey`
- L289 fn `findLineDef`
- L299 fn `stripIcons`
- L304 fn `normalizeKeepSpace`
- L434 **export** fn `applyKeywordLine`
- L494 type `ParsedTrigger`
- L518 fn `parseOtherTrigger`
- L549 fn `parseTrigger`
- L644 fn `stripOptional`
- L671 fn `parseMods`
- L753 fn `civList`
- L757 fn `setRaces`
- L772 fn `parseObject`
- L840 type `Zone`
- L841 type `VerbRule`
- L887 fn `parseSelfVerb`
- L905 fn `parseTargeted`
- L949 fn `parseGrant`
- L971 fn `parseSubject`
- L1002 fn `refTarget`
- L1008 fn `refAnyZone`
- L1014 fn `choosesCards`
- L1022 fn `parseRefSentence`
- L1101 fn `parseSentence`
- L1105 fn `parseSentenceByRegex`
- L1594 fn `splitClauses`
- L1611 interface `Group`
- L1617 fn `flattenGroups`
- L1622 fn `hasRealEffect`
- L1632 fn `parseBothCondition`
- L1664 fn `parseBody`
- L2106 fn `pushGroup`
- L2115 fn `parseLook`
- L2251 fn `parseLookMulti`
- L2315 fn `parseRevealAll`
- L2334 fn `parseRevealIf`
- L2361 fn `parsePickWhat`
- L2421 fn `parsePer`
- L2446 fn `parseSelfCost`
- L2460 fn `parseStatic`
- L2796 fn `parseFromReminder`
- L2851 fn `mergeParsed`
- L2863 fn `parseGateTrigger`
- L2886 fn `parseZoneGate`
- L2909 fn `parseGrantFrame`
- L2918 **export** fn `splitAbilityLines`
- L2971 **export** fn `parseAbilityText`
- L3243 fn `parseOverloadBody`
- L3261 fn `readByGrammar`
- L3279 **export** type `ManualDiagnosis`
- L3298 **export** fn `diagnoseManualLine`
- L3329 fn `cardInfoOf`
- L3334 fn `auditGrammar`
- L3365 fn `mergeGrammar`
- L3375 type `Snapshot`
- L3376 fn `snapshot`
- L3380 fn `restore`
- L3393 fn `parseAwakenLink`
- L3401 fn `splitCondition`
- L3707 fn `parseLine`
- L4419 fn `isUnsafe`
- L4424 fn `selfKeywordStatic`
- L4438 fn `parseMark`
- L4526 fn `parseAltPlay`
- L4588 fn `evolveFilter`
- L4611 fn `parseEvolveSpec`
- L4655 fn `sClassZones`
- L4671 fn `parseSwapCondition`
- L4715 fn `parseReplacement`
- L4827 **export** fn `explainManual`

