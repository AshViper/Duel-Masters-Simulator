---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/officialConvert.ts（482行）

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
- L61 fn `joinDriveLines`
- L69 fn `faceText`
- L76 fn `manualEffectCount`
- L92 **export** const `MISSING_TWIN_SPELLS`
- L100 **export** fn `convertOfficialCard`
- L183 **export** fn `splitTwinName`
- L188 fn `isForbiddenLabel`
- L193 fn `forbiddenSealCount`
- L216 fn `finalForbidden`
- L239 **export** fn `mainFaceText`
- L248 **export** fn `isCastle`
- L252 **export** fn `faceKind`
- L266 **export** fn `applyParsedEffects`
- L438 **export** fn `unifySameName`
- L457 type `AbilitySet`
- L458 fn `hasAny`
- L462 fn `compact`
- L472 fn `twinKeywords`

