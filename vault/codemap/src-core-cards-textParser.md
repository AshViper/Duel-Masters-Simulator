---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5628行）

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
- L524 **export** fn `applyKeywordLine`
- L585 type `ParsedTrigger`
- L612 fn `parseOtherTrigger`
- L647 fn `parseTrigger`
- L748 fn `stripOptional`
- L775 fn `parseMods`
- L864 fn `civList`
- L871 fn `setRaces`
- L896 fn `parseObject`
- L968 type `Zone`
- L969 type `VerbRule`
- L1015 fn `parseSelfVerb`
- L1033 fn `parseTargeted`
- L1078 fn `parseGrant`
- L1100 **export** fn `parseSubject`
- L1142 fn `refTarget`
- L1148 fn `refAnyZone`
- L1154 fn `choosesCards`
- L1162 fn `parseRefSentence`
- L1241 fn `parseSentence`
- L1245 fn `parseSentenceByRegex`
- L1823 fn `splitClauses`
- L1840 interface `Group`
- L1846 fn `flattenGroups`
- L1851 fn `hasRealEffect`
- L1861 fn `parseBothCondition`
- L1898 fn `parseBody`
- L2426 fn `pushGroup`
- L2435 fn `parseLook`
- L2578 fn `parseLookMulti`
- L2642 fn `parseRevealAll`
- L2661 fn `parseRevealIf`
- L2688 fn `parsePickWhat`
- L2760 fn `parsePer`
- L2785 fn `parseSelfCost`
- L2811 fn `parseStatic`
- L3169 fn `parseFromReminder`
- L3224 fn `mergeParsed`
- L3236 fn `parseGateTrigger`
- L3259 fn `parseZoneGate`
- L3289 fn `parseGrantFrame`
- L3298 **export** fn `splitAbilityLines`
- L3356 fn `dropMisread`
- L3367 fn `markFromGrave`
- L3388 **export** fn `parseAbilityText`
- L3430 fn `waveBodies`
- L3438 fn `parseAbilityLines`
- L3796 fn `parseOverloadBody`
- L3816 fn `readByGrammar`
- L3838 **export** type `ManualDiagnosis`
- L3857 **export** fn `diagnoseManualLine`
- L3888 fn `cardInfoOf`
- L3893 fn `auditGrammar`
- L3924 fn `mergeGrammar`
- L3935 type `Snapshot`
- L3936 fn `snapshot`
- L3940 fn `restore`
- L3953 fn `parseAwakenLink`
- L3964 fn `splitCondition`
- L4279 fn `parseLine`
- L5150 fn `isUnsafe`
- L5155 fn `selfKeywordStatic`
- L5169 **export** fn `parseMark`
- L5262 fn `parseAltPlay`
- L5337 fn `evolveFilter`
- L5366 fn `parseEvolveSpec`
- L5414 fn `sClassZones`
- L5430 fn `parseSwapCondition`
- L5477 fn `parseReplacement`
- L5611 **export** fn `explainManual`

