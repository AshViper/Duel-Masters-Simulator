---
tags: [codemap, generated]
generated: 2026-12-08
---
# src/core/cards/textParser.ts（5079行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L301 **export** fn `lineDefKey`
- L308 fn `findLineDef`
- L318 fn `stripIcons`
- L323 fn `normalizeKeepSpace`
- L458 **export** fn `applyKeywordLine`
- L518 type `ParsedTrigger`
- L544 fn `parseOtherTrigger`
- L575 fn `parseTrigger`
- L676 fn `stripOptional`
- L703 fn `parseMods`
- L785 fn `civList`
- L789 fn `setRaces`
- L804 fn `parseObject`
- L872 type `Zone`
- L873 type `VerbRule`
- L919 fn `parseSelfVerb`
- L937 fn `parseTargeted`
- L982 fn `parseGrant`
- L1004 fn `parseSubject`
- L1035 fn `refTarget`
- L1041 fn `refAnyZone`
- L1047 fn `choosesCards`
- L1055 fn `parseRefSentence`
- L1134 fn `parseSentence`
- L1138 fn `parseSentenceByRegex`
- L1658 fn `splitClauses`
- L1675 interface `Group`
- L1681 fn `flattenGroups`
- L1686 fn `hasRealEffect`
- L1696 fn `parseBothCondition`
- L1728 fn `parseBody`
- L2178 fn `pushGroup`
- L2187 fn `parseLook`
- L2323 fn `parseLookMulti`
- L2387 fn `parseRevealAll`
- L2406 fn `parseRevealIf`
- L2433 fn `parsePickWhat`
- L2493 fn `parsePer`
- L2518 fn `parseSelfCost`
- L2544 fn `parseStatic`
- L2896 fn `parseFromReminder`
- L2951 fn `mergeParsed`
- L2963 fn `parseGateTrigger`
- L2986 fn `parseZoneGate`
- L3009 fn `parseGrantFrame`
- L3018 **export** fn `splitAbilityLines`
- L3071 **export** fn `parseAbilityText`
- L3343 fn `parseOverloadBody`
- L3361 fn `readByGrammar`
- L3379 **export** type `ManualDiagnosis`
- L3398 **export** fn `diagnoseManualLine`
- L3429 fn `cardInfoOf`
- L3434 fn `auditGrammar`
- L3465 fn `mergeGrammar`
- L3475 type `Snapshot`
- L3476 fn `snapshot`
- L3480 fn `restore`
- L3493 fn `parseAwakenLink`
- L3501 fn `splitCondition`
- L3809 fn `parseLine`
- L4628 fn `isUnsafe`
- L4633 fn `selfKeywordStatic`
- L4647 fn `parseMark`
- L4735 fn `parseAltPlay`
- L4797 fn `evolveFilter`
- L4826 fn `parseEvolveSpec`
- L4873 fn `sClassZones`
- L4889 fn `parseSwapCondition`
- L4936 fn `parseReplacement`
- L5062 **export** fn `explainManual`

