---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（550行）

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
- L112 fn `splitInlineTwin`
- L124 **export** fn `convertOfficialCard`
- L216 **export** fn `splitTwinName`
- L221 fn `isForbiddenLabel`
- L226 fn `forbiddenSealCount`
- L256 fn `finalForbidden`
- L279 **export** fn `mainFaceText`
- L288 **export** fn `isCastle`
- L292 **export** fn `faceKind`
- L306 **export** fn `applyParsedEffects`
- L503 **export** fn `unifySameName`
- L525 type `AbilitySet`
- L526 fn `hasAny`
- L530 fn `compact`
- L540 fn `twinKeywords`

