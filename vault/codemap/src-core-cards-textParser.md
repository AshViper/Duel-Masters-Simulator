---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/cards/textParser.ts（4712行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。

## トップレベル

- L29 **export** interface `ParsedAbilities`
- L80 **export** const `INFINITE_POWER`
- L85 **export** fn `normalizeText`
- L275 **export** fn `lineDefKey`
- L282 fn `findLineDef`
- L292 fn `stripIcons`
- L297 fn `normalizeKeepSpace`
- L425 **export** fn `applyKeywordLine`
- L485 type `ParsedTrigger`
- L509 fn `parseOtherTrigger`
- L540 fn `parseTrigger`
- L635 fn `stripOptional`
- L651 fn `parseMods`
- L733 fn `civList`
- L737 fn `setRaces`
- L752 fn `parseObject`
- L820 type `Zone`
- L821 type `VerbRule`
- L867 fn `parseSelfVerb`
- L885 fn `parseTargeted`
- L929 fn `parseGrant`
- L951 fn `parseSubject`
- L982 fn `refTarget`
- L988 fn `refAnyZone`
- L994 fn `choosesCards`
- L1002 fn `parseRefSentence`
- L1080 fn `parseSentence`
- L1594 fn `splitClauses`
- L1611 interface `Group`
- L1617 fn `flattenGroups`
- L1622 fn `hasRealEffect`
- L1632 fn `parseBothCondition`
- L1664 fn `parseBody`
- L2096 fn `pushGroup`
- L2105 fn `parseLook`
- L2241 fn `parseLookMulti`
- L2305 fn `parseRevealAll`
- L2324 fn `parseRevealIf`
- L2351 fn `parsePickWhat`
- L2411 fn `parsePer`
- L2436 fn `parseSelfCost`
- L2450 fn `parseStatic`
- L2770 fn `parseFromReminder`
- L2825 fn `mergeParsed`
- L2837 fn `parseGateTrigger`
- L2860 fn `parseZoneGate`
- L2883 fn `parseGrantFrame`
- L2892 **export** fn `splitAbilityLines`
- L2945 **export** fn `parseAbilityText`
- L3202 fn `parseOverloadBody`
- L3220 fn `readByGrammar`
- L3227 fn `mergeGrammar`
- L3236 type `Snapshot`
- L3237 fn `snapshot`
- L3241 fn `restore`
- L3254 fn `parseAwakenLink`
- L3262 fn `splitCondition`
- L3562 fn `parseLine`
- L4290 fn `isUnsafe`
- L4295 fn `selfKeywordStatic`
- L4309 fn `parseMark`
- L4397 fn `parseAltPlay`
- L4459 fn `evolveFilter`
- L4482 fn `parseEvolveSpec`
- L4523 fn `sClassZones`
- L4539 fn `parseSwapCondition`
- L4583 fn `parseReplacement`
- L4695 **export** fn `explainManual`

