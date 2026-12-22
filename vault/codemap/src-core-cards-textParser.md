---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/cards/textParser.ts（5323行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L30 **export** interface `ParsedAbilities`
- L81 **export** const `INFINITE_POWER`
- L86 **export** fn `normalizeText`
- L315 **export** fn `lineDefKey`
- L322 fn `findLineDef`
- L332 fn `stripIcons`
- L337 fn `normalizeKeepSpace`
- L472 **export** fn `applyKeywordLine`
- L532 type `ParsedTrigger`
- L559 fn `parseOtherTrigger`
- L594 fn `parseTrigger`
- L695 fn `stripOptional`
- L722 fn `parseMods`
- L806 fn `civList`
- L810 fn `setRaces`
- L825 fn `parseObject`
- L895 type `Zone`
- L896 type `VerbRule`
- L942 fn `parseSelfVerb`
- L960 fn `parseTargeted`
- L1005 fn `parseGrant`
- L1027 fn `parseSubject`
- L1063 fn `refTarget`
- L1069 fn `refAnyZone`
- L1075 fn `choosesCards`
- L1083 fn `parseRefSentence`
- L1162 fn `parseSentence`
- L1166 fn `parseSentenceByRegex`
- L1724 fn `splitClauses`
- L1741 interface `Group`
- L1747 fn `flattenGroups`
- L1752 fn `hasRealEffect`
- L1762 fn `parseBothCondition`
- L1794 fn `parseBody`
- L2316 fn `pushGroup`
- L2325 fn `parseLook`
- L2468 fn `parseLookMulti`
- L2532 fn `parseRevealAll`
- L2551 fn `parseRevealIf`
- L2578 fn `parsePickWhat`
- L2638 fn `parsePer`
- L2663 fn `parseSelfCost`
- L2689 fn `parseStatic`
- L3045 fn `parseFromReminder`
- L3100 fn `mergeParsed`
- L3112 fn `parseGateTrigger`
- L3135 fn `parseZoneGate`
- L3158 fn `parseGrantFrame`
- L3167 **export** fn `splitAbilityLines`
- L3220 **export** fn `parseAbilityText`
- L3512 fn `parseOverloadBody`
- L3530 fn `readByGrammar`
- L3552 **export** type `ManualDiagnosis`
- L3571 **export** fn `diagnoseManualLine`
- L3602 fn `cardInfoOf`
- L3607 fn `auditGrammar`
- L3638 fn `mergeGrammar`
- L3648 type `Snapshot`
- L3649 fn `snapshot`
- L3653 fn `restore`
- L3666 fn `parseAwakenLink`
- L3674 fn `splitCondition`
- L3989 fn `parseLine`
- L4847 fn `isUnsafe`
- L4852 fn `selfKeywordStatic`
- L4866 fn `parseMark`
- L4959 fn `parseAltPlay`
- L5034 fn `evolveFilter`
- L5063 fn `parseEvolveSpec`
- L5110 fn `sClassZones`
- L5126 fn `parseSwapCondition`
- L5173 fn `parseReplacement`
- L5306 **export** fn `explainManual`

