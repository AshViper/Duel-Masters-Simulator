// 外部のAIとの対戦：ブラウザから窓口（src/server/agentRoom.ts）へ盤面を送り、AIが選んだ番号を受け取る。
import type { AgentView } from '../core/ai/agentView';
import { RELAY_URL } from '../ui/officialBridge';

/** この画面の部屋。URLを知っている人だけが入れるように、推測できない名前にする。読み込み直しても同じ部屋を使う */
function roomId(): string {
  const saved = sessionStorage.getItem('dm-agent-room');
  if (saved) return saved;
  const id = crypto.randomUUID().replaceAll('-', '');
  sessionStorage.setItem('dm-agent-room', id);
  return id;
}

/** AIに渡す窓口のURL。公開版は中継サーバー、ローカル版は開発サーバー。どちらもなければ空 */
export const AGENT_URL: string = RELAY_URL ? `${RELAY_URL}/ai/${roomId()}` : import.meta.env.DEV ? `${location.origin}/ai` : '';

let request: AbortController | null = null;
let lastId = 0;

/** 盤面を送る（前の盤面で待っていたものはやめる）。手が届けばその番号、待つ必要がなくなれば null */
export async function publishToAgent(view: AgentView | null, onOffline: () => void): Promise<number[] | null> {
  request?.abort();
  const { signal } = (request = new AbortController());
  const body = JSON.stringify({ id: (lastId = Math.max(Date.now(), lastId + 1)), view });
  while (!signal.aborted) {
    try {
      const res = await fetch(`${AGENT_URL}/publish`, { method: 'POST', body, signal, credentials: 'omit' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const out = (await res.json()) as { pick?: number[]; stale?: boolean };
      if (signal.aborted) return null;
      if (out.pick) return out.pick;
      if (out.stale || !view || view.result) return null;
    } catch {
      if (signal.aborted || !view) return null;
      onOffline();
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  return null;
}
