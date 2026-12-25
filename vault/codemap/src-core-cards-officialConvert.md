---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（519行）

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
- L114 **export** fn `convertOfficialCard`
- L200 **export** fn `splitTwinName`
- L205 fn `isForbiddenLabel`
- L210 fn `forbiddenSealCount`
- L233 fn `finalForbidden`
- L256 **export** fn `mainFaceText`
- L265 **export** fn `isCastle`
- L269 **export** fn `faceKind`
- L283 **export** fn `applyParsedEffects`
- L472 **export** fn `unifySameName`
- L494 type `AbilitySet`
- L495 fn `hasAny`
- L499 fn `compact`
- L509 fn `twinKeywords`

