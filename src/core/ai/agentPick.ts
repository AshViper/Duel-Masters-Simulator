// vite.config から読まれるので、エンジンを import しない（エンジンを編集するたびに開発サーバーが再起動してしまう）
import type { AgentView } from './agentView';

/** 選択肢の番号の選び方が正しくなければ理由を返す */
export function pickError(view: Pick<AgentView, 'choices' | 'min' | 'max'>, pick: unknown): string | null {
  if (!Array.isArray(pick) || !pick.every((i) => Number.isInteger(i) && i >= 0 && i < view.choices.length)) return `pick は 0〜${view.choices.length - 1} の番号の配列にしてください`;
  if (new Set(pick).size !== pick.length) return '同じ番号は1度しか選べません';
  if (pick.length < view.min || pick.length > view.max) return `選ぶ数は ${view.min}〜${view.max} 個です`;
  return null;
}
