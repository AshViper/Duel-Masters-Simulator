---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/cards/officialConvert.ts（488行）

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
- L187 **export** fn `splitTwinName`
- L192 fn `isForbiddenLabel`
- L197 fn `forbiddenSealCount`
- L220 fn `finalForbidden`
- L243 **export** fn `mainFaceText`
- L252 **export** fn `isCastle`
- L256 **export** fn `faceKind`
- L270 **export** fn `applyParsedEffects`
- L444 **export** fn `unifySameName`
- L463 type `AbilitySet`
- L464 fn `hasAny`
- L468 fn `compact`
- L478 fn `twinKeywords`

