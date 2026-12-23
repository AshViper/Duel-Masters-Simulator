---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/textParser.ts（5784行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L74 **export** interface `ParsedAbilities`
- L126 **export** const `INFINITE_POWER`
- L131 **export** fn `normalizeText`
- L362 **export** fn `lineDefKey`
- L382 fn `findLineDef`
- L394 fn `restate`
- L402 fn `stripIcons`
- L407 fn `normalizeKeepSpace`
- L554 **export** fn `applyKeywordLine`
- L615 type `ParsedTrigger`
- L642 fn `parseOtherTrigger`
- L677 fn `parseTrigger`
- L778 fn `stripOptional`
- L805 fn `parseMods`
- L895 fn `civList`
- L902 fn `setRaces`
- L927 fn `parseObject`
- L999 type `Zone`
- L1000 type `VerbRule`
- L1046 fn `parseSelfVerb`
- L1064 fn `parseTargeted`
- L1109 fn `parseGrant`
- L1131 **export** fn `parseSubject`
- L1173 fn `refTarget`
- L1179 fn `refAnyZone`
- L1185 fn `choosesCards`
- L1193 fn `parseRefSentence`
- L1272 fn `parseSentence`
- L1276 fn `parseSentenceByRegex`
- L1854 fn `splitClauses`
- L1871 interface `Group`
- L1877 fn `flattenGroups`
- L1882 fn `hasRealEffect`
- L1892 fn `parseBothCondition`
- L1929 fn `parseBody`
- L2457 fn `pushGroup`
- L2466 fn `parseLook`
- L2609 fn `parseLookMulti`
- L2673 fn `parseRevealAll`
- L2692 fn `parseRevealIf`
- L2719 fn `parsePickWhat`
- L2791 fn `parsePer`
- L2816 fn `parseSelfCost`
- L2842 fn `parseStatic`
- L3200 fn `parseFromReminder`
- L3255 fn `mergeParsed`
- L3267 fn `parseGateTrigger`
- L3290 fn `parseZoneGate`
- L3320 fn `parseGrantFrame`
- L3336 **export** fn `splitAbilityLines`
- L3416 fn `fixRaces`
- L3444 fn `dropMisread`
- L3455 fn `markFromGrave`
- L3476 **export** fn `parseAbilityText`
- L3520 fn `waveBodies`
- L3528 fn `parseAbilityLines`
- L3934 fn `parseOverloadBody`
- L3954 fn `readByGrammar`
- L3976 **export** type `ManualDiagnosis`
- L3995 **export** fn `diagnoseManualLine`
- L4026 fn `cardInfoOf`
- L4031 fn `auditGrammar`
- L4062 fn `mergeGrammar`
- L4073 type `Snapshot`
- L4074 fn `snapshot`
- L4078 fn `restore`
- L4091 fn `parseAwakenLink`
- L4104 fn `splitCondition`
- L4424 fn `parseLine`
- L5305 fn `isUnsafe`
- L5310 fn `selfKeywordStatic`
- L5324 **export** fn `parseMark`
- L5417 fn `parseAltPlay`
- L5492 fn `evolveFilter`
- L5521 fn `parseEvolveSpec`
- L5570 fn `sClassZones`
- L5586 fn `parseSwapCondition`
- L5633 fn `parseReplacement`
- L5767 **export** fn `explainManual`

