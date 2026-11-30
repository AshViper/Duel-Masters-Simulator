---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4809行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L278 **export** fn `lineDefKey`
- L285 fn `findLineDef`
- L295 fn `stripIcons`
- L300 fn `normalizeKeepSpace`
- L428 **export** fn `applyKeywordLine`
- L488 type `ParsedTrigger`
- L512 fn `parseOtherTrigger`
- L543 fn `parseTrigger`
- L638 fn `stripOptional`
- L665 fn `parseMods`
- L747 fn `civList`
- L751 fn `setRaces`
- L766 fn `parseObject`
- L834 type `Zone`
- L835 type `VerbRule`
- L881 fn `parseSelfVerb`
- L899 fn `parseTargeted`
- L943 fn `parseGrant`
- L965 fn `parseSubject`
- L996 fn `refTarget`
- L1002 fn `refAnyZone`
- L1008 fn `choosesCards`
- L1016 fn `parseRefSentence`
- L1095 fn `parseSentence`
- L1099 fn `parseSentenceByRegex`
- L1588 fn `splitClauses`
- L1605 interface `Group`
- L1611 fn `flattenGroups`
- L1616 fn `hasRealEffect`
- L1626 fn `parseBothCondition`
- L1658 fn `parseBody`
- L2091 fn `pushGroup`
- L2100 fn `parseLook`
- L2236 fn `parseLookMulti`
- L2300 fn `parseRevealAll`
- L2319 fn `parseRevealIf`
- L2346 fn `parsePickWhat`
- L2406 fn `parsePer`
- L2431 fn `parseSelfCost`
- L2445 fn `parseStatic`
- L2779 fn `parseFromReminder`
- L2834 fn `mergeParsed`
- L2846 fn `parseGateTrigger`
- L2869 fn `parseZoneGate`
- L2892 fn `parseGrantFrame`
- L2901 **export** fn `splitAbilityLines`
- L2954 **export** fn `parseAbilityText`
- L3225 fn `parseOverloadBody`
- L3243 fn `readByGrammar`
- L3251 **export** type `ManualDiagnosis`
- L3270 **export** fn `diagnoseManualLine`
- L3301 fn `cardInfoOf`
- L3306 fn `auditGrammar`
- L3337 fn `mergeGrammar`
- L3347 type `Snapshot`
- L3348 fn `snapshot`
- L3352 fn `restore`
- L3365 fn `parseAwakenLink`
- L3373 fn `splitCondition`
- L3675 fn `parseLine`
- L4387 fn `isUnsafe`
- L4392 fn `selfKeywordStatic`
- L4406 fn `parseMark`
- L4494 fn `parseAltPlay`
- L4556 fn `evolveFilter`
- L4579 fn `parseEvolveSpec`
- L4620 fn `sClassZones`
- L4636 fn `parseSwapCondition`
- L4680 fn `parseReplacement`
- L4792 **export** fn `explainManual`

