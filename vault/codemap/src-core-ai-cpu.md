---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/ai/cpu.ts（251行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

CPU AI。ゲーム状態を見て合法なアクションを1つ返す（1回の呼び出しで1手）。

## トップレベル

- L9 **export** type `Difficulty`
- L11 **export** const `DIFFICULTY_LABEL`
- L19 **export** fn `chooseAction`
- L29 fn `pick`
- L34 fn `respond`
- L96 fn `endTurn`
- L100 fn `easyTurn`
- L110 fn `smartTurn`
- L179 fn `isUsefulPlay`
- L192 fn `evaluate`
- L204 fn `settle`
- L217 fn `bestBySimulation`
- L237 fn `lethalAttack`

