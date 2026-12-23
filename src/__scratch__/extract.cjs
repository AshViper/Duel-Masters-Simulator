const fs = require('fs');
const lines = fs.readFileSync('C:/Users/nagis/.claude/projects/F--Git-Duel-Masters-Simulator/127bd10b-9f9c-4b9d-aa39-c9d0ce28fd0c.jsonl', 'utf8').split('\n');
let text = '';
for (const l of lines) {
  if (!l.includes('爆衆 マキシ-2') || !l.includes('"type":"user"')) continue;
  const o = JSON.parse(l);
  const c = o.message?.content;
  const s = typeof c === 'string' ? c : (c || []).map((x) => x.text || '').join('');
  if (s.includes('吹貴ゼツ')) { text = s; break; }
}
if (!text) throw new Error('not found');
text = text.replace(/\r\n/g, '\n');
const cards = {};
for (const sec of text.split(/^### /m).slice(1)) {
  const m = sec.match(/^(.+?)（(dm:[^）]+)）\n(.+)\n```\n([\s\S]*?)\n```/);
  if (!m) continue;
  const [, name, id, info, body] = m;
  const parts = info.split('・');
  const parse = (nm, b, infoParts) => {
    const cost = (infoParts.find((p) => /^コスト\d/.test(p)) || '').replace('コスト', '');
    return { name: nm, cost, abilities: b.split('\n').map((x) => x.trim()).filter(Boolean) };
  };
  const type = parts[0];
  const rm = info.match(/・種族 (.+)$/);
  const rest = info.replace(/・種族 .+$/, '').split('・');
  const pw = (info.match(/パワー(\d+)/) || [])[1];
  const civ = rest[1];
  const face = { ...parse(name, body, rest), type, civ, power: pw || '', race: rm ? rm[1] : '' };
  // 選択肢の行（▶）は直前の行にまとめる
  const join = (a) => a.reduce((r, x) => (/^[▶►]/.test(x) && r.length ? (r[r.length - 1] += '\n' + x, r) : (r.push(x), r)), []);
  face.abilities = join(face.abilities);
  const faces = [face];
  const tw = sec.match(/呪文側：(.+?)（コスト(\d+)・([^）]+)）\n```\n([\s\S]*?)\n```/);
  if (tw) faces.push({ name: tw[1], cost: tw[2], civ: tw[3], type: '呪文', power: '', race: '', abilities: join(tw[4].split('\n').map((x) => x.trim()).filter(Boolean)) });
  cards[id] = { id, faces };
}
fs.writeFileSync('src/core/cards/cards.sample29.cards.json', JSON.stringify(Object.values(cards)));
// 依頼の文
const sentences = [...text.matchAll(/^\d+\. (.+)〔(.+?)〕$/gm)].map((m) => ({ s: m[1], card: m[2] }));
fs.writeFileSync('src/__scratch__/sentences.json', JSON.stringify(sentences));
console.log(Object.keys(cards).length, sentences.length);
