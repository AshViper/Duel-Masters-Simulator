---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5507行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L68 **export** interface `ParsedAbilities`
- L119 **export** const `INFINITE_POWER`
- L124 **export** fn `normalizeText`
- L353 **export** fn `lineDefKey`
- L360 fn `findLineDef`
- L371 fn `stripIcons`
- L376 fn `normalizeKeepSpace`
- L518 **export** fn `applyKeywordLine`
- L579 type `ParsedTrigger`
- L606 fn `parseOtherTrigger`
- L641 fn `parseTrigger`
- L742 fn `stripOptional`
- L769 fn `parseMods`
- L858 fn `civList`
- L865 fn `setRaces`
- L890 fn `parseObject`
- L962 type `Zone`
- L963 type `VerbRule`
- L1009 fn `parseSelfVerb`
- L1027 fn `parseTargeted`
- L1072 fn `parseGrant`
- L1094 **export** fn `parseSubject`
- L1136 fn `refTarget`
- L1142 fn `refAnyZone`
- L1148 fn `choosesCards`
- L1156 fn `parseRefSentence`
- L1235 fn `parseSentence`
- L1239 fn `parseSentenceByRegex`
- L1811 fn `splitClauses`
- L1828 interface `Group`
- L1834 fn `flattenGroups`
- L1839 fn `hasRealEffect`
- L1849 fn `parseBothCondition`
- L1881 fn `parseBody`
- L2409 fn `pushGroup`
- L2418 fn `parseLook`
- L2561 fn `parseLookMulti`
- L2625 fn `parseRevealAll`
- L2644 fn `parseRevealIf`
- L2671 fn `parsePickWhat`
- L2731 fn `parsePer`
- L2756 fn `parseSelfCost`
- L2782 fn `parseStatic`
- L3140 fn `parseFromReminder`
- L3195 fn `mergeParsed`
- L3207 fn `parseGateTrigger`
- L3230 fn `parseZoneGate`
- L3260 fn `parseGrantFrame`
- L3269 **export** fn `splitAbilityLines`
- L3327 fn `dropMisread`
- L3338 fn `markFromGrave`
- L3359 **export** fn `parseAbilityText`
- L3395 fn `parseAbilityLines`
- L3694 fn `parseOverloadBody`
- L3712 fn `readByGrammar`
- L3734 **export** type `ManualDiagnosis`
- L3753 **export** fn `diagnoseManualLine`
- L3784 fn `cardInfoOf`
- L3789 fn `auditGrammar`
- L3820 fn `mergeGrammar`
- L3831 type `Snapshot`
- L3832 fn `snapshot`
- L3836 fn `restore`
- L3849 fn `parseAwakenLink`
- L3857 fn `splitCondition`
- L4172 fn `parseLine`
- L5031 fn `isUnsafe`
- L5036 fn `selfKeywordStatic`
- L5050 **export** fn `parseMark`
- L5143 fn `parseAltPlay`
- L5218 fn `evolveFilter`
- L5247 fn `parseEvolveSpec`
- L5294 fn `sClassZones`
- L5310 fn `parseSwapCondition`
- L5357 fn `parseReplacement`
- L5490 **export** fn `explainManual`

