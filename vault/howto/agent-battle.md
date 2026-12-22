---
tags: [howto, ai]
updated: 2026-12-22
---
# 外部AI（Muse・Claude など）と対戦する

1. 公開版か `npm run dev` で開き、対戦開始 → CPU対戦 → 強さ「外部AI」→「AIへの依頼文をコピー」→ 対戦開始
2. 依頼文をAIに送る。AIは依頼文のURLを GET（使い方）→ `GET …/state?wait=1` → `POST …/move {"pick":[番号]}` をくり返す

## 作り
- `src/core/ai/agentView.ts`：盤面と選択肢 ／ `src/server/agentRoom.ts`：受け渡し（ローカル・中継で共通） ／ `src/net/agentLink.ts`：ブラウザ側
- 窓口：ローカル版は開発サーバーの `/ai`（`agentApi.ts`）、公開版は中継の `/ai/<乱数の部屋>`（`relay/worker.js` の Durable Object）
- 盤面はブラウザが持つ。`/publish` は最大20秒待って返り、ブラウザが同じ id で送り直して待ち続ける

## 落とし穴
- `agentApi.ts`・`agentRoom.ts`・`agentPick.ts` からエンジンを import しない（vite.config の依存になり、エンジンを編集するたびに開発サーバーが再起動する）
- 対戦中に `src/` を編集するとページが読み込み直されて対戦が消える
- `agentRoom.ts` を変えたら `relay/` で `npx wrangler@4 deploy` も要る（push だけでは中継は変わらない）
- 部屋のURLを知っている人は誰でもAI側を操作できる。部屋はタブごと
- ローカル版で同時に遊べるのは1対戦だけ。選べるのは `getLegalActions` にある行動だけ（クロス・ハイパー化は CPU と同じく出ない）
