---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/cards/textParser.ts（5194行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L309 **export** fn `lineDefKey`
- L316 fn `findLineDef`
- L326 fn `stripIcons`
- L331 fn `normalizeKeepSpace`
- L466 **export** fn `applyKeywordLine`
- L526 type `ParsedTrigger`
- L553 fn `parseOtherTrigger`
- L588 fn `parseTrigger`
- L689 fn `stripOptional`
- L716 fn `parseMods`
- L799 fn `civList`
- L803 fn `setRaces`
- L818 fn `parseObject`
- L886 type `Zone`
- L887 type `VerbRule`
- L933 fn `parseSelfVerb`
- L951 fn `parseTargeted`
- L996 fn `parseGrant`
- L1018 fn `parseSubject`
- L1054 fn `refTarget`
- L1060 fn `refAnyZone`
- L1066 fn `choosesCards`
- L1074 fn `parseRefSentence`
- L1153 fn `parseSentence`
- L1157 fn `parseSentenceByRegex`
- L1694 fn `splitClauses`
- L1711 interface `Group`
- L1717 fn `flattenGroups`
- L1722 fn `hasRealEffect`
- L1732 fn `parseBothCondition`
- L1764 fn `parseBody`
- L2254 fn `pushGroup`
- L2263 fn `parseLook`
- L2406 fn `parseLookMulti`
- L2470 fn `parseRevealAll`
- L2489 fn `parseRevealIf`
- L2516 fn `parsePickWhat`
- L2576 fn `parsePer`
- L2601 fn `parseSelfCost`
- L2627 fn `parseStatic`
- L2983 fn `parseFromReminder`
- L3038 fn `mergeParsed`
- L3050 fn `parseGateTrigger`
- L3073 fn `parseZoneGate`
- L3096 fn `parseGrantFrame`
- L3105 **export** fn `splitAbilityLines`
- L3158 **export** fn `parseAbilityText`
- L3430 fn `parseOverloadBody`
- L3448 fn `readByGrammar`
- L3470 **export** type `ManualDiagnosis`
- L3489 **export** fn `diagnoseManualLine`
- L3520 fn `cardInfoOf`
- L3525 fn `auditGrammar`
- L3556 fn `mergeGrammar`
- L3566 type `Snapshot`
- L3567 fn `snapshot`
- L3571 fn `restore`
- L3584 fn `parseAwakenLink`
- L3592 fn `splitCondition`
- L3907 fn `parseLine`
- L4730 fn `isUnsafe`
- L4735 fn `selfKeywordStatic`
- L4749 fn `parseMark`
- L4837 fn `parseAltPlay`
- L4912 fn `evolveFilter`
- L4941 fn `parseEvolveSpec`
- L4988 fn `sClassZones`
- L5004 fn `parseSwapCondition`
- L5051 fn `parseReplacement`
- L5177 **export** fn `explainManual`

