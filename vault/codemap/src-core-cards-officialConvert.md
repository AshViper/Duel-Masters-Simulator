---
tags: [codemap, generated]
generated: 2026-12-24
---
# src/core/cards/officialConvert.ts（489行）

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
- L65 fn `joinDriveLines`
- L73 fn `faceText`
- L80 fn `manualEffectCount`
- L96 **export** const `MISSING_TWIN_SPELLS`
- L104 **export** fn `convertOfficialCard`
- L188 **export** fn `splitTwinName`
- L193 fn `isForbiddenLabel`
- L198 fn `forbiddenSealCount`
- L221 fn `finalForbidden`
- L244 **export** fn `mainFaceText`
- L253 **export** fn `isCastle`
- L257 **export** fn `faceKind`
- L271 **export** fn `applyParsedEffects`
- L445 **export** fn `unifySameName`
- L464 type `AbilitySet`
- L465 fn `hasAny`
- L469 fn `compact`
- L479 fn `twinKeywords`

