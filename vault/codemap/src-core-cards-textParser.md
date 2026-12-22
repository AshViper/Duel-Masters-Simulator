---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5338行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L31 **export** interface `ParsedAbilities`
- L82 **export** const `INFINITE_POWER`
- L87 **export** fn `normalizeText`
- L316 **export** fn `lineDefKey`
- L323 fn `findLineDef`
- L334 fn `stripIcons`
- L339 fn `normalizeKeepSpace`
- L474 **export** fn `applyKeywordLine`
- L534 type `ParsedTrigger`
- L561 fn `parseOtherTrigger`
- L596 fn `parseTrigger`
- L697 fn `stripOptional`
- L724 fn `parseMods`
- L808 fn `civList`
- L812 fn `setRaces`
- L827 fn `parseObject`
- L897 type `Zone`
- L898 type `VerbRule`
- L944 fn `parseSelfVerb`
- L962 fn `parseTargeted`
- L1007 fn `parseGrant`
- L1029 fn `parseSubject`
- L1065 fn `refTarget`
- L1071 fn `refAnyZone`
- L1077 fn `choosesCards`
- L1085 fn `parseRefSentence`
- L1164 fn `parseSentence`
- L1168 fn `parseSentenceByRegex`
- L1731 fn `splitClauses`
- L1748 interface `Group`
- L1754 fn `flattenGroups`
- L1759 fn `hasRealEffect`
- L1769 fn `parseBothCondition`
- L1801 fn `parseBody`
- L2329 fn `pushGroup`
- L2338 fn `parseLook`
- L2481 fn `parseLookMulti`
- L2545 fn `parseRevealAll`
- L2564 fn `parseRevealIf`
- L2591 fn `parsePickWhat`
- L2651 fn `parsePer`
- L2676 fn `parseSelfCost`
- L2702 fn `parseStatic`
- L3058 fn `parseFromReminder`
- L3113 fn `mergeParsed`
- L3125 fn `parseGateTrigger`
- L3148 fn `parseZoneGate`
- L3171 fn `parseGrantFrame`
- L3180 **export** fn `splitAbilityLines`
- L3233 **export** fn `parseAbilityText`
- L3527 fn `parseOverloadBody`
- L3545 fn `readByGrammar`
- L3567 **export** type `ManualDiagnosis`
- L3586 **export** fn `diagnoseManualLine`
- L3617 fn `cardInfoOf`
- L3622 fn `auditGrammar`
- L3653 fn `mergeGrammar`
- L3663 type `Snapshot`
- L3664 fn `snapshot`
- L3668 fn `restore`
- L3681 fn `parseAwakenLink`
- L3689 fn `splitCondition`
- L4004 fn `parseLine`
- L4862 fn `isUnsafe`
- L4867 fn `selfKeywordStatic`
- L4881 **export** fn `parseMark`
- L4974 fn `parseAltPlay`
- L5049 fn `evolveFilter`
- L5078 fn `parseEvolveSpec`
- L5125 fn `sClassZones`
- L5141 fn `parseSwapCondition`
- L5188 fn `parseReplacement`
- L5321 **export** fn `explainManual`

