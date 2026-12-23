---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/officialConvert.ts（478行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カード検索の詳細（OfficialCardDetail）を、デッキ構築・対戦で使うカード定義に変換する。

## トップレベル

- L8 **export** const `OFFICIAL_PREFIX`
- L9 **export** const `OFFICIAL_SET_PREFIX`
- L13 **export** fn `officialCardId`
- L17 **export** fn `officialImageRef`
- L21 fn `parseNumber`
- L27 fn `parseCivs`
- L37 fn `mapType`
- L57 fn `joinDriveLines`
- L65 fn `faceText`
- L72 fn `manualEffectCount`
- L88 **export** const `MISSING_TWIN_SPELLS`
- L96 **export** fn `convertOfficialCard`
- L179 **export** fn `splitTwinName`
- L184 fn `isForbiddenLabel`
- L189 fn `forbiddenSealCount`
- L212 fn `finalForbidden`
- L235 **export** fn `mainFaceText`
- L244 **export** fn `isCastle`
- L248 **export** fn `faceKind`
- L262 **export** fn `applyParsedEffects`
- L434 **export** fn `unifySameName`
- L453 type `AbilitySet`
- L454 fn `hasAny`
- L458 fn `compact`
- L468 fn `twinKeywords`

