---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/cards/textParser.ts（4928行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L286 **export** fn `lineDefKey`
- L293 fn `findLineDef`
- L303 fn `stripIcons`
- L308 fn `normalizeKeepSpace`
- L440 **export** fn `applyKeywordLine`
- L500 type `ParsedTrigger`
- L525 fn `parseOtherTrigger`
- L556 fn `parseTrigger`
- L651 fn `stripOptional`
- L678 fn `parseMods`
- L760 fn `civList`
- L764 fn `setRaces`
- L779 fn `parseObject`
- L847 type `Zone`
- L848 type `VerbRule`
- L894 fn `parseSelfVerb`
- L912 fn `parseTargeted`
- L956 fn `parseGrant`
- L978 fn `parseSubject`
- L1009 fn `refTarget`
- L1015 fn `refAnyZone`
- L1021 fn `choosesCards`
- L1029 fn `parseRefSentence`
- L1108 fn `parseSentence`
- L1112 fn `parseSentenceByRegex`
- L1616 fn `splitClauses`
- L1633 interface `Group`
- L1639 fn `flattenGroups`
- L1644 fn `hasRealEffect`
- L1654 fn `parseBothCondition`
- L1686 fn `parseBody`
- L2136 fn `pushGroup`
- L2145 fn `parseLook`
- L2281 fn `parseLookMulti`
- L2345 fn `parseRevealAll`
- L2364 fn `parseRevealIf`
- L2391 fn `parsePickWhat`
- L2451 fn `parsePer`
- L2476 fn `parseSelfCost`
- L2490 fn `parseStatic`
- L2826 fn `parseFromReminder`
- L2881 fn `mergeParsed`
- L2893 fn `parseGateTrigger`
- L2916 fn `parseZoneGate`
- L2939 fn `parseGrantFrame`
- L2948 **export** fn `splitAbilityLines`
- L3001 **export** fn `parseAbilityText`
- L3273 fn `parseOverloadBody`
- L3291 fn `readByGrammar`
- L3309 **export** type `ManualDiagnosis`
- L3328 **export** fn `diagnoseManualLine`
- L3359 fn `cardInfoOf`
- L3364 fn `auditGrammar`
- L3395 fn `mergeGrammar`
- L3405 type `Snapshot`
- L3406 fn `snapshot`
- L3410 fn `restore`
- L3423 fn `parseAwakenLink`
- L3431 fn `splitCondition`
- L3739 fn `parseLine`
- L4502 fn `isUnsafe`
- L4507 fn `selfKeywordStatic`
- L4521 fn `parseMark`
- L4609 fn `parseAltPlay`
- L4671 fn `evolveFilter`
- L4694 fn `parseEvolveSpec`
- L4738 fn `sClassZones`
- L4754 fn `parseSwapCondition`
- L4798 fn `parseReplacement`
- L4911 **export** fn `explainManual`

