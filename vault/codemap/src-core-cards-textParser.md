---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/cards/textParser.ts（5101行）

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
- L2199 fn `pushGroup`
- L2208 fn `parseLook`
- L2344 fn `parseLookMulti`
- L2408 fn `parseRevealAll`
- L2427 fn `parseRevealIf`
- L2454 fn `parsePickWhat`
- L2514 fn `parsePer`
- L2539 fn `parseSelfCost`
- L2565 fn `parseStatic`
- L2915 fn `parseFromReminder`
- L2970 fn `mergeParsed`
- L2982 fn `parseGateTrigger`
- L3005 fn `parseZoneGate`
- L3028 fn `parseGrantFrame`
- L3037 **export** fn `splitAbilityLines`
- L3090 **export** fn `parseAbilityText`
- L3362 fn `parseOverloadBody`
- L3380 fn `readByGrammar`
- L3400 **export** type `ManualDiagnosis`
- L3419 **export** fn `diagnoseManualLine`
- L3450 fn `cardInfoOf`
- L3455 fn `auditGrammar`
- L3486 fn `mergeGrammar`
- L3496 type `Snapshot`
- L3497 fn `snapshot`
- L3501 fn `restore`
- L3514 fn `parseAwakenLink`
- L3522 fn `splitCondition`
- L3830 fn `parseLine`
- L4650 fn `isUnsafe`
- L4655 fn `selfKeywordStatic`
- L4669 fn `parseMark`
- L4757 fn `parseAltPlay`
- L4819 fn `evolveFilter`
- L4848 fn `parseEvolveSpec`
- L4895 fn `sClassZones`
- L4911 fn `parseSwapCondition`
- L4958 fn `parseReplacement`
- L5084 **export** fn `explainManual`

