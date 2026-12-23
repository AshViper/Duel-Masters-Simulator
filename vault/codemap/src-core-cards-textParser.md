---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5747行）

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
- L3330 **export** fn `splitAbilityLines`
- L3392 fn `fixRaces`
- L3420 fn `dropMisread`
- L3431 fn `markFromGrave`
- L3452 **export** fn `parseAbilityText`
- L3494 fn `waveBodies`
- L3502 fn `parseAbilityLines`
- L3897 fn `parseOverloadBody`
- L3917 fn `readByGrammar`
- L3939 **export** type `ManualDiagnosis`
- L3958 **export** fn `diagnoseManualLine`
- L3989 fn `cardInfoOf`
- L3994 fn `auditGrammar`
- L4025 fn `mergeGrammar`
- L4036 type `Snapshot`
- L4037 fn `snapshot`
- L4041 fn `restore`
- L4054 fn `parseAwakenLink`
- L4067 fn `splitCondition`
- L4387 fn `parseLine`
- L5268 fn `isUnsafe`
- L5273 fn `selfKeywordStatic`
- L5287 **export** fn `parseMark`
- L5380 fn `parseAltPlay`
- L5455 fn `evolveFilter`
- L5484 fn `parseEvolveSpec`
- L5533 fn `sClassZones`
- L5549 fn `parseSwapCondition`
- L5596 fn `parseReplacement`
- L5730 **export** fn `explainManual`

