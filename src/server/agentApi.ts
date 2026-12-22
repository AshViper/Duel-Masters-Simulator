// 外部のAIとの対戦の窓口（ローカル版）。開発サーバーの /ai で動く。やり取りの中身は agentRoom.ts を参照。
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AgentRoom, MAX_BODY } from './agentRoom';

export function createAgentApi() {
  const room = new AgentRoom();
  return async (req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname !== '/ai' && !url.pathname.startsWith('/ai/')) return next();
    // ほかのサイトを開いているブラウザから操作されないようにする
    const self = `http://${req.headers.host}`;
    const text = req.method === 'POST' ? await readBody(req) : '';
    const out =
      req.headers.origin && req.headers.origin !== self
        ? { status: 403, body: { error: '別のサイトからは使えません' } }
        : text === null
          ? { status: 413, body: { error: '大きすぎます' } }
          : await room.handle(req.method ?? 'GET', url.pathname.slice('/ai'.length), url.searchParams.has('wait'), text, `${self}/ai`);
    res.statusCode = out.status;
    res.setHeader('Content-Type', `${typeof out.body === 'string' ? 'text/plain' : 'application/json'}; charset=utf-8`);
    res.setHeader('Cache-Control', 'no-store');
    res.end(typeof out.body === 'string' ? out.body : JSON.stringify(out.body, null, 1));
  };
}

/** 大きすぎる・途中で切れた時は null */
function readBody(req: IncomingMessage): Promise<string | null> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) resolve(null);
      else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(null));
  });
}
