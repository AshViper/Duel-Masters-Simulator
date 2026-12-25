import { isRealWorldText, needsManual } from '../../core/cards/types';
import { useEffect, useMemo, useState } from 'react';
import { validateLineDefs } from '../../core/cards/lineDefs';
import { faceKind, OFFICIAL_PREFIX } from '../../core/cards/officialConvert';
import { parseAbilityText } from '../../core/cards/textParser';
import { HALL_NAMES, HALL_OF_FAME_DATE, HALL_PAIRS, PREMIUM_NAMES } from '../../core/deck/hallOfFame';
import { DEFAULT_FORMAT } from '../../core/deck/rules';
import { db, type MatchRecord } from '../../db/db';
import { useApp } from '../../store/appStore';
import { Header } from '../components/AppShell';
import { useBattleBackground } from '../battleBackground';
import { SleevePicker } from '../components/SleevePicker';
import { useSleeves } from '../sleeves';
export { Header };

export { HomeScreen, DeckListScreen } from './Home';

const SETTING_TABS = [
  { id: 'play', icon: '⚔', label: '対戦', desc: 'CPU・プレイヤー名' },
  { id: 'look', icon: '❖', label: '見た目', desc: '背景・スリーブ' },
  { id: 'rules', icon: '▤', label: '構築ルール', desc: '枚数・殿堂' },
  { id: 'defs', icon: '✚', label: '効果定義', desc: '手動の能力' },
  { id: 'data', icon: '⚠', label: 'データ', desc: 'カードの削除' },
] as const;

/** 設定：分類（左）｜選んだ分類の項目（右）。隠すだけにして入力中の内容を残す */
export function SettingsScreen() {
  const { settings, updateSettings, clearCustomCards, registry } = useApp();
  const [restricted, setRestricted] = useState(JSON.stringify(settings.format.restricted, null, 1));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fmt = settings.format;
  const [tab, setTab] = useState<(typeof SETTING_TABS)[number]['id']>('play');
  const entries = Object.entries(fmt.restricted);
  const setFormat = (patch: Partial<typeof fmt>) => void updateSettings({ format: { ...fmt, ...patch } });
  return (
    <div className="screen fill">
      <Header title="設定" sub={<span className="muted">変更はすぐに保存されます</span>} />
      <div className="settings-body">
        <nav className="panel mode-cards settings-nav" aria-label="設定の分類">
          {SETTING_TABS.map((t) => (
            <button key={t.id} className={'mode-card' + (t.id === tab ? ' on' : '')} onClick={() => setTab(t.id)} aria-pressed={t.id === tab}>
              <span className="mode-card-icon" aria-hidden>{t.icon}</span>
              <b>{t.label}</b>
              <small>{t.desc}</small>
            </button>
          ))}
        </nav>
        <div className="settings-col">
          <section className="panel settings-group" hidden={tab !== 'play'}>
            <div className="panel-title">対戦</div>
            <div className="setting-row">
              <div className="setting-label">
                <b>CPU の行動間隔</b>
                <small>CPU が1つ行動するたびに待つ時間</small>
              </div>
              <div className="setting-control">
                <input type="range" min={0} max={2000} step={100} value={settings.cpuDelayMs} onChange={(e) => void updateSettings({ cpuDelayMs: Number(e.target.value) })} />
                <input className="num wide" type="number" min={0} step={100} value={settings.cpuDelayMs} onChange={(e) => void updateSettings({ cpuDelayMs: Number(e.target.value) })} />
                <span className="unit">ms</span>
              </div>
            </div>
            <div className="setting-row">
              <div className="setting-label">
                <b>誘発した能力を1つずつ解決</b>
                <small>能力が続けて誘発した時、1つ解決するたびに止まって確認する（新しく始めた対戦から。オンライン対戦でも自分の能力に効く）</small>
              </div>
              <div className="setting-control">
                <input type="checkbox" checked={!!settings.stepTriggers} onChange={(e) => void updateSettings({ stepTriggers: e.target.checked })} />
              </div>
            </div>
            <div className="setting-row">
              <div className="setting-label">
                <b>プレイヤー名</b>
                <small>オンライン対戦で相手に表示される名前</small>
              </div>
              <div className="setting-control">
                <input value={settings.playerName} maxLength={20} placeholder="未設定" onChange={(e) => void updateSettings({ playerName: e.target.value })} />
              </div>
            </div>
          </section>

          <section className="panel settings-group" hidden={tab !== 'look'}>
            <div className="panel-title">見た目</div>
            <BattleBackgroundRow />
            <SleeveRow />
          </section>

          <section className="panel settings-group" hidden={tab !== 'rules'}>
            <div className="panel-title">構築ルール</div>
            <div className="setting-row">
              <div className="setting-label">
                <b>デッキ枚数</b>
                <small>メインデッキの枚数（通常 40）</small>
              </div>
              <div className="setting-control">
                <input className="num wide" type="number" min={1} value={fmt.deckSize} onChange={(e) => setFormat({ deckSize: Number(e.target.value) })} />
                <span className="unit">枚</span>
              </div>
            </div>
            <div className="setting-row">
              <div className="setting-label">
                <b>同名カードの上限</b>
                <small>同じカードを入れられる枚数（通常 4）</small>
              </div>
              <div className="setting-control">
                <input className="num wide" type="number" min={1} value={fmt.maxCopies} onChange={(e) => setFormat({ maxCopies: Number(e.target.value) })} />
                <span className="unit">枚</span>
              </div>
            </div>
            <div className="settings-actions">
              <button onClick={() => void updateSettings({ format: DEFAULT_FORMAT })}>構築ルールを初期値に戻す</button>
            </div>
          </section>

          <div hidden={tab !== 'defs'}>
            <LineDefsPanel />
          </div>

          <section className="panel settings-group danger-zone" hidden={tab !== 'data'}>
            <div className="panel-title">データ</div>
            <div className="setting-row">
              <div className="setting-label">
                <b>インポートしたカードを削除</b>
                <small>JSON から取り込んだカードをすべて削除します。元に戻せません。</small>
              </div>
              <div className="setting-control">
                <button className="danger" onClick={() => confirm('インポートしたカードをすべて削除しますか？') && void clearCustomCards()}>削除する</button>
              </div>
            </div>
          </section>

        <section className="panel settings-group restricted" hidden={tab !== 'rules'}>
          <div className="panel-title">
            殿堂レギュレーション
            <span>追加・上書き {entries.length}件（殿堂 {entries.filter(([, n]) => n === 1).length}・プレミアム殿堂 {entries.filter(([, n]) => n === 0).length}）</span>
          </div>
          <p className="muted small">
            公式の殿堂レギュレーション（{HALL_OF_FAME_DATE} 適用：殿堂{HALL_NAMES.length}枚・プレミアム殿堂{PREMIUM_NAMES.length}枚・コンビ{HALL_PAIRS.length}組）は自動で適用されます。下は追加・上書き用：カードID と上限枚数の JSON。殿堂 = 1、プレミアム殿堂 = 0。
          </p>
          <div className="restricted-split">
            <textarea spellCheck={false} value={restricted} onChange={(e) => setRestricted(e.target.value)} />
            <ul className="restricted-list">
              {[
                ...entries.map(([id, n]) => ({ key: id, name: registry[id]?.name ?? id, tag: n === 1 ? '殿堂' : n === 0 ? 'プレ殿' : `${n}枚` })),
                ...HALL_PAIRS.map((pair) => ({ key: pair.join('+'), name: pair.join(' ＋ '), tag: 'コンビ' })),
                ...PREMIUM_NAMES.map((name) => ({ key: name, name, tag: 'プレ殿' })),
                ...HALL_NAMES.map((name) => ({ key: name, name, tag: '殿堂' })),
              ].map(({ key, name, tag }) => (
                <li key={key}>
                  <span className={'restricted-tag ' + (tag === '殿堂' ? 'hall' : 'premium')}>{tag}</span>
                  <span className="restricted-name" title={name}>{name}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="settings-actions">
            {msg && <span className={msg.ok ? 'ok' : 'ng'}>{msg.text}</span>}
            <button
              className="gold"
              onClick={() => {
                try {
                  const v = JSON.parse(restricted || '{}');
                  setFormat({ restricted: v });
                  setMsg({ ok: true, text: '保存しました' });
                } catch {
                  setMsg({ ok: false, text: 'JSON の形式が正しくありません' });
                }
              }}
            >
              殿堂リストを保存
            </button>
          </div>
        </section>
        </div>
      </div>
    </div>
  );
}

/** 能力の文ごとの効果定義：手動になっている能力の書き出しと、定義（JSON）の取り込み */
function LineDefsPanel() {
  const { settings, updateSettings, cards } = useApp();
  const [text, setText] = useState(JSON.stringify(settings.lineDefs ?? {}, null, 1));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const count = Object.keys(settings.lineDefs ?? {}).length;
  const manual = useMemo(() => {
    const lines = new Set<string>();
    for (const c of cards) {
      if (!c.id.startsWith(OFFICIAL_PREFIX) || !needsManual(c)) continue;
      for (const l of parseAbilityText(c.text, faceKind(c)).manualLines.filter((x) => !isRealWorldText(x))) lines.add(l.replace(/\n/g, ''));
      if (c.twin) for (const l of parseAbilityText(c.twin.text, 'spell').manualLines) lines.add(l.replace(/\n/g, ''));
    }
    return [...lines];
  }, [cards]);
  return (
    <section className="panel settings-group">
      <div className="panel-title">
        効果定義
        <span>取り込み済み {count}件・手動の能力 {manual.length}種類</span>
      </div>
      <p className="muted small">自動処理できない能力に、効果の定義（JSON）を持たせます。キーは能力の文、値は abilities などの定義です。</p>
      <textarea className="linedefs-text" spellCheck={false} rows={5} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="settings-actions">
        {msg && <span className={msg.ok ? 'ok' : 'ng'}>{msg.text}</span>}
        <button
          disabled={manual.length === 0}
          title="保存してあるカードで手動になっている能力の文を、定義を書くためのひな形にして入力欄に入れます"
          onClick={() => {
            const skeleton = Object.fromEntries(manual.map((l) => [l, { abilities: [] }]));
            setText(JSON.stringify({ ...skeleton, ...(settings.lineDefs ?? {}) }, null, 1));
            setMsg({ ok: true, text: `手動の能力 ${manual.length}種類のひな形を入れました（保存はまだです）` });
          }}
        >
          手動の能力を書き出す
        </button>
        <button
          className="gold"
          onClick={() => {
            let parsed: unknown;
            try {
              parsed = JSON.parse(text || '{}');
            } catch {
              return setMsg({ ok: false, text: 'JSON の形式が正しくありません' });
            }
            const { defs, errors } = validateLineDefs(parsed);
            // 中身が空のひな形（abilities: [] だけ）は保存しない
            const filled = Object.fromEntries(Object.entries(defs).filter(([, d]) => Object.entries(d).some(([k, v]) => k !== 'note' && (Array.isArray(v) ? v.length > 0 : v && Object.keys(v).length > 0))));
            void updateSettings({ lineDefs: filled });
            setMsg(errors.length ? { ok: false, text: `${errors[0]}（ほか${errors.length - 1}件）。正しい${Object.keys(filled).length}件だけ保存しました` } : { ok: true, text: `${Object.keys(filled).length}件を保存し、カードの能力を読み直しました` });
          }}
        >
          効果定義を保存
        </button>
      </div>
    </section>
  );
}

export function HistoryScreen() {
  const [rows, setRows] = useState<MatchRecord[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    void db.matches.orderBy('playedAt').reverse().limit(50).toArray().then(setRows);
  }, []);
  return (
    <div className="screen">
      <Header title="対戦履歴" />
      <div className="history">
        {rows.length === 0 && (
          <div className="panel history-empty">
            <p className="muted">まだ対戦記録がありません</p>
            <button className="primary" onClick={() => useApp.getState().go('setup')}>対戦開始へ</button>
          </div>
        )}
        {rows.map((r) => (
          <div key={r.id} className="history-row">
            <button className="list-item" onClick={() => setOpen(open === r.id ? null : r.id!)}>
              <span>{new Date(r.playedAt).toLocaleString()}</span>
              <span>{r.mode === 'cpu' ? 'CPU戦' : r.mode === 'online' ? 'オンライン' : '1人回し'}</span>
              <span>{r.deckNames.join(' vs ')}</span>
              <span className={r.winner === 0 ? 'ok' : 'ng'}>{r.winner === null ? '引き分け' : r.winner === 0 ? '勝利' : '敗北'}（{r.reason}・{r.turns}ターン）</span>
            </button>
            {open === r.id && (
              <ol className="log small">
                {r.log.map((l, i) => <li key={i} className={l.manual ? 'manual' : ''}>{l.text}</li>)}
              </ol>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 設定：対戦画面の背景画像 */
function BattleBackgroundRow() {
  const bg = useBattleBackground();
  const [err, setErr] = useState('');
  useEffect(() => { void bg.load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="setting-row">
      <div className="setting-label">
        <b>対戦の背景</b>
        <small>好きな画像を対戦画面の背景にする（この端末に保存）。暗さでカードの見やすさを調整</small>
        {err && <small style={{ color: 'var(--red, #f66)' }}>{err}</small>}
      </div>
      <div className="setting-control" style={{ flexWrap: 'wrap', gap: 8 }}>
        {bg.url && <img src={bg.url} alt="背景のプレビュー" style={{ width: 96, height: 54, objectFit: 'cover', borderRadius: 4, filter: `brightness(${1 - bg.dim})` }} />}
        <label className="button-like">
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void bg.setImage(f).then(() => setErr(''), (x: Error) => setErr(x.message));
            }}
          />
          <span role="button" style={{ cursor: 'pointer', textDecoration: 'underline' }}>画像を選ぶ</span>
        </label>
        {bg.url && <button onClick={() => void bg.clear()}>元に戻す</button>}
        <span className="unit">暗さ</span>
        <input type="range" min={0} max={0.8} step={0.05} value={bg.dim} onChange={(e) => bg.setDim(Number(e.target.value))} />
      </div>
    </div>
  );
}

/** 設定：スリーブ（全体の標準。デッキごとの指定はデッキ構築で） */
function SleeveRow() {
  const { current, setCurrent } = useSleeves();
  return (
    <div className="setting-row sleeve-row">
      <div className="setting-label">
        <b>スリーブ</b>
        <small>カードの裏面（山札・シールド・相手の手札）の見た目。デッキごとに変える時はデッキ構築の「スリーブ」から</small>
      </div>
      <SleevePicker value={current} onChange={(id) => setCurrent(id ?? 'std')} />
    </div>
  );
}
