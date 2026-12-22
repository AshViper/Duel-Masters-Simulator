---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5445行）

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
- L815 fn `civList`
- L822 fn `setRaces`
- L847 fn `parseObject`
- L919 type `Zone`
- L920 type `VerbRule`
- L966 fn `parseSelfVerb`
- L984 fn `parseTargeted`
- L1029 fn `parseGrant`
- L1051 **export** fn `parseSubject`
- L1092 fn `refTarget`
- L1098 fn `refAnyZone`
- L1104 fn `choosesCards`
- L1112 fn `parseRefSentence`
- L1191 fn `parseSentence`
- L1195 fn `parseSentenceByRegex`
- L1767 fn `splitClauses`
- L1784 interface `Group`
- L1790 fn `flattenGroups`
- L1795 fn `hasRealEffect`
- L1805 fn `parseBothCondition`
- L1837 fn `parseBody`
- L2365 fn `pushGroup`
- L2374 fn `parseLook`
- L2517 fn `parseLookMulti`
- L2581 fn `parseRevealAll`
- L2600 fn `parseRevealIf`
- L2627 fn `parsePickWhat`
- L2687 fn `parsePer`
- L2712 fn `parseSelfCost`
- L2738 fn `parseStatic`
- L3095 fn `parseFromReminder`
- L3150 fn `mergeParsed`
- L3162 fn `parseGateTrigger`
- L3185 fn `parseZoneGate`
- L3215 fn `parseGrantFrame`
- L3224 **export** fn `splitAbilityLines`
- L3282 fn `dropMisread`
- L3300 **export** fn `parseAbilityText`
- L3336 fn `parseAbilityLines`
- L3633 fn `parseOverloadBody`
- L3651 fn `readByGrammar`
- L3673 **export** type `ManualDiagnosis`
- L3692 **export** fn `diagnoseManualLine`
- L3723 fn `cardInfoOf`
- L3728 fn `auditGrammar`
- L3759 fn `mergeGrammar`
- L3770 type `Snapshot`
- L3771 fn `snapshot`
- L3775 fn `restore`
- L3788 fn `parseAwakenLink`
- L3796 fn `splitCondition`
- L4111 fn `parseLine`
- L4969 fn `isUnsafe`
- L4974 fn `selfKeywordStatic`
- L4988 **export** fn `parseMark`
- L5081 fn `parseAltPlay`
- L5156 fn `evolveFilter`
- L5185 fn `parseEvolveSpec`
- L5232 fn `sClassZones`
- L5248 fn `parseSwapCondition`
- L5295 fn `parseReplacement`
- L5428 **export** fn `explainManual`

