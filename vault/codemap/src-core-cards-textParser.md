---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4860行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L284 **export** fn `lineDefKey`
- L291 fn `findLineDef`
- L301 fn `stripIcons`
- L306 fn `normalizeKeepSpace`
- L438 **export** fn `applyKeywordLine`
- L498 type `ParsedTrigger`
- L522 fn `parseOtherTrigger`
- L553 fn `parseTrigger`
- L648 fn `stripOptional`
- L675 fn `parseMods`
- L757 fn `civList`
- L761 fn `setRaces`
- L776 fn `parseObject`
- L844 type `Zone`
- L845 type `VerbRule`
- L891 fn `parseSelfVerb`
- L909 fn `parseTargeted`
- L953 fn `parseGrant`
- L975 fn `parseSubject`
- L1006 fn `refTarget`
- L1012 fn `refAnyZone`
- L1018 fn `choosesCards`
- L1026 fn `parseRefSentence`
- L1105 fn `parseSentence`
- L1109 fn `parseSentenceByRegex`
- L1607 fn `splitClauses`
- L1624 interface `Group`
- L1630 fn `flattenGroups`
- L1635 fn `hasRealEffect`
- L1645 fn `parseBothCondition`
- L1677 fn `parseBody`
- L2119 fn `pushGroup`
- L2128 fn `parseLook`
- L2264 fn `parseLookMulti`
- L2328 fn `parseRevealAll`
- L2347 fn `parseRevealIf`
- L2374 fn `parsePickWhat`
- L2434 fn `parsePer`
- L2459 fn `parseSelfCost`
- L2473 fn `parseStatic`
- L2809 fn `parseFromReminder`
- L2864 fn `mergeParsed`
- L2876 fn `parseGateTrigger`
- L2899 fn `parseZoneGate`
- L2922 fn `parseGrantFrame`
- L2931 **export** fn `splitAbilityLines`
- L2984 **export** fn `parseAbilityText`
- L3256 fn `parseOverloadBody`
- L3274 fn `readByGrammar`
- L3292 **export** type `ManualDiagnosis`
- L3311 **export** fn `diagnoseManualLine`
- L3342 fn `cardInfoOf`
- L3347 fn `auditGrammar`
- L3378 fn `mergeGrammar`
- L3388 type `Snapshot`
- L3389 fn `snapshot`
- L3393 fn `restore`
- L3406 fn `parseAwakenLink`
- L3414 fn `splitCondition`
- L3722 fn `parseLine`
- L4434 fn `isUnsafe`
- L4439 fn `selfKeywordStatic`
- L4453 fn `parseMark`
- L4541 fn `parseAltPlay`
- L4603 fn `evolveFilter`
- L4626 fn `parseEvolveSpec`
- L4670 fn `sClassZones`
- L4686 fn `parseSwapCondition`
- L4730 fn `parseReplacement`
- L4843 **export** fn `explainManual`

