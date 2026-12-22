---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5546行）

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
- L1820 fn `splitClauses`
- L1837 interface `Group`
- L1843 fn `flattenGroups`
- L1848 fn `hasRealEffect`
- L1858 fn `parseBothCondition`
- L1890 fn `parseBody`
- L2418 fn `pushGroup`
- L2427 fn `parseLook`
- L2570 fn `parseLookMulti`
- L2634 fn `parseRevealAll`
- L2653 fn `parseRevealIf`
- L2680 fn `parsePickWhat`
- L2740 fn `parsePer`
- L2765 fn `parseSelfCost`
- L2791 fn `parseStatic`
- L3149 fn `parseFromReminder`
- L3204 fn `mergeParsed`
- L3216 fn `parseGateTrigger`
- L3239 fn `parseZoneGate`
- L3269 fn `parseGrantFrame`
- L3278 **export** fn `splitAbilityLines`
- L3336 fn `dropMisread`
- L3347 fn `markFromGrave`
- L3368 **export** fn `parseAbilityText`
- L3404 fn `parseAbilityLines`
- L3721 fn `parseOverloadBody`
- L3741 fn `readByGrammar`
- L3763 **export** type `ManualDiagnosis`
- L3782 **export** fn `diagnoseManualLine`
- L3813 fn `cardInfoOf`
- L3818 fn `auditGrammar`
- L3849 fn `mergeGrammar`
- L3860 type `Snapshot`
- L3861 fn `snapshot`
- L3865 fn `restore`
- L3878 fn `parseAwakenLink`
- L3886 fn `splitCondition`
- L4201 fn `parseLine`
- L5069 fn `isUnsafe`
- L5074 fn `selfKeywordStatic`
- L5088 **export** fn `parseMark`
- L5181 fn `parseAltPlay`
- L5256 fn `evolveFilter`
- L5285 fn `parseEvolveSpec`
- L5332 fn `sClassZones`
- L5348 fn `parseSwapCondition`
- L5395 fn `parseReplacement`
- L5529 **export** fn `explainManual`

