---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/server/dmOfficial.ts（345行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

デュエル・マスターズ公式カード検索（https://dm.takaratomy.co.jp/card/）の

## トップレベル

- L9 **export** const `DM_ORIGIN`
- L12 **export** interface `OfficialSearchQuery`
- L35 **export** interface `OfficialCardThumb`
- L41 **export** interface `OfficialSearchResult`
- L47 **export** interface `OfficialCardFace`
- L63 **export** interface `OfficialCardDetail`
- L71 **export** interface `SelectOption`
- L76 **export** type `OfficialOptions`
- L82 **export** fn `decodeEntities`
- L90 **export** fn `htmlToText`
- L98 **export** fn `parseSearchResult`
- L115 fn `td`
- L120 **export** fn `parseCardDetail`
- L150 **export** fn `parseOptions`
- L163 **export** fn `buildSearchBody`
- L197 fn `cached`
- L207 **export** interface `OfficialFetchInit`
- L212 **export** type `OfficialFetcher`
- L225 **export** fn `setOfficialFetcher`
- L230 fn `politeFetchRaw`
- L244 fn `politeFetch`
- L249 **export** fn `isCardImagePath`
- L254 **export** fn `fetchOfficialImage`
- L259 **export** fn `searchOfficial`
- L272 **export** fn `fetchOfficialDetail`
- L277 **export** fn `fetchOfficialOptions`
- L283 **export** interface `ResolvedCandidate`
- L302 **export** fn `resolveCardName`

