---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4857行）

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
- L436 **export** fn `applyKeywordLine`
- L496 type `ParsedTrigger`
- L520 fn `parseOtherTrigger`
- L551 fn `parseTrigger`
- L646 fn `stripOptional`
- L673 fn `parseMods`
- L755 fn `civList`
- L759 fn `setRaces`
- L774 fn `parseObject`
- L842 type `Zone`
- L843 type `VerbRule`
- L889 fn `parseSelfVerb`
- L907 fn `parseTargeted`
- L951 fn `parseGrant`
- L973 fn `parseSubject`
- L1004 fn `refTarget`
- L1010 fn `refAnyZone`
- L1016 fn `choosesCards`
- L1024 fn `parseRefSentence`
- L1103 fn `parseSentence`
- L1107 fn `parseSentenceByRegex`
- L1605 fn `splitClauses`
- L1622 interface `Group`
- L1628 fn `flattenGroups`
- L1633 fn `hasRealEffect`
- L1643 fn `parseBothCondition`
- L1675 fn `parseBody`
- L2117 fn `pushGroup`
- L2126 fn `parseLook`
- L2262 fn `parseLookMulti`
- L2326 fn `parseRevealAll`
- L2345 fn `parseRevealIf`
- L2372 fn `parsePickWhat`
- L2432 fn `parsePer`
- L2457 fn `parseSelfCost`
- L2471 fn `parseStatic`
- L2807 fn `parseFromReminder`
- L2862 fn `mergeParsed`
- L2874 fn `parseGateTrigger`
- L2897 fn `parseZoneGate`
- L2920 fn `parseGrantFrame`
- L2929 **export** fn `splitAbilityLines`
- L2982 **export** fn `parseAbilityText`
- L3254 fn `parseOverloadBody`
- L3272 fn `readByGrammar`
- L3290 **export** type `ManualDiagnosis`
- L3309 **export** fn `diagnoseManualLine`
- L3340 fn `cardInfoOf`
- L3345 fn `auditGrammar`
- L3376 fn `mergeGrammar`
- L3386 type `Snapshot`
- L3387 fn `snapshot`
- L3391 fn `restore`
- L3404 fn `parseAwakenLink`
- L3412 fn `splitCondition`
- L3720 fn `parseLine`
- L4432 fn `isUnsafe`
- L4437 fn `selfKeywordStatic`
- L4451 fn `parseMark`
- L4539 fn `parseAltPlay`
- L4601 fn `evolveFilter`
- L4624 fn `parseEvolveSpec`
- L4668 fn `sClassZones`
- L4684 fn `parseSwapCondition`
- L4728 fn `parseReplacement`
- L4840 **export** fn `explainManual`

