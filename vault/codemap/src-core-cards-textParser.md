---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/cards/textParser.ts（5002行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L296 **export** fn `lineDefKey`
- L303 fn `findLineDef`
- L313 fn `stripIcons`
- L318 fn `normalizeKeepSpace`
- L450 **export** fn `applyKeywordLine`
- L510 type `ParsedTrigger`
- L535 fn `parseOtherTrigger`
- L566 fn `parseTrigger`
- L661 fn `stripOptional`
- L688 fn `parseMods`
- L770 fn `civList`
- L774 fn `setRaces`
- L789 fn `parseObject`
- L857 type `Zone`
- L858 type `VerbRule`
- L904 fn `parseSelfVerb`
- L922 fn `parseTargeted`
- L967 fn `parseGrant`
- L989 fn `parseSubject`
- L1020 fn `refTarget`
- L1026 fn `refAnyZone`
- L1032 fn `choosesCards`
- L1040 fn `parseRefSentence`
- L1119 fn `parseSentence`
- L1123 fn `parseSentenceByRegex`
- L1636 fn `splitClauses`
- L1653 interface `Group`
- L1659 fn `flattenGroups`
- L1664 fn `hasRealEffect`
- L1674 fn `parseBothCondition`
- L1706 fn `parseBody`
- L2156 fn `pushGroup`
- L2165 fn `parseLook`
- L2301 fn `parseLookMulti`
- L2365 fn `parseRevealAll`
- L2384 fn `parseRevealIf`
- L2411 fn `parsePickWhat`
- L2471 fn `parsePer`
- L2496 fn `parseSelfCost`
- L2522 fn `parseStatic`
- L2863 fn `parseFromReminder`
- L2918 fn `mergeParsed`
- L2930 fn `parseGateTrigger`
- L2953 fn `parseZoneGate`
- L2976 fn `parseGrantFrame`
- L2985 **export** fn `splitAbilityLines`
- L3038 **export** fn `parseAbilityText`
- L3310 fn `parseOverloadBody`
- L3328 fn `readByGrammar`
- L3346 **export** type `ManualDiagnosis`
- L3365 **export** fn `diagnoseManualLine`
- L3396 fn `cardInfoOf`
- L3401 fn `auditGrammar`
- L3432 fn `mergeGrammar`
- L3442 type `Snapshot`
- L3443 fn `snapshot`
- L3447 fn `restore`
- L3460 fn `parseAwakenLink`
- L3468 fn `splitCondition`
- L3776 fn `parseLine`
- L4555 fn `isUnsafe`
- L4560 fn `selfKeywordStatic`
- L4574 fn `parseMark`
- L4662 fn `parseAltPlay`
- L4724 fn `evolveFilter`
- L4753 fn `parseEvolveSpec`
- L4799 fn `sClassZones`
- L4815 fn `parseSwapCondition`
- L4859 fn `parseReplacement`
- L4985 **export** fn `explainManual`

