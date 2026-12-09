---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/cards/officialConvert.ts（424行）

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
- L57 fn `manualEffectCount`
- L73 **export** const `MISSING_TWIN_SPELLS`
- L81 **export** fn `convertOfficialCard`
- L164 **export** fn `splitTwinName`
- L169 fn `isForbiddenLabel`
- L174 fn `forbiddenSealCount`
- L197 fn `finalForbidden`
- L220 **export** fn `mainFaceText`
- L229 **export** fn `isCastle`
- L233 **export** fn `faceKind`
- L247 **export** fn `applyParsedEffects`
- L380 **export** fn `unifySameName`
- L399 type `AbilitySet`
- L400 fn `hasAny`
- L404 fn `compact`
- L414 fn `twinKeywords`

