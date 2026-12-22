---
tags: [howto, ai]
updated: 2026-12-22
---
# 外部AI（Muse・Claude など）と対戦する

1. `npm run dev` で開き、対戦開始 → CPU対戦 → 強さ「外部AI」→「AIへの依頼文をコピー」→ 対戦開始
2. 依頼文をAIに送る。AIは `GET /ai`（使い方）→ `GET /ai/state?wait=1` → `POST /ai/move {"pick":[番号]}` をくり返す

## 作り
- `src/core/ai/agentView.ts`：盤面と選択肢 ／ `src/server/agentApi.ts`：受け渡し ／ `battleStore` の `askAgent`：ブラウザ側
- 盤面はブラウザが持つ。`/ai/publish` の応答を、AIの手が届くまで待たせている

## 落とし穴
- `agentApi.ts`・`agentPick.ts` からエンジンを import しない（vite.config の依存になり、エンジンを編集するたびに開発サーバーが再起動する）
- 対戦中に `src/` を編集するとページが読み込み直されて対戦が消える
- 同時に遊べるのは1対戦だけ。選べるのは `getLegalActions` にある行動だけ（クロス・ハイパー化は CPU と同じく出ない）
