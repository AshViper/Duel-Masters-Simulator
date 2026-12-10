---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/cards/textParser.ts（5127行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L307 **export** fn `lineDefKey`
- L314 fn `findLineDef`
- L324 fn `stripIcons`
- L329 fn `normalizeKeepSpace`
- L464 **export** fn `applyKeywordLine`
- L524 type `ParsedTrigger`
- L550 fn `parseOtherTrigger`
- L585 fn `parseTrigger`
- L686 fn `stripOptional`
- L713 fn `parseMods`
- L796 fn `civList`
- L800 fn `setRaces`
- L815 fn `parseObject`
- L883 type `Zone`
- L884 type `VerbRule`
- L930 fn `parseSelfVerb`
- L948 fn `parseTargeted`
- L993 fn `parseGrant`
- L1015 fn `parseSubject`
- L1051 fn `refTarget`
- L1057 fn `refAnyZone`
- L1063 fn `choosesCards`
- L1071 fn `parseRefSentence`
- L1150 fn `parseSentence`
- L1154 fn `parseSentenceByRegex`
- L1679 fn `splitClauses`
- L1696 interface `Group`
- L1702 fn `flattenGroups`
- L1707 fn `hasRealEffect`
- L1717 fn `parseBothCondition`
- L1749 fn `parseBody`
- L2215 fn `pushGroup`
- L2224 fn `parseLook`
- L2367 fn `parseLookMulti`
- L2431 fn `parseRevealAll`
- L2450 fn `parseRevealIf`
- L2477 fn `parsePickWhat`
- L2537 fn `parsePer`
- L2562 fn `parseSelfCost`
- L2588 fn `parseStatic`
- L2938 fn `parseFromReminder`
- L2993 fn `mergeParsed`
- L3005 fn `parseGateTrigger`
- L3028 fn `parseZoneGate`
- L3051 fn `parseGrantFrame`
- L3060 **export** fn `splitAbilityLines`
- L3113 **export** fn `parseAbilityText`
- L3385 fn `parseOverloadBody`
- L3403 fn `readByGrammar`
- L3423 **export** type `ManualDiagnosis`
- L3442 **export** fn `diagnoseManualLine`
- L3473 fn `cardInfoOf`
- L3478 fn `auditGrammar`
- L3509 fn `mergeGrammar`
- L3519 type `Snapshot`
- L3520 fn `snapshot`
- L3524 fn `restore`
- L3537 fn `parseAwakenLink`
- L3545 fn `splitCondition`
- L3853 fn `parseLine`
- L4676 fn `isUnsafe`
- L4681 fn `selfKeywordStatic`
- L4695 fn `parseMark`
- L4783 fn `parseAltPlay`
- L4845 fn `evolveFilter`
- L4874 fn `parseEvolveSpec`
- L4921 fn `sClassZones`
- L4937 fn `parseSwapCondition`
- L4984 fn `parseReplacement`
- L5110 **export** fn `explainManual`

