const fs = require('fs');
const P = 'src/core/cards/linePatterns.ts';
let s = fs.readFileSync(P, 'utf8');
const mark = '\nexport function patternLineDef(';
const add = String.raw`
// ───── 2026-12-22 追加分 ─────
PATTERNS.push(
  // 「こうしてXを捨てた／手札に戻した／表向きにした／シールド化したら、〜」：直前の効果で動かしたカードが条件に合えば
  [
    /^(.+?)。こうして(.+?)(?:を|に)(?:捨てた|手札に戻した|表向きにした|シールド化した)ら、(.+)$/,
    (m, kind) => {
      const filter = filterOf(m[2]);
      const then = body(m[3].replace('もう1枚引く', '1枚引く'), kind);
      if (!filter || !then) return undefined;
      return tail(m[1], kind, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter }, then: then.optional ? [{ type: 'optional', effects: then.effects }] : then.effects }]);
    },
  ],
  // ファイナル革命
  [
    /^ファイナル革命:このクリーチャーが「革命チェンジ」によって出た時、そのターンに他の「ファイナル革命」を使っていなければ、(.+)$/,
    (m, kind) => {
      const num = m[1].match(/^数字を1つ選ぶ。(?:相手の、その数字と同じコストのエレメントをすべて破壊する|その数字と同じコストの相手のエレメントをすべて破壊する)。次の自分のターンのはじめまで、相手はその数字と同じコストのカードを実行できない$/);
      const then: EffectDef[] | undefined = num
        ? [
            { type: 'chooseNumber' },
            { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', element: true, filter: { costIsChosenNumber: true } } },
            { type: 'turnStatic', static: { type: 'cannotUse', who: 'opponent', filter: { costIsChosenNumber: true } }, untilNextTurn: true },
          ]
        : body(m[1], kind)?.effects;
      if (!then) return undefined;
      return {
        abilities: [{ when: 'onSummon', condition: { type: 'enteredByRevolution' }, effects: [{ type: 'conditional', condition: { type: 'not', condition: { type: 'usedThisTurn', key: 'ファイナル革命' } }, then: [{ type: 'markUsed', key: 'ファイナル革命' }, ...then] }] }],
      };
    },
  ],
  // 「〜表向きにしてもよい。それがXなら出してもよい。こうして出さなければ、それを手札に加える」
  [
    /^(.+表向きにしてもよい。それが.+?なら(?:バトルゾーンに)?出してもよい)。こうして出さなければ、それを手札に加える$/,
    (m, kind) => {
      const r = sub(m[1] + '。', kind);
      if (!r) return undefined;
      let hit = false;
      const abilities = r.abilities.map((a) => ({ ...a, effects: a.effects.map((e) => (e.type === 'lookAtTop' ? ((hit = true), { ...e, restTo: 'hand' as const }) : e)) }));
      return hit ? { abilities } : undefined;
    },
  ],
);
`;
s = s.replace(mark, add + mark);
fs.writeFileSync(P, s);
const T = 'src/core/cards/textParser.ts';
let t = fs.readFileSync(T, 'utf8');
t = t.replace('この(?:クリーチャー|カード)を(?:自分の)?手札から(?:相手に)?見せてもよい。そうしたら、(.+?)。?$/);', 'この(?:クリーチャー|カード)を(?:自分の)?手札から(?:相手に)?(?:見せて|表向きにして)もよい。そうしたら、(.+?)。?$/);');
fs.writeFileSync(T, t);
