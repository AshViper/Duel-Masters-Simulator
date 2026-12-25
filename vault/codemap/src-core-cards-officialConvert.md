---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（547行）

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
- L215 **export** fn `splitTwinName`
- L220 fn `isForbiddenLabel`
- L225 fn `forbiddenSealCount`
- L255 fn `finalForbidden`
- L278 **export** fn `mainFaceText`
- L287 **export** fn `isCastle`
- L291 **export** fn `faceKind`
- L305 **export** fn `applyParsedEffects`
- L500 **export** fn `unifySameName`
- L522 type `AbilitySet`
- L523 fn `hasAny`
- L527 fn `compact`
- L537 fn `twinKeywords`

