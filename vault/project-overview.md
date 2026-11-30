---
tags: [overview]
updated: 2026-11-30
---
# プロジェクト概要（入り口・再開用）

> 新しいセッションの最初に読む。コードの細かい場所は [[codemap/_index]]、構成は [[architecture]]、今の状況は [[status]]。

## 何のアプリか
- デュエル・マスターズ（デュエマ）のデッキ構築・対戦シミュレーター。ブラウザで動く（React 19 + TypeScript + Vite 8、状態管理は Zustand、保存は Dexie（IndexedDB）、オンライン対戦は PeerJS）。
- 画面：デッキ構築、CPU 対戦（EASY/NORMAL/HARD）、一人回し、オンライン対戦、公式カード検索・保存、プロキシPDF、テキストからのデッキ作成。

## 主要コマンド
- `npm run dev`（http://localhost:5173）／ `npm test`（Vitest）／ `npm run typecheck` ／ `npm run build` ／ `npm run test:e2e`（Playwright）／ `npm run codemap`（[[codemap/_index]] を作り直す）
- 公式カード検索はローカルでは Vite プラグイン（`src/server/vitePlugin.ts`）が中継する。

## 公開と中継
- `main` に push すると `.github/workflows/pages.yml` が GitHub Pages に公開（https://ashviper.github.io/Duel-Masters-Simulator/ ）。
- Pages 版の公式カード検索は Cloudflare Workers の中継 `relay/`（`relay/worker.js`、`relay/wrangler.toml`）を使う。デプロイは `relay/` で `npx wrangler deploy`。中継の場所は `src/ui/officialBridge.ts` の `DEFAULT_RELAY_URL`。
- 中継が使えない時の予備：ユーザースクリプト（`public/dm-bridge.user.js`）とブックマークレット。

## 大事な約束（コードだけでは分からないこと）
- 能力テキストの読み取りは `textParser.ts`（正規表現）→ `grammar.ts`（作り替え中）の二段。読めない文は `lineDefs.ts` の手書き定義で当てる。詳しくは [[howto/text-parser-rewrite]] と [[howto/add-ability]]。
- 大きいファイルは丸ごと読まない（`engine.ts` 約3400行、`textParser.ts` 約3200行、`Battle.tsx` など）。地図で行番号を見てから読む（CLAUDE.md）。
- `design/ability-coverage.md` と `vault/reports/` は丸ごと読まず grep で引く。
- 作業の終わりに、分かったこと・決めたことを vault に書く（ログは `log/`、方針は [[decisions]]、状況は [[status]]）。

## 注意（2026-11-30 時点）
- git の作業ツリーに未コミットの変更がある：`.gitignore`、`README.md`、`design/ability-coverage.md`、`public/dm-bridge.user.js`、`relay/worker.js`。内容を確かめてからコミットすること。
- 最新のコミットは `2f9985d`（対戦画面のマナの文明表示など）。[[log/2026-11-28]] の「次にやること」は「なし」。
