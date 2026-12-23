---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5584行）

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
- L1897 fn `parseBody`
- L2425 fn `pushGroup`
- L2434 fn `parseLook`
- L2577 fn `parseLookMulti`
- L2641 fn `parseRevealAll`
- L2660 fn `parseRevealIf`
- L2687 fn `parsePickWhat`
- L2759 fn `parsePer`
- L2784 fn `parseSelfCost`
- L2810 fn `parseStatic`
- L3168 fn `parseFromReminder`
- L3223 fn `mergeParsed`
- L3235 fn `parseGateTrigger`
- L3258 fn `parseZoneGate`
- L3288 fn `parseGrantFrame`
- L3297 **export** fn `splitAbilityLines`
- L3355 fn `dropMisread`
- L3366 fn `markFromGrave`
- L3387 **export** fn `parseAbilityText`
- L3423 fn `parseAbilityLines`
- L3758 fn `parseOverloadBody`
- L3778 fn `readByGrammar`
- L3800 **export** type `ManualDiagnosis`
- L3819 **export** fn `diagnoseManualLine`
- L3850 fn `cardInfoOf`
- L3855 fn `auditGrammar`
- L3886 fn `mergeGrammar`
- L3897 type `Snapshot`
- L3898 fn `snapshot`
- L3902 fn `restore`
- L3915 fn `parseAwakenLink`
- L3923 fn `splitCondition`
- L4238 fn `parseLine`
- L5106 fn `isUnsafe`
- L5111 fn `selfKeywordStatic`
- L5125 **export** fn `parseMark`
- L5218 fn `parseAltPlay`
- L5293 fn `evolveFilter`
- L5322 fn `parseEvolveSpec`
- L5370 fn `sClassZones`
- L5386 fn `parseSwapCondition`
- L5433 fn `parseReplacement`
- L5567 **export** fn `explainManual`

