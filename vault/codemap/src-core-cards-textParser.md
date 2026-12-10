---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/cards/textParser.ts（5131行）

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
- L2219 fn `pushGroup`
- L2228 fn `parseLook`
- L2371 fn `parseLookMulti`
- L2435 fn `parseRevealAll`
- L2454 fn `parseRevealIf`
- L2481 fn `parsePickWhat`
- L2541 fn `parsePer`
- L2566 fn `parseSelfCost`
- L2592 fn `parseStatic`
- L2942 fn `parseFromReminder`
- L2997 fn `mergeParsed`
- L3009 fn `parseGateTrigger`
- L3032 fn `parseZoneGate`
- L3055 fn `parseGrantFrame`
- L3064 **export** fn `splitAbilityLines`
- L3117 **export** fn `parseAbilityText`
- L3389 fn `parseOverloadBody`
- L3407 fn `readByGrammar`
- L3427 **export** type `ManualDiagnosis`
- L3446 **export** fn `diagnoseManualLine`
- L3477 fn `cardInfoOf`
- L3482 fn `auditGrammar`
- L3513 fn `mergeGrammar`
- L3523 type `Snapshot`
- L3524 fn `snapshot`
- L3528 fn `restore`
- L3541 fn `parseAwakenLink`
- L3549 fn `splitCondition`
- L3857 fn `parseLine`
- L4680 fn `isUnsafe`
- L4685 fn `selfKeywordStatic`
- L4699 fn `parseMark`
- L4787 fn `parseAltPlay`
- L4849 fn `evolveFilter`
- L4878 fn `parseEvolveSpec`
- L4925 fn `sClassZones`
- L4941 fn `parseSwapCondition`
- L4988 fn `parseReplacement`
- L5114 **export** fn `explainManual`

