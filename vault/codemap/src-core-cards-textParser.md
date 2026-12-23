---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5754行）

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
- L3333 **export** fn `splitAbilityLines`
- L3395 fn `fixRaces`
- L3423 fn `dropMisread`
- L3434 fn `markFromGrave`
- L3455 **export** fn `parseAbilityText`
- L3497 fn `waveBodies`
- L3505 fn `parseAbilityLines`
- L3904 fn `parseOverloadBody`
- L3924 fn `readByGrammar`
- L3946 **export** type `ManualDiagnosis`
- L3965 **export** fn `diagnoseManualLine`
- L3996 fn `cardInfoOf`
- L4001 fn `auditGrammar`
- L4032 fn `mergeGrammar`
- L4043 type `Snapshot`
- L4044 fn `snapshot`
- L4048 fn `restore`
- L4061 fn `parseAwakenLink`
- L4074 fn `splitCondition`
- L4394 fn `parseLine`
- L5275 fn `isUnsafe`
- L5280 fn `selfKeywordStatic`
- L5294 **export** fn `parseMark`
- L5387 fn `parseAltPlay`
- L5462 fn `evolveFilter`
- L5491 fn `parseEvolveSpec`
- L5540 fn `sClassZones`
- L5556 fn `parseSwapCondition`
- L5603 fn `parseReplacement`
- L5737 **export** fn `explainManual`

