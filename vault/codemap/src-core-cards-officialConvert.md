---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/officialConvert.ts（440行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

公式カード検索の詳細（OfficialCardDetail）を、デッキ構築・対戦で使うカード定義に変換する。

## トップレベル

- L8 **export** const `OFFICIAL_PREFIX`
- L9 **export** const `OFFICIAL_SET_PREFIX`
- L13 **export** fn `officialCardId`
- L17 **export** fn `officialImageRef`
- L21 fn `parseNumber`
- L27 fn `parseCivs`
- L35 fn `mapType`
- L52 fn `faceText`
- L59 fn `manualEffectCount`
- L75 **export** const `MISSING_TWIN_SPELLS`
- L83 **export** fn `convertOfficialCard`
- L166 **export** fn `splitTwinName`
- L171 fn `isForbiddenLabel`
- L176 fn `forbiddenSealCount`
- L199 fn `finalForbidden`
- L222 **export** fn `mainFaceText`
- L231 **export** fn `isCastle`
- L235 **export** fn `faceKind`
- L249 **export** fn `applyParsedEffects`
- L396 **export** fn `unifySameName`
- L415 type `AbilitySet`
- L416 fn `hasAny`
- L420 fn `compact`
- L430 fn `twinKeywords`

