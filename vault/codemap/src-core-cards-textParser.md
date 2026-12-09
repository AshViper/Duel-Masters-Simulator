---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/cards/textParser.ts（5088行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L303 **export** fn `lineDefKey`
- L310 fn `findLineDef`
- L320 fn `stripIcons`
- L325 fn `normalizeKeepSpace`
- L460 **export** fn `applyKeywordLine`
- L520 type `ParsedTrigger`
- L546 fn `parseOtherTrigger`
- L581 fn `parseTrigger`
- L682 fn `stripOptional`
- L709 fn `parseMods`
- L791 fn `civList`
- L795 fn `setRaces`
- L810 fn `parseObject`
- L878 type `Zone`
- L879 type `VerbRule`
- L925 fn `parseSelfVerb`
- L943 fn `parseTargeted`
- L988 fn `parseGrant`
- L1010 fn `parseSubject`
- L1041 fn `refTarget`
- L1047 fn `refAnyZone`
- L1053 fn `choosesCards`
- L1061 fn `parseRefSentence`
- L1140 fn `parseSentence`
- L1144 fn `parseSentenceByRegex`
- L1664 fn `splitClauses`
- L1681 interface `Group`
- L1687 fn `flattenGroups`
- L1692 fn `hasRealEffect`
- L1702 fn `parseBothCondition`
- L1734 fn `parseBody`
- L2184 fn `pushGroup`
- L2193 fn `parseLook`
- L2329 fn `parseLookMulti`
- L2393 fn `parseRevealAll`
- L2412 fn `parseRevealIf`
- L2439 fn `parsePickWhat`
- L2499 fn `parsePer`
- L2524 fn `parseSelfCost`
- L2550 fn `parseStatic`
- L2902 fn `parseFromReminder`
- L2957 fn `mergeParsed`
- L2969 fn `parseGateTrigger`
- L2992 fn `parseZoneGate`
- L3015 fn `parseGrantFrame`
- L3024 **export** fn `splitAbilityLines`
- L3077 **export** fn `parseAbilityText`
- L3349 fn `parseOverloadBody`
- L3367 fn `readByGrammar`
- L3387 **export** type `ManualDiagnosis`
- L3406 **export** fn `diagnoseManualLine`
- L3437 fn `cardInfoOf`
- L3442 fn `auditGrammar`
- L3473 fn `mergeGrammar`
- L3483 type `Snapshot`
- L3484 fn `snapshot`
- L3488 fn `restore`
- L3501 fn `parseAwakenLink`
- L3509 fn `splitCondition`
- L3817 fn `parseLine`
- L4637 fn `isUnsafe`
- L4642 fn `selfKeywordStatic`
- L4656 fn `parseMark`
- L4744 fn `parseAltPlay`
- L4806 fn `evolveFilter`
- L4835 fn `parseEvolveSpec`
- L4882 fn `sClassZones`
- L4898 fn `parseSwapCondition`
- L4945 fn `parseReplacement`
- L5071 **export** fn `explainManual`

