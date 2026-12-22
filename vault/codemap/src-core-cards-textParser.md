---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5463行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L32 **export** interface `ParsedAbilities`
- L83 **export** const `INFINITE_POWER`
- L88 **export** fn `normalizeText`
- L317 **export** fn `lineDefKey`
- L324 fn `findLineDef`
- L335 fn `stripIcons`
- L340 fn `normalizeKeepSpace`
- L477 **export** fn `applyKeywordLine`
- L538 type `ParsedTrigger`
- L565 fn `parseOtherTrigger`
- L600 fn `parseTrigger`
- L701 fn `stripOptional`
- L728 fn `parseMods`
- L817 fn `civList`
- L824 fn `setRaces`
- L849 fn `parseObject`
- L921 type `Zone`
- L922 type `VerbRule`
- L968 fn `parseSelfVerb`
- L986 fn `parseTargeted`
- L1031 fn `parseGrant`
- L1053 **export** fn `parseSubject`
- L1095 fn `refTarget`
- L1101 fn `refAnyZone`
- L1107 fn `choosesCards`
- L1115 fn `parseRefSentence`
- L1194 fn `parseSentence`
- L1198 fn `parseSentenceByRegex`
- L1770 fn `splitClauses`
- L1787 interface `Group`
- L1793 fn `flattenGroups`
- L1798 fn `hasRealEffect`
- L1808 fn `parseBothCondition`
- L1840 fn `parseBody`
- L2368 fn `pushGroup`
- L2377 fn `parseLook`
- L2520 fn `parseLookMulti`
- L2584 fn `parseRevealAll`
- L2603 fn `parseRevealIf`
- L2630 fn `parsePickWhat`
- L2690 fn `parsePer`
- L2715 fn `parseSelfCost`
- L2741 fn `parseStatic`
- L3098 fn `parseFromReminder`
- L3153 fn `mergeParsed`
- L3165 fn `parseGateTrigger`
- L3188 fn `parseZoneGate`
- L3218 fn `parseGrantFrame`
- L3227 **export** fn `splitAbilityLines`
- L3285 fn `dropMisread`
- L3296 fn `markFromGrave`
- L3317 **export** fn `parseAbilityText`
- L3353 fn `parseAbilityLines`
- L3650 fn `parseOverloadBody`
- L3668 fn `readByGrammar`
- L3690 **export** type `ManualDiagnosis`
- L3709 **export** fn `diagnoseManualLine`
- L3740 fn `cardInfoOf`
- L3745 fn `auditGrammar`
- L3776 fn `mergeGrammar`
- L3787 type `Snapshot`
- L3788 fn `snapshot`
- L3792 fn `restore`
- L3805 fn `parseAwakenLink`
- L3813 fn `splitCondition`
- L4128 fn `parseLine`
- L4987 fn `isUnsafe`
- L4992 fn `selfKeywordStatic`
- L5006 **export** fn `parseMark`
- L5099 fn `parseAltPlay`
- L5174 fn `evolveFilter`
- L5203 fn `parseEvolveSpec`
- L5250 fn `sClassZones`
- L5266 fn `parseSwapCondition`
- L5313 fn `parseReplacement`
- L5446 **export** fn `explainManual`

