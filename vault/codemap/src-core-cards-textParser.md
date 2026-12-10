---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/cards/textParser.ts（5157行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L307 **export** fn `lineDefKey`
- L314 fn `findLineDef`
- L324 fn `stripIcons`
- L329 fn `normalizeKeepSpace`
- L464 **export** fn `applyKeywordLine`
- L524 type `ParsedTrigger`
- L550 fn `parseOtherTrigger`
- L585 fn `parseTrigger`
- L686 fn `stripOptional`
- L713 fn `parseMods`
- L796 fn `civList`
- L800 fn `setRaces`
- L815 fn `parseObject`
- L883 type `Zone`
- L884 type `VerbRule`
- L930 fn `parseSelfVerb`
- L948 fn `parseTargeted`
- L993 fn `parseGrant`
- L1015 fn `parseSubject`
- L1051 fn `refTarget`
- L1057 fn `refAnyZone`
- L1063 fn `choosesCards`
- L1071 fn `parseRefSentence`
- L1150 fn `parseSentence`
- L1154 fn `parseSentenceByRegex`
- L1687 fn `splitClauses`
- L1704 interface `Group`
- L1710 fn `flattenGroups`
- L1715 fn `hasRealEffect`
- L1725 fn `parseBothCondition`
- L1757 fn `parseBody`
- L2238 fn `pushGroup`
- L2247 fn `parseLook`
- L2390 fn `parseLookMulti`
- L2454 fn `parseRevealAll`
- L2473 fn `parseRevealIf`
- L2500 fn `parsePickWhat`
- L2560 fn `parsePer`
- L2585 fn `parseSelfCost`
- L2611 fn `parseStatic`
- L2961 fn `parseFromReminder`
- L3016 fn `mergeParsed`
- L3028 fn `parseGateTrigger`
- L3051 fn `parseZoneGate`
- L3074 fn `parseGrantFrame`
- L3083 **export** fn `splitAbilityLines`
- L3136 **export** fn `parseAbilityText`
- L3408 fn `parseOverloadBody`
- L3426 fn `readByGrammar`
- L3446 **export** type `ManualDiagnosis`
- L3465 **export** fn `diagnoseManualLine`
- L3496 fn `cardInfoOf`
- L3501 fn `auditGrammar`
- L3532 fn `mergeGrammar`
- L3542 type `Snapshot`
- L3543 fn `snapshot`
- L3547 fn `restore`
- L3560 fn `parseAwakenLink`
- L3568 fn `splitCondition`
- L3883 fn `parseLine`
- L4706 fn `isUnsafe`
- L4711 fn `selfKeywordStatic`
- L4725 fn `parseMark`
- L4813 fn `parseAltPlay`
- L4875 fn `evolveFilter`
- L4904 fn `parseEvolveSpec`
- L4951 fn `sClassZones`
- L4967 fn `parseSwapCondition`
- L5014 fn `parseReplacement`
- L5140 **export** fn `explainManual`

