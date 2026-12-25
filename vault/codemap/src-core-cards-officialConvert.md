---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（536行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カード検索の詳細（OfficialCardDetail）を、デッキ構築・対戦で使うカード定義に変換する。

## トップレベル

- L9 **export** const `OFFICIAL_PREFIX`
- L10 **export** const `OFFICIAL_SET_PREFIX`
- L17 **export** fn `officialCardId`
- L21 **export** fn `officialImageRef`
- L25 fn `parseNumber`
- L31 fn `parseCivs`
- L41 fn `mapType`
- L66 fn `joinDriveLines`
- L74 fn `faceText`
- L81 fn `manualEffectCount`
- L97 **export** const `MISSING_TWIN_SPELLS`
- L106 fn `splitInlineTwin`
- L118 **export** fn `convertOfficialCard`
- L207 **export** fn `splitTwinName`
- L212 fn `isForbiddenLabel`
- L217 fn `forbiddenSealCount`
- L247 fn `finalForbidden`
- L270 **export** fn `mainFaceText`
- L279 **export** fn `isCastle`
- L283 **export** fn `faceKind`
- L297 **export** fn `applyParsedEffects`
- L489 **export** fn `unifySameName`
- L511 type `AbilitySet`
- L512 fn `hasAny`
- L516 fn `compact`
- L526 fn `twinKeywords`

