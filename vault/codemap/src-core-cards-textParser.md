---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5654行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L73 **export** interface `ParsedAbilities`
- L125 **export** const `INFINITE_POWER`
- L130 **export** fn `normalizeText`
- L359 **export** fn `lineDefKey`
- L366 fn `findLineDef`
- L377 fn `stripIcons`
- L382 fn `normalizeKeepSpace`
- L526 **export** fn `applyKeywordLine`
- L587 type `ParsedTrigger`
- L614 fn `parseOtherTrigger`
- L649 fn `parseTrigger`
- L750 fn `stripOptional`
- L777 fn `parseMods`
- L866 fn `civList`
- L873 fn `setRaces`
- L898 fn `parseObject`
- L970 type `Zone`
- L971 type `VerbRule`
- L1017 fn `parseSelfVerb`
- L1035 fn `parseTargeted`
- L1080 fn `parseGrant`
- L1102 **export** fn `parseSubject`
- L1144 fn `refTarget`
- L1150 fn `refAnyZone`
- L1156 fn `choosesCards`
- L1164 fn `parseRefSentence`
- L1243 fn `parseSentence`
- L1247 fn `parseSentenceByRegex`
- L1825 fn `splitClauses`
- L1842 interface `Group`
- L1848 fn `flattenGroups`
- L1853 fn `hasRealEffect`
- L1863 fn `parseBothCondition`
- L1900 fn `parseBody`
- L2428 fn `pushGroup`
- L2437 fn `parseLook`
- L2580 fn `parseLookMulti`
- L2644 fn `parseRevealAll`
- L2663 fn `parseRevealIf`
- L2690 fn `parsePickWhat`
- L2762 fn `parsePer`
- L2787 fn `parseSelfCost`
- L2813 fn `parseStatic`
- L3171 fn `parseFromReminder`
- L3226 fn `mergeParsed`
- L3238 fn `parseGateTrigger`
- L3261 fn `parseZoneGate`
- L3291 fn `parseGrantFrame`
- L3300 **export** fn `splitAbilityLines`
- L3358 fn `dropMisread`
- L3369 fn `markFromGrave`
- L3390 **export** fn `parseAbilityText`
- L3432 fn `waveBodies`
- L3440 fn `parseAbilityLines`
- L3813 fn `parseOverloadBody`
- L3833 fn `readByGrammar`
- L3855 **export** type `ManualDiagnosis`
- L3874 **export** fn `diagnoseManualLine`
- L3905 fn `cardInfoOf`
- L3910 fn `auditGrammar`
- L3941 fn `mergeGrammar`
- L3952 type `Snapshot`
- L3953 fn `snapshot`
- L3957 fn `restore`
- L3970 fn `parseAwakenLink`
- L3981 fn `splitCondition`
- L4296 fn `parseLine`
- L5176 fn `isUnsafe`
- L5181 fn `selfKeywordStatic`
- L5195 **export** fn `parseMark`
- L5288 fn `parseAltPlay`
- L5363 fn `evolveFilter`
- L5392 fn `parseEvolveSpec`
- L5440 fn `sClassZones`
- L5456 fn `parseSwapCondition`
- L5503 fn `parseReplacement`
- L5637 **export** fn `explainManual`

