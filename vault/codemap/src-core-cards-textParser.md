---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5566行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L72 **export** interface `ParsedAbilities`
- L123 **export** const `INFINITE_POWER`
- L128 **export** fn `normalizeText`
- L357 **export** fn `lineDefKey`
- L364 fn `findLineDef`
- L375 fn `stripIcons`
- L380 fn `normalizeKeepSpace`
- L523 **export** fn `applyKeywordLine`
- L584 type `ParsedTrigger`
- L611 fn `parseOtherTrigger`
- L646 fn `parseTrigger`
- L747 fn `stripOptional`
- L774 fn `parseMods`
- L863 fn `civList`
- L870 fn `setRaces`
- L895 fn `parseObject`
- L967 type `Zone`
- L968 type `VerbRule`
- L1014 fn `parseSelfVerb`
- L1032 fn `parseTargeted`
- L1077 fn `parseGrant`
- L1099 **export** fn `parseSubject`
- L1141 fn `refTarget`
- L1147 fn `refAnyZone`
- L1153 fn `choosesCards`
- L1161 fn `parseRefSentence`
- L1240 fn `parseSentence`
- L1244 fn `parseSentenceByRegex`
- L1822 fn `splitClauses`
- L1839 interface `Group`
- L1845 fn `flattenGroups`
- L1850 fn `hasRealEffect`
- L1860 fn `parseBothCondition`
- L1892 fn `parseBody`
- L2420 fn `pushGroup`
- L2429 fn `parseLook`
- L2572 fn `parseLookMulti`
- L2636 fn `parseRevealAll`
- L2655 fn `parseRevealIf`
- L2682 fn `parsePickWhat`
- L2742 fn `parsePer`
- L2767 fn `parseSelfCost`
- L2793 fn `parseStatic`
- L3151 fn `parseFromReminder`
- L3206 fn `mergeParsed`
- L3218 fn `parseGateTrigger`
- L3241 fn `parseZoneGate`
- L3271 fn `parseGrantFrame`
- L3280 **export** fn `splitAbilityLines`
- L3338 fn `dropMisread`
- L3349 fn `markFromGrave`
- L3370 **export** fn `parseAbilityText`
- L3406 fn `parseAbilityLines`
- L3741 fn `parseOverloadBody`
- L3761 fn `readByGrammar`
- L3783 **export** type `ManualDiagnosis`
- L3802 **export** fn `diagnoseManualLine`
- L3833 fn `cardInfoOf`
- L3838 fn `auditGrammar`
- L3869 fn `mergeGrammar`
- L3880 type `Snapshot`
- L3881 fn `snapshot`
- L3885 fn `restore`
- L3898 fn `parseAwakenLink`
- L3906 fn `splitCondition`
- L4221 fn `parseLine`
- L5089 fn `isUnsafe`
- L5094 fn `selfKeywordStatic`
- L5108 **export** fn `parseMark`
- L5201 fn `parseAltPlay`
- L5276 fn `evolveFilter`
- L5305 fn `parseEvolveSpec`
- L5352 fn `sClassZones`
- L5368 fn `parseSwapCondition`
- L5415 fn `parseReplacement`
- L5549 **export** fn `explainManual`

