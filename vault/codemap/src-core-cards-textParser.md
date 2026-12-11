---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/cards/textParser.ts（5186行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L309 **export** fn `lineDefKey`
- L316 fn `findLineDef`
- L326 fn `stripIcons`
- L331 fn `normalizeKeepSpace`
- L466 **export** fn `applyKeywordLine`
- L526 type `ParsedTrigger`
- L552 fn `parseOtherTrigger`
- L587 fn `parseTrigger`
- L688 fn `stripOptional`
- L715 fn `parseMods`
- L798 fn `civList`
- L802 fn `setRaces`
- L817 fn `parseObject`
- L885 type `Zone`
- L886 type `VerbRule`
- L932 fn `parseSelfVerb`
- L950 fn `parseTargeted`
- L995 fn `parseGrant`
- L1017 fn `parseSubject`
- L1053 fn `refTarget`
- L1059 fn `refAnyZone`
- L1065 fn `choosesCards`
- L1073 fn `parseRefSentence`
- L1152 fn `parseSentence`
- L1156 fn `parseSentenceByRegex`
- L1689 fn `splitClauses`
- L1706 interface `Group`
- L1712 fn `flattenGroups`
- L1717 fn `hasRealEffect`
- L1727 fn `parseBothCondition`
- L1759 fn `parseBody`
- L2249 fn `pushGroup`
- L2258 fn `parseLook`
- L2401 fn `parseLookMulti`
- L2465 fn `parseRevealAll`
- L2484 fn `parseRevealIf`
- L2511 fn `parsePickWhat`
- L2571 fn `parsePer`
- L2596 fn `parseSelfCost`
- L2622 fn `parseStatic`
- L2975 fn `parseFromReminder`
- L3030 fn `mergeParsed`
- L3042 fn `parseGateTrigger`
- L3065 fn `parseZoneGate`
- L3088 fn `parseGrantFrame`
- L3097 **export** fn `splitAbilityLines`
- L3150 **export** fn `parseAbilityText`
- L3422 fn `parseOverloadBody`
- L3440 fn `readByGrammar`
- L3462 **export** type `ManualDiagnosis`
- L3481 **export** fn `diagnoseManualLine`
- L3512 fn `cardInfoOf`
- L3517 fn `auditGrammar`
- L3548 fn `mergeGrammar`
- L3558 type `Snapshot`
- L3559 fn `snapshot`
- L3563 fn `restore`
- L3576 fn `parseAwakenLink`
- L3584 fn `splitCondition`
- L3899 fn `parseLine`
- L4722 fn `isUnsafe`
- L4727 fn `selfKeywordStatic`
- L4741 fn `parseMark`
- L4829 fn `parseAltPlay`
- L4904 fn `evolveFilter`
- L4933 fn `parseEvolveSpec`
- L4980 fn `sClassZones`
- L4996 fn `parseSwapCondition`
- L5043 fn `parseReplacement`
- L5169 **export** fn `explainManual`

