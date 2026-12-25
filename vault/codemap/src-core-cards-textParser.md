---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/textParser.ts（5970行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L134 **export** fn `normalizeText`
- L144 fn `normalizeUncached`
- L377 **export** fn `lineDefKey`
- L398 fn `findLineDef`
- L411 fn `restate`
- L419 fn `stripIcons`
- L424 fn `normalizeKeepSpace`
- L571 **export** fn `applyKeywordLine`
- L632 type `ParsedTrigger`
- L659 fn `parseOtherTrigger`
- L694 fn `parseTrigger`
- L795 fn `stripOptional`
- L822 fn `parseMods`
- L912 fn `civList`
- L919 fn `setRaces`
- L944 fn `parseObject`
- L1016 type `Zone`
- L1017 type `VerbRule`
- L1063 fn `parseSelfVerb`
- L1081 fn `parseTargeted`
- L1126 fn `parseGrant`
- L1148 **export** fn `parseSubject`
- L1190 fn `refTarget`
- L1196 fn `refAnyZone`
- L1202 fn `choosesCards`
- L1210 fn `parseRefSentence`
- L1289 fn `parseSentence`
- L1293 fn `parseSentenceByRegex`
- L1871 fn `splitClauses`
- L1888 interface `Group`
- L1894 fn `flattenGroups`
- L1899 fn `hasRealEffect`
- L1909 fn `parseBothCondition`
- L1946 fn `parseBody`
- L2477 fn `pushGroup`
- L2486 fn `parseLook`
- L2629 fn `parseLookMulti`
- L2693 fn `parseRevealAll`
- L2712 fn `parseRevealIf`
- L2739 fn `parsePickWhat`
- L2811 fn `parsePer`
- L2836 fn `parseSelfCost`
- L2862 fn `parseStatic`
- L3223 fn `parseFromReminder`
- L3278 fn `mergeParsed`
- L3290 fn `parseGateTrigger`
- L3313 fn `parseZoneGate`
- L3343 fn `parseGrantFrame`
- L3359 **export** fn `splitAbilityLines`
- L3452 fn `fixRaces`
- L3480 fn `dropMisread`
- L3491 fn `markFromGrave`
- L3512 **export** fn `parseAbilityText`
- L3567 fn `waveBodies`
- L3575 fn `parseAbilityLines`
- L4110 fn `parseOverloadBody`
- L4135 fn `readByGrammar`
- L4157 **export** type `ManualDiagnosis`
- L4176 **export** fn `diagnoseManualLine`
- L4207 fn `cardInfoOf`
- L4212 fn `auditGrammar`
- L4243 fn `mergeGrammar`
- L4254 type `Snapshot`
- L4255 fn `snapshot`
- L4259 fn `restore`
- L4272 fn `parseAwakenLink`
- L4285 fn `splitCondition`
- L4605 fn `parseLine`
- L5486 fn `isUnsafe`
- L5491 fn `selfKeywordStatic`
- L5505 **export** fn `parseMark`
- L5598 fn `parseAltPlay`
- L5673 fn `evolveFilter`
- L5702 fn `parseEvolveSpec`
- L5756 fn `sClassZones`
- L5772 fn `parseSwapCondition`
- L5819 fn `parseReplacement`
- L5953 **export** fn `explainManual`

