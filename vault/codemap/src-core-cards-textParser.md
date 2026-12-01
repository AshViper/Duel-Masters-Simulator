---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/cards/textParser.ts（4994行）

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
- L1628 fn `splitClauses`
- L1645 interface `Group`
- L1651 fn `flattenGroups`
- L1656 fn `hasRealEffect`
- L1666 fn `parseBothCondition`
- L1698 fn `parseBody`
- L2148 fn `pushGroup`
- L2157 fn `parseLook`
- L2293 fn `parseLookMulti`
- L2357 fn `parseRevealAll`
- L2376 fn `parseRevealIf`
- L2403 fn `parsePickWhat`
- L2463 fn `parsePer`
- L2488 fn `parseSelfCost`
- L2514 fn `parseStatic`
- L2855 fn `parseFromReminder`
- L2910 fn `mergeParsed`
- L2922 fn `parseGateTrigger`
- L2945 fn `parseZoneGate`
- L2968 fn `parseGrantFrame`
- L2977 **export** fn `splitAbilityLines`
- L3030 **export** fn `parseAbilityText`
- L3302 fn `parseOverloadBody`
- L3320 fn `readByGrammar`
- L3338 **export** type `ManualDiagnosis`
- L3357 **export** fn `diagnoseManualLine`
- L3388 fn `cardInfoOf`
- L3393 fn `auditGrammar`
- L3424 fn `mergeGrammar`
- L3434 type `Snapshot`
- L3435 fn `snapshot`
- L3439 fn `restore`
- L3452 fn `parseAwakenLink`
- L3460 fn `splitCondition`
- L3768 fn `parseLine`
- L4547 fn `isUnsafe`
- L4552 fn `selfKeywordStatic`
- L4566 fn `parseMark`
- L4654 fn `parseAltPlay`
- L4716 fn `evolveFilter`
- L4745 fn `parseEvolveSpec`
- L4791 fn `sClassZones`
- L4807 fn `parseSwapCondition`
- L4851 fn `parseReplacement`
- L4977 **export** fn `explainManual`

