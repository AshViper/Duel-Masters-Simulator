---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/officialConvert.ts（480行）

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
- L59 fn `joinDriveLines`
- L67 fn `faceText`
- L74 fn `manualEffectCount`
- L90 **export** const `MISSING_TWIN_SPELLS`
- L98 **export** fn `convertOfficialCard`
- L181 **export** fn `splitTwinName`
- L186 fn `isForbiddenLabel`
- L191 fn `forbiddenSealCount`
- L214 fn `finalForbidden`
- L237 **export** fn `mainFaceText`
- L246 **export** fn `isCastle`
- L250 **export** fn `faceKind`
- L264 **export** fn `applyParsedEffects`
- L436 **export** fn `unifySameName`
- L455 type `AbilitySet`
- L456 fn `hasAny`
- L460 fn `compact`
- L470 fn `twinKeywords`

