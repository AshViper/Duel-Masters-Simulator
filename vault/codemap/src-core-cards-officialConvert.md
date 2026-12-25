---
tags: [codemap, generated]
generated: 2026-12-25
---
# src/core/cards/officialConvert.ts（502行）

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
- L192 **export** fn `splitTwinName`
- L197 fn `isForbiddenLabel`
- L202 fn `forbiddenSealCount`
- L225 fn `finalForbidden`
- L248 **export** fn `mainFaceText`
- L257 **export** fn `isCastle`
- L261 **export** fn `faceKind`
- L275 **export** fn `applyParsedEffects`
- L458 **export** fn `unifySameName`
- L477 type `AbilitySet`
- L478 fn `hasAny`
- L482 fn `compact`
- L492 fn `twinKeywords`

