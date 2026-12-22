---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5198行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L313 **export** fn `lineDefKey`
- L320 fn `findLineDef`
- L330 fn `stripIcons`
- L335 fn `normalizeKeepSpace`
- L470 **export** fn `applyKeywordLine`
- L530 type `ParsedTrigger`
- L557 fn `parseOtherTrigger`
- L592 fn `parseTrigger`
- L693 fn `stripOptional`
- L720 fn `parseMods`
- L803 fn `civList`
- L807 fn `setRaces`
- L822 fn `parseObject`
- L890 type `Zone`
- L891 type `VerbRule`
- L937 fn `parseSelfVerb`
- L955 fn `parseTargeted`
- L1000 fn `parseGrant`
- L1022 fn `parseSubject`
- L1058 fn `refTarget`
- L1064 fn `refAnyZone`
- L1070 fn `choosesCards`
- L1078 fn `parseRefSentence`
- L1157 fn `parseSentence`
- L1161 fn `parseSentenceByRegex`
- L1698 fn `splitClauses`
- L1715 interface `Group`
- L1721 fn `flattenGroups`
- L1726 fn `hasRealEffect`
- L1736 fn `parseBothCondition`
- L1768 fn `parseBody`
- L2258 fn `pushGroup`
- L2267 fn `parseLook`
- L2410 fn `parseLookMulti`
- L2474 fn `parseRevealAll`
- L2493 fn `parseRevealIf`
- L2520 fn `parsePickWhat`
- L2580 fn `parsePer`
- L2605 fn `parseSelfCost`
- L2631 fn `parseStatic`
- L2987 fn `parseFromReminder`
- L3042 fn `mergeParsed`
- L3054 fn `parseGateTrigger`
- L3077 fn `parseZoneGate`
- L3100 fn `parseGrantFrame`
- L3109 **export** fn `splitAbilityLines`
- L3162 **export** fn `parseAbilityText`
- L3434 fn `parseOverloadBody`
- L3452 fn `readByGrammar`
- L3474 **export** type `ManualDiagnosis`
- L3493 **export** fn `diagnoseManualLine`
- L3524 fn `cardInfoOf`
- L3529 fn `auditGrammar`
- L3560 fn `mergeGrammar`
- L3570 type `Snapshot`
- L3571 fn `snapshot`
- L3575 fn `restore`
- L3588 fn `parseAwakenLink`
- L3596 fn `splitCondition`
- L3911 fn `parseLine`
- L4734 fn `isUnsafe`
- L4739 fn `selfKeywordStatic`
- L4753 fn `parseMark`
- L4841 fn `parseAltPlay`
- L4916 fn `evolveFilter`
- L4945 fn `parseEvolveSpec`
- L4992 fn `sClassZones`
- L5008 fn `parseSwapCondition`
- L5055 fn `parseReplacement`
- L5181 **export** fn `explainManual`

