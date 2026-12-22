---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5354行）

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
- L476 **export** fn `applyKeywordLine`
- L536 type `ParsedTrigger`
- L563 fn `parseOtherTrigger`
- L598 fn `parseTrigger`
- L699 fn `stripOptional`
- L726 fn `parseMods`
- L810 fn `civList`
- L814 fn `setRaces`
- L829 fn `parseObject`
- L899 type `Zone`
- L900 type `VerbRule`
- L946 fn `parseSelfVerb`
- L964 fn `parseTargeted`
- L1009 fn `parseGrant`
- L1031 fn `parseSubject`
- L1067 fn `refTarget`
- L1073 fn `refAnyZone`
- L1079 fn `choosesCards`
- L1087 fn `parseRefSentence`
- L1166 fn `parseSentence`
- L1170 fn `parseSentenceByRegex`
- L1740 fn `splitClauses`
- L1757 interface `Group`
- L1763 fn `flattenGroups`
- L1768 fn `hasRealEffect`
- L1778 fn `parseBothCondition`
- L1810 fn `parseBody`
- L2338 fn `pushGroup`
- L2347 fn `parseLook`
- L2490 fn `parseLookMulti`
- L2554 fn `parseRevealAll`
- L2573 fn `parseRevealIf`
- L2600 fn `parsePickWhat`
- L2660 fn `parsePer`
- L2685 fn `parseSelfCost`
- L2711 fn `parseStatic`
- L3067 fn `parseFromReminder`
- L3122 fn `mergeParsed`
- L3134 fn `parseGateTrigger`
- L3157 fn `parseZoneGate`
- L3187 fn `parseGrantFrame`
- L3196 **export** fn `splitAbilityLines`
- L3249 **export** fn `parseAbilityText`
- L3543 fn `parseOverloadBody`
- L3561 fn `readByGrammar`
- L3583 **export** type `ManualDiagnosis`
- L3602 **export** fn `diagnoseManualLine`
- L3633 fn `cardInfoOf`
- L3638 fn `auditGrammar`
- L3669 fn `mergeGrammar`
- L3679 type `Snapshot`
- L3680 fn `snapshot`
- L3684 fn `restore`
- L3697 fn `parseAwakenLink`
- L3705 fn `splitCondition`
- L4020 fn `parseLine`
- L4878 fn `isUnsafe`
- L4883 fn `selfKeywordStatic`
- L4897 **export** fn `parseMark`
- L4990 fn `parseAltPlay`
- L5065 fn `evolveFilter`
- L5094 fn `parseEvolveSpec`
- L5141 fn `sClassZones`
- L5157 fn `parseSwapCondition`
- L5204 fn `parseReplacement`
- L5337 **export** fn `explainManual`

