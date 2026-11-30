---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4820行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L280 **export** fn `lineDefKey`
- L287 fn `findLineDef`
- L297 fn `stripIcons`
- L302 fn `normalizeKeepSpace`
- L430 **export** fn `applyKeywordLine`
- L490 type `ParsedTrigger`
- L514 fn `parseOtherTrigger`
- L545 fn `parseTrigger`
- L640 fn `stripOptional`
- L667 fn `parseMods`
- L749 fn `civList`
- L753 fn `setRaces`
- L768 fn `parseObject`
- L836 type `Zone`
- L837 type `VerbRule`
- L883 fn `parseSelfVerb`
- L901 fn `parseTargeted`
- L945 fn `parseGrant`
- L967 fn `parseSubject`
- L998 fn `refTarget`
- L1004 fn `refAnyZone`
- L1010 fn `choosesCards`
- L1018 fn `parseRefSentence`
- L1097 fn `parseSentence`
- L1101 fn `parseSentenceByRegex`
- L1590 fn `splitClauses`
- L1607 interface `Group`
- L1613 fn `flattenGroups`
- L1618 fn `hasRealEffect`
- L1628 fn `parseBothCondition`
- L1660 fn `parseBody`
- L2102 fn `pushGroup`
- L2111 fn `parseLook`
- L2247 fn `parseLookMulti`
- L2311 fn `parseRevealAll`
- L2330 fn `parseRevealIf`
- L2357 fn `parsePickWhat`
- L2417 fn `parsePer`
- L2442 fn `parseSelfCost`
- L2456 fn `parseStatic`
- L2790 fn `parseFromReminder`
- L2845 fn `mergeParsed`
- L2857 fn `parseGateTrigger`
- L2880 fn `parseZoneGate`
- L2903 fn `parseGrantFrame`
- L2912 **export** fn `splitAbilityLines`
- L2965 **export** fn `parseAbilityText`
- L3236 fn `parseOverloadBody`
- L3254 fn `readByGrammar`
- L3262 **export** type `ManualDiagnosis`
- L3281 **export** fn `diagnoseManualLine`
- L3312 fn `cardInfoOf`
- L3317 fn `auditGrammar`
- L3348 fn `mergeGrammar`
- L3358 type `Snapshot`
- L3359 fn `snapshot`
- L3363 fn `restore`
- L3376 fn `parseAwakenLink`
- L3384 fn `splitCondition`
- L3686 fn `parseLine`
- L4398 fn `isUnsafe`
- L4403 fn `selfKeywordStatic`
- L4417 fn `parseMark`
- L4505 fn `parseAltPlay`
- L4567 fn `evolveFilter`
- L4590 fn `parseEvolveSpec`
- L4631 fn `sClassZones`
- L4647 fn `parseSwapCondition`
- L4691 fn `parseReplacement`
- L4803 **export** fn `explainManual`

