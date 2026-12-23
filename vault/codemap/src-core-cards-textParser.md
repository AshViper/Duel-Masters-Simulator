---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5750行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L131 **export** fn `normalizeText`
- L362 **export** fn `lineDefKey`
- L382 fn `findLineDef`
- L394 fn `restate`
- L402 fn `stripIcons`
- L407 fn `normalizeKeepSpace`
- L554 **export** fn `applyKeywordLine`
- L615 type `ParsedTrigger`
- L642 fn `parseOtherTrigger`
- L677 fn `parseTrigger`
- L778 fn `stripOptional`
- L805 fn `parseMods`
- L895 fn `civList`
- L902 fn `setRaces`
- L927 fn `parseObject`
- L999 type `Zone`
- L1000 type `VerbRule`
- L1046 fn `parseSelfVerb`
- L1064 fn `parseTargeted`
- L1109 fn `parseGrant`
- L1131 **export** fn `parseSubject`
- L1173 fn `refTarget`
- L1179 fn `refAnyZone`
- L1185 fn `choosesCards`
- L1193 fn `parseRefSentence`
- L1272 fn `parseSentence`
- L1276 fn `parseSentenceByRegex`
- L1854 fn `splitClauses`
- L1871 interface `Group`
- L1877 fn `flattenGroups`
- L1882 fn `hasRealEffect`
- L1892 fn `parseBothCondition`
- L1929 fn `parseBody`
- L2457 fn `pushGroup`
- L2466 fn `parseLook`
- L2609 fn `parseLookMulti`
- L2673 fn `parseRevealAll`
- L2692 fn `parseRevealIf`
- L2719 fn `parsePickWhat`
- L2791 fn `parsePer`
- L2816 fn `parseSelfCost`
- L2842 fn `parseStatic`
- L3200 fn `parseFromReminder`
- L3255 fn `mergeParsed`
- L3267 fn `parseGateTrigger`
- L3290 fn `parseZoneGate`
- L3320 fn `parseGrantFrame`
- L3331 **export** fn `splitAbilityLines`
- L3393 fn `fixRaces`
- L3421 fn `dropMisread`
- L3432 fn `markFromGrave`
- L3453 **export** fn `parseAbilityText`
- L3495 fn `waveBodies`
- L3503 fn `parseAbilityLines`
- L3900 fn `parseOverloadBody`
- L3920 fn `readByGrammar`
- L3942 **export** type `ManualDiagnosis`
- L3961 **export** fn `diagnoseManualLine`
- L3992 fn `cardInfoOf`
- L3997 fn `auditGrammar`
- L4028 fn `mergeGrammar`
- L4039 type `Snapshot`
- L4040 fn `snapshot`
- L4044 fn `restore`
- L4057 fn `parseAwakenLink`
- L4070 fn `splitCondition`
- L4390 fn `parseLine`
- L5271 fn `isUnsafe`
- L5276 fn `selfKeywordStatic`
- L5290 **export** fn `parseMark`
- L5383 fn `parseAltPlay`
- L5458 fn `evolveFilter`
- L5487 fn `parseEvolveSpec`
- L5536 fn `sClassZones`
- L5552 fn `parseSwapCondition`
- L5599 fn `parseReplacement`
- L5733 **export** fn `explainManual`

