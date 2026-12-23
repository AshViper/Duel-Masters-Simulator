---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5630行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L72 **export** interface `ParsedAbilities`
- L124 **export** const `INFINITE_POWER`
- L129 **export** fn `normalizeText`
- L358 **export** fn `lineDefKey`
- L365 fn `findLineDef`
- L376 fn `stripIcons`
- L381 fn `normalizeKeepSpace`
- L525 **export** fn `applyKeywordLine`
- L586 type `ParsedTrigger`
- L613 fn `parseOtherTrigger`
- L648 fn `parseTrigger`
- L749 fn `stripOptional`
- L776 fn `parseMods`
- L865 fn `civList`
- L872 fn `setRaces`
- L897 fn `parseObject`
- L969 type `Zone`
- L970 type `VerbRule`
- L1016 fn `parseSelfVerb`
- L1034 fn `parseTargeted`
- L1079 fn `parseGrant`
- L1101 **export** fn `parseSubject`
- L1143 fn `refTarget`
- L1149 fn `refAnyZone`
- L1155 fn `choosesCards`
- L1163 fn `parseRefSentence`
- L1242 fn `parseSentence`
- L1246 fn `parseSentenceByRegex`
- L1824 fn `splitClauses`
- L1841 interface `Group`
- L1847 fn `flattenGroups`
- L1852 fn `hasRealEffect`
- L1862 fn `parseBothCondition`
- L1899 fn `parseBody`
- L2427 fn `pushGroup`
- L2436 fn `parseLook`
- L2579 fn `parseLookMulti`
- L2643 fn `parseRevealAll`
- L2662 fn `parseRevealIf`
- L2689 fn `parsePickWhat`
- L2761 fn `parsePer`
- L2786 fn `parseSelfCost`
- L2812 fn `parseStatic`
- L3170 fn `parseFromReminder`
- L3225 fn `mergeParsed`
- L3237 fn `parseGateTrigger`
- L3260 fn `parseZoneGate`
- L3290 fn `parseGrantFrame`
- L3299 **export** fn `splitAbilityLines`
- L3357 fn `dropMisread`
- L3368 fn `markFromGrave`
- L3389 **export** fn `parseAbilityText`
- L3431 fn `waveBodies`
- L3439 fn `parseAbilityLines`
- L3798 fn `parseOverloadBody`
- L3818 fn `readByGrammar`
- L3840 **export** type `ManualDiagnosis`
- L3859 **export** fn `diagnoseManualLine`
- L3890 fn `cardInfoOf`
- L3895 fn `auditGrammar`
- L3926 fn `mergeGrammar`
- L3937 type `Snapshot`
- L3938 fn `snapshot`
- L3942 fn `restore`
- L3955 fn `parseAwakenLink`
- L3966 fn `splitCondition`
- L4281 fn `parseLine`
- L5152 fn `isUnsafe`
- L5157 fn `selfKeywordStatic`
- L5171 **export** fn `parseMark`
- L5264 fn `parseAltPlay`
- L5339 fn `evolveFilter`
- L5368 fn `parseEvolveSpec`
- L5416 fn `sClassZones`
- L5432 fn `parseSwapCondition`
- L5479 fn `parseReplacement`
- L5613 **export** fn `explainManual`

