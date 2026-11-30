---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4907行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L284 **export** fn `lineDefKey`
- L291 fn `findLineDef`
- L301 fn `stripIcons`
- L306 fn `normalizeKeepSpace`
- L438 **export** fn `applyKeywordLine`
- L498 type `ParsedTrigger`
- L522 fn `parseOtherTrigger`
- L553 fn `parseTrigger`
- L648 fn `stripOptional`
- L675 fn `parseMods`
- L757 fn `civList`
- L761 fn `setRaces`
- L776 fn `parseObject`
- L844 type `Zone`
- L845 type `VerbRule`
- L891 fn `parseSelfVerb`
- L909 fn `parseTargeted`
- L953 fn `parseGrant`
- L975 fn `parseSubject`
- L1006 fn `refTarget`
- L1012 fn `refAnyZone`
- L1018 fn `choosesCards`
- L1026 fn `parseRefSentence`
- L1105 fn `parseSentence`
- L1109 fn `parseSentenceByRegex`
- L1613 fn `splitClauses`
- L1630 interface `Group`
- L1636 fn `flattenGroups`
- L1641 fn `hasRealEffect`
- L1651 fn `parseBothCondition`
- L1683 fn `parseBody`
- L2125 fn `pushGroup`
- L2134 fn `parseLook`
- L2270 fn `parseLookMulti`
- L2334 fn `parseRevealAll`
- L2353 fn `parseRevealIf`
- L2380 fn `parsePickWhat`
- L2440 fn `parsePer`
- L2465 fn `parseSelfCost`
- L2479 fn `parseStatic`
- L2815 fn `parseFromReminder`
- L2870 fn `mergeParsed`
- L2882 fn `parseGateTrigger`
- L2905 fn `parseZoneGate`
- L2928 fn `parseGrantFrame`
- L2937 **export** fn `splitAbilityLines`
- L2990 **export** fn `parseAbilityText`
- L3262 fn `parseOverloadBody`
- L3280 fn `readByGrammar`
- L3298 **export** type `ManualDiagnosis`
- L3317 **export** fn `diagnoseManualLine`
- L3348 fn `cardInfoOf`
- L3353 fn `auditGrammar`
- L3384 fn `mergeGrammar`
- L3394 type `Snapshot`
- L3395 fn `snapshot`
- L3399 fn `restore`
- L3412 fn `parseAwakenLink`
- L3420 fn `splitCondition`
- L3728 fn `parseLine`
- L4481 fn `isUnsafe`
- L4486 fn `selfKeywordStatic`
- L4500 fn `parseMark`
- L4588 fn `parseAltPlay`
- L4650 fn `evolveFilter`
- L4673 fn `parseEvolveSpec`
- L4717 fn `sClassZones`
- L4733 fn `parseSwapCondition`
- L4777 fn `parseReplacement`
- L4890 **export** fn `explainManual`

