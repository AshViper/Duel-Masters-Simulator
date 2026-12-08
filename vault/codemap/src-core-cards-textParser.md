---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/cards/textParser.ts（5058行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L301 **export** fn `lineDefKey`
- L308 fn `findLineDef`
- L318 fn `stripIcons`
- L323 fn `normalizeKeepSpace`
- L457 **export** fn `applyKeywordLine`
- L517 type `ParsedTrigger`
- L542 fn `parseOtherTrigger`
- L573 fn `parseTrigger`
- L668 fn `stripOptional`
- L695 fn `parseMods`
- L777 fn `civList`
- L781 fn `setRaces`
- L796 fn `parseObject`
- L864 type `Zone`
- L865 type `VerbRule`
- L911 fn `parseSelfVerb`
- L929 fn `parseTargeted`
- L974 fn `parseGrant`
- L996 fn `parseSubject`
- L1027 fn `refTarget`
- L1033 fn `refAnyZone`
- L1039 fn `choosesCards`
- L1047 fn `parseRefSentence`
- L1126 fn `parseSentence`
- L1130 fn `parseSentenceByRegex`
- L1643 fn `splitClauses`
- L1660 interface `Group`
- L1666 fn `flattenGroups`
- L1671 fn `hasRealEffect`
- L1681 fn `parseBothCondition`
- L1713 fn `parseBody`
- L2163 fn `pushGroup`
- L2172 fn `parseLook`
- L2308 fn `parseLookMulti`
- L2372 fn `parseRevealAll`
- L2391 fn `parseRevealIf`
- L2418 fn `parsePickWhat`
- L2478 fn `parsePer`
- L2503 fn `parseSelfCost`
- L2529 fn `parseStatic`
- L2881 fn `parseFromReminder`
- L2936 fn `mergeParsed`
- L2948 fn `parseGateTrigger`
- L2971 fn `parseZoneGate`
- L2994 fn `parseGrantFrame`
- L3003 **export** fn `splitAbilityLines`
- L3056 **export** fn `parseAbilityText`
- L3328 fn `parseOverloadBody`
- L3346 fn `readByGrammar`
- L3364 **export** type `ManualDiagnosis`
- L3383 **export** fn `diagnoseManualLine`
- L3414 fn `cardInfoOf`
- L3419 fn `auditGrammar`
- L3450 fn `mergeGrammar`
- L3460 type `Snapshot`
- L3461 fn `snapshot`
- L3465 fn `restore`
- L3478 fn `parseAwakenLink`
- L3486 fn `splitCondition`
- L3794 fn `parseLine`
- L4610 fn `isUnsafe`
- L4615 fn `selfKeywordStatic`
- L4629 fn `parseMark`
- L4717 fn `parseAltPlay`
- L4779 fn `evolveFilter`
- L4808 fn `parseEvolveSpec`
- L4855 fn `sClassZones`
- L4871 fn `parseSwapCondition`
- L4915 fn `parseReplacement`
- L5041 **export** fn `explainManual`

