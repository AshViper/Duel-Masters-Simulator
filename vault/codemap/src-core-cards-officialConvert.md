---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（509行）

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
- L105 **export** fn `convertOfficialCard`
- L190 **export** fn `splitTwinName`
- L195 fn `isForbiddenLabel`
- L200 fn `forbiddenSealCount`
- L223 fn `finalForbidden`
- L246 **export** fn `mainFaceText`
- L255 **export** fn `isCastle`
- L259 **export** fn `faceKind`
- L273 **export** fn `applyParsedEffects`
- L462 **export** fn `unifySameName`
- L484 type `AbilitySet`
- L485 fn `hasAny`
- L489 fn `compact`
- L499 fn `twinKeywords`

