---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/cards/textParser.ts（4931行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L288 **export** fn `lineDefKey`
- L295 fn `findLineDef`
- L305 fn `stripIcons`
- L310 fn `normalizeKeepSpace`
- L442 **export** fn `applyKeywordLine`
- L502 type `ParsedTrigger`
- L527 fn `parseOtherTrigger`
- L558 fn `parseTrigger`
- L653 fn `stripOptional`
- L680 fn `parseMods`
- L762 fn `civList`
- L766 fn `setRaces`
- L781 fn `parseObject`
- L849 type `Zone`
- L850 type `VerbRule`
- L896 fn `parseSelfVerb`
- L914 fn `parseTargeted`
- L959 fn `parseGrant`
- L981 fn `parseSubject`
- L1012 fn `refTarget`
- L1018 fn `refAnyZone`
- L1024 fn `choosesCards`
- L1032 fn `parseRefSentence`
- L1111 fn `parseSentence`
- L1115 fn `parseSentenceByRegex`
- L1619 fn `splitClauses`
- L1636 interface `Group`
- L1642 fn `flattenGroups`
- L1647 fn `hasRealEffect`
- L1657 fn `parseBothCondition`
- L1689 fn `parseBody`
- L2139 fn `pushGroup`
- L2148 fn `parseLook`
- L2284 fn `parseLookMulti`
- L2348 fn `parseRevealAll`
- L2367 fn `parseRevealIf`
- L2394 fn `parsePickWhat`
- L2454 fn `parsePer`
- L2479 fn `parseSelfCost`
- L2493 fn `parseStatic`
- L2829 fn `parseFromReminder`
- L2884 fn `mergeParsed`
- L2896 fn `parseGateTrigger`
- L2919 fn `parseZoneGate`
- L2942 fn `parseGrantFrame`
- L2951 **export** fn `splitAbilityLines`
- L3004 **export** fn `parseAbilityText`
- L3276 fn `parseOverloadBody`
- L3294 fn `readByGrammar`
- L3312 **export** type `ManualDiagnosis`
- L3331 **export** fn `diagnoseManualLine`
- L3362 fn `cardInfoOf`
- L3367 fn `auditGrammar`
- L3398 fn `mergeGrammar`
- L3408 type `Snapshot`
- L3409 fn `snapshot`
- L3413 fn `restore`
- L3426 fn `parseAwakenLink`
- L3434 fn `splitCondition`
- L3742 fn `parseLine`
- L4505 fn `isUnsafe`
- L4510 fn `selfKeywordStatic`
- L4524 fn `parseMark`
- L4612 fn `parseAltPlay`
- L4674 fn `evolveFilter`
- L4697 fn `parseEvolveSpec`
- L4741 fn `sClassZones`
- L4757 fn `parseSwapCondition`
- L4801 fn `parseReplacement`
- L4914 **export** fn `explainManual`

