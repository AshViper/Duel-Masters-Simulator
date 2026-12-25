---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（545行）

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
- L213 **export** fn `splitTwinName`
- L218 fn `isForbiddenLabel`
- L223 fn `forbiddenSealCount`
- L253 fn `finalForbidden`
- L276 **export** fn `mainFaceText`
- L285 **export** fn `isCastle`
- L289 **export** fn `faceKind`
- L303 **export** fn `applyParsedEffects`
- L498 **export** fn `unifySameName`
- L520 type `AbilitySet`
- L521 fn `hasAny`
- L525 fn `compact`
- L535 fn `twinKeywords`

