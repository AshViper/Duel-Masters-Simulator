import { readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { chooseAction } from '../core/ai/cpu';
import { convertOfficialCard } from '../core/cards/officialConvert';
import { buildRegistry } from '../core/cards/registry';
import { applyAction } from '../core/engine/engine';
import { getLegalActions } from '../core/engine/legal';
import { createGame } from '../core/engine/setup';

const raw = new Map<string, any>();
for (const f of ['design/corpus600.json.local', 'design/sd1cards.json.local', 'design/saved89.json.local'])
  for (const c of Object.values<any>(JSON.parse(readFileSync(f, 'utf8')))) raw.set(c.id, c);
const bad: string[] = [];
const cards = [...raw.values()].flatMap((c) => {
  try { return [convertOfficialCard(c)]; } catch (e) { bad.push(`convert ${c.id} ${e}`); return []; }
});
const reg = buildRegistry(cards);
const manual = new Set(cards.filter((c) => JSON.stringify(c).includes('"type":"manual"')).map((c) => c.id));
const pool = cards.filter((c) => !/GR|サイキック|ドラグハート|禁断|零龍/.test(JSON.stringify([(c as any).typeLabel, (c as any).faces?.map((f: any) => f.type)])));

it('simulate', () => {
  let r = 1;
  const rand = () => ((r = (r * 48271) % 2147483647) / 2147483647);
  const used = new Map<string, number>(pool.map((c) => [c.id, 0]));
  const problems = new Map<string, { n: number; ex: string }>();
  const report = (k: string, ex: string) => { const p = problems.get(k) ?? { n: 0, ex }; p.n++; problems.set(k, p); };
  const played = new Set<string>();
  let finished = 0, games = 0;
  const start = Date.now();
  while (Date.now() - start < 420_000 && games < 3000) {
    games++;
    const deck = () => {
      // 使われた回数が少ないカードを軸に、同じ文明でまとめる
      const sorted = [...pool].sort((a, b) => used.get(a.id)! - used.get(b.id)! || rand() - 0.5);
      const civs = new Set([...((sorted[0] as any).civilizations ?? []), ...((sorted[1] as any).civilizations ?? [])]);
      const fit = sorted.filter((c: any) => (c.civilizations ?? []).every((x: string) => civs.has(x))).slice(0, 10);
      const d = fit.flatMap((c) => [c.id, c.id, c.id, c.id]);
      fit.forEach((c) => used.set(c.id, used.get(c.id)! + 1));
      return d;
    };
    let s = createGame({ seed: games, players: [{ name: 'a', deck: deck(), isCpu: true }, { name: 'b', deck: deck(), isCpu: true }] }, reg);
    const total = Object.keys(s.cards).length;
    const trail: string[] = [];
    let i = 0;
    const where = () => `game ${games} step ${i}: ${trail.slice(-4).join(' | ')}`;
    try {
      for (; i < 1500 && s.winner === null && (s as any).phase !== 'over'; i++) {
        const actors = s.pending ? [(s.pending as any).player] : [s.activePlayer, 1 - s.activePlayer];
        let a: any = null, p: any = 0;
        for (p of actors) if ((a = chooseAction(s, reg, p, games % 3 === 0 ? 'easy' : 'normal', rand))) break;
        // ときどき合法手から無作為に選んで、CPU が選ばない手も通す
        if (!s.pending && rand() < 0.15) { const l = getLegalActions(s, reg, s.activePlayer); if (l.length) a = l[Math.floor(rand() * l.length)]; }
        if (!a) { report('stuck: ' + JSON.stringify(s.pending ?? s.phase).slice(0, 200), where()); break; }
        const card = a.iid && s.cards[a.iid];
        const desc = a.type + (card ? ':' + reg[card.cardId]?.name : '');
        trail.push(desc);
        if (card && a.type !== 'CHARGE_MANA') played.add(card.cardId);
        const res = applyAction(s, a, reg);
        if (res.error) { report(`illegal ${a.type}: ${res.error}`, where()); break; }
        s = res.state;
        const n = Object.keys(s.cards).length;
        if (n < total) report('card lost', where());
        for (const pl of s.players) for (const [z, ids] of Object.entries(pl.zones))
          for (const id of ids as string[]) if (s.cards[id] && s.cards[id].zone !== z) report(`zone mismatch ${z}!=${s.cards[id].zone} ${reg[s.cards[id].cardId]?.name}`, where());
        const ev = (s.pending as any);
        if (ev?.kind === 'manualStep' && !manual.has(s.cards[ev.source]?.cardId)) report(`manualStep on auto card: ${ev.text}`, where());
      }
      if (i >= 1500) { report('no end (1500 steps)', where()); writeFileSync('src/__scratch__/loop.txt', JSON.stringify({ games, cands: ((s.pending as any)?.candidates ?? []).map((id: string) => [id, reg[s.cards[id].cardId].name, s.cards[id].zone, (reg[s.cards[id].cardId] as any).attackSwap]), log: ((s as any).log ?? []).slice(-8), pc: s.pending, name: reg[s.cards[(s.pending as any)?.source]?.cardId]?.name, turn: (s as any).turn, q: (s as any).queue?.slice(0, 6), qn: (s as any).queue?.length, types: trail.slice(-12) }).slice(0, 4000)); }
      if (s.winner !== null || (s as any).phase === 'over') finished++;
    } catch (e: any) {
      report(`throw: ${e.message} @ ${e.stack?.split('\n')[1]?.trim()}`, where());
    }
    if (games % 20 === 0 || Date.now() - start > 400_000) write();
  }
  write();
  function write() {
    writeFileSync('src/__scratch__/sim-result.json', JSON.stringify({ games, finished, cards: cards.length, pool: pool.length, manual: manual.size, played: played.size, bad,
      problems: [...problems].sort((a, b) => b[1].n - a[1].n).map(([k, v]) => ({ k, ...v })) }, null, 1));
  }
}, 600_000);
