import { useMemo, useState, type ReactNode } from 'react';
import { useCachedImage } from '../../db/imageCache';
import { useApp } from '../../store/appStore';
import { saveAllPrintsOf } from '../../store/officialCards';
import { FOIL_LABEL, useCardLooks, type Foil } from '../cardLooks';
import { CARD_TYPE_LABEL, CIV_LABEL, SUPPORT_LABEL, type CardDefinition } from '../../core/cards/types';
import { CardView } from './CardView';
import { faceKind, OFFICIAL_PREFIX } from '../../core/cards/officialConvert';
import { CUSTOM_PREFIX } from '../../core/cards/customCard';
import { registerRaces } from '../../core/cards/lexer';
import { diagnoseManualLine, parseAbilityText, type ManualDiagnosis } from '../../core/cards/textParser';
import { ManualDiag, ManualLegend } from './ManualDiag';
import { forbiddenDef, kingDef, psychicBackDef } from '../../core/engine/queries';

/** 公式カード・オリジナルカードのうち、自動処理できず手動で処理する能力の行 */
/** カード定義の中の手動の効果（{ type: 'manual' }）の文 */
export function manualEffectTexts(v: unknown, out: Set<string>): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => manualEffectTexts(x, out));
  else if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (o.type === 'manual' && typeof o.text === 'string') out.add(o.text);
    for (const [k, x] of Object.entries(o)) if (k !== 'twin' && k !== 'text') manualEffectTexts(x, out);
  }
  return out;
}

/** part は、行の一部だけが手動の時の、その文（他の部分は自動） */
type ManualEntry = { line: string; kind: 'creature' | 'spell' | 'other'; part?: string };

function manualEntries(card: CardDefinition): ManualEntry[] {
  if (!(card.id.startsWith(OFFICIAL_PREFIX) || card.id.startsWith(CUSTOM_PREFIX)) || card.support === 'full') return [];
  const of = (text: string, kind: ManualEntry['kind']): ManualEntry[] => {
    const parsed = parseAbilityText(text, kind);
    const whole = parsed.manualLines.map((line) => ({ line, kind }));
    const parts = [...manualEffectTexts(parsed, new Set())]
      .filter((part) => !parsed.manualLines.some((l) => l.includes(part)))
      .map((part) => ({ line: text.split('\n').find((l) => l.includes(part)) ?? part, kind, part }));
    return [...whole, ...parts];
  };
  return [...of(card.text, faceKind(card)), ...(card.kingForm ? of(card.kingForm.text ?? '', 'creature') : []), ...(card.twin ? of(card.twin.text, 'spell') : [])];
}

/** 手動の行ごとの、読み取りが止まった所（manualLines と同じ順） */
export function manualDiags(card: CardDefinition): ManualDiagnosis[] {
  registerRaces(card.races);
  return manualEntries(card).map((e) =>
    e.part ? { line: e.part, readText: '', partText: '', stuckText: e.part, restText: '', stage: null, unknown: [] } : diagnoseManualLine(e.line, e.kind),
  );
}
export function manualLines(card: CardDefinition): string[] {
  return manualEntries(card).map((e) => e.part ?? e.line);
}

function ManualPart({ line, part }: { line: string; part: string }) {
  const at = line.indexOf(part);
  return (
    <>
      <div className="cov-text">
        <span className="cov-read">{line.slice(0, at)}</span>
        <span className="cov-stuck">{part}</span>
        <span className="cov-read">{line.slice(at + part.length)}</span>
      </div>
      <div className="cov-meta"><span className="cov-tag">この部分だけ手動（他は自動）</span></div>
    </>
  );
}

/** 手動になる能力ごとに、文のどこで読めなくなったかを出す */
export function ManualLines({ card }: { card: CardDefinition }) {
  // 種族名を辞書に足す（「辞書にない語」に種族名を出さない）
  registerRaces(card.races);
  return (
    <>
      <ManualLegend />
      <ul>
        {manualEntries(card).map((e, i) => (
          <li key={i}>{e.part ? <ManualPart line={e.line} part={e.part} /> : <ManualDiag diag={diagnoseManualLine(e.line, e.kind)} />}</li>
        ))}
      </ul>
    </>
  );
}

export function Modal({ children, onClose, wide }: { children: ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={'modal' + (wide ? ' wide' : '')} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="閉じる">
          ×
        </button>
        {children}
      </div>
    </div>
  );
}

/** 裏面のあるカード（禁断の鼓動・最終禁断フィールド・サイキック・ドラグハート）の裏面と、ディメンジョン・セルが合体した姿。なければ undefined */
export function backFace(card: CardDefinition): CardDefinition | undefined {
  if (card.forbidden) return forbiddenDef(card);
  if (card.psychic) return psychicBackDef(card);
  if (card.type === 'cell' && card.kingForm) return kingDef(card);
  return undefined;
}

/** カードの情報（画像・名前・数値・能力テキスト）。モーダルと常時表示のパネルで共用 */
function CardInfoBody({ card: front, actions, panel }: { card: CardDefinition; actions?: ReactNode; panel?: boolean }) {
  // 裏面のあるカードは、表と裏を切り替えて見られる（別のカードを開いたら表に戻す）
  const [flip, setFlip] = useState<{ id: string; back: boolean }>({ id: front.id, back: false });
  const back = useMemo(() => backFace(front), [front]);
  const showBack = !!back && flip.id === front.id && flip.back;
  const card = showBack ? back : front;
  const manual = manualLines(front);
  return (
    <div className={panel ? 'card-info' : 'detail'}>
      <div className="detail-face">
        <CardView card={card} size="lg" />
        {back && (
          <button className="face-toggle" onClick={() => setFlip({ id: front.id, back: !showBack })} data-testid="face-toggle" title={showBack ? `表面：${front.name}` : `裏面：${back.name}`}>
            ⟲ {showBack ? '表面を見る' : '裏面を見る'}
            <small>{showBack ? '裏面を表示中' : '表面を表示中'}</small>
          </button>
        )}
      </div>
      <div className="detail-info">
        <h2>{card.name}</h2>
        {panel && actions && <div className="detail-actions">{actions}</div>}
        <table>
          <tbody>
            <tr><th>コスト</th><td>{card.cost}</td></tr>
            <tr><th>文明</th><td>{card.civilizations.map((c) => CIV_LABEL[c]).join(' / ')}</td></tr>
            <tr><th>タイプ</th><td>{card.typeLabel ?? CARD_TYPE_LABEL[card.type]}</td></tr>
            {card.races.length > 0 && <tr><th>種族</th><td>{card.races.join(' / ')}</td></tr>}
            {card.power !== undefined && <tr><th>パワー</th><td>{card.power}</td></tr>}
            {card.set && <tr><th>収録</th><td>{card.set}</td></tr>}
            {card.rarity && <tr><th>レアリティ</th><td>{card.rarity}</td></tr>}
            <tr><th>処理</th><td className={`support-${card.support}`}>{SUPPORT_LABEL[card.support]}</td></tr>
          </tbody>
        </table>
        <pre className="detail-text">{card.text}</pre>
        {card.twin && (
          <>
            <h3>呪文側：{card.twin.name}（コスト{card.twin.cost}・{card.twin.civilizations.map((c) => CIV_LABEL[c]).join(' / ')}）</h3>
            <pre className="detail-text">{card.twin.text}</pre>
          </>
        )}
        {manual.length > 0 && (
          <div className="detail-manual">
            <h3>手動で処理する能力</h3>
            <p className="muted">次の能力は自動では読み取れませんでした。対戦中にこの能力の場面になると判断パネルで止まるので、手動で処理してから「処理完了」を押してください（タイミングの分からない能力は、盤面の右クリックメニューで処理してください）。</p>
            <ManualLines card={front} />
          </div>
        )}
        <CardLookEditor card={card} />
        {!panel && actions && <div className="detail-actions">{actions}</div>}
      </div>
    </div>
  );
}

export function CardDetail({ card, onClose, actions }: { card: CardDefinition; onClose: () => void; actions?: ReactNode }) {
  return (
    <Modal onClose={onClose}>
      <CardInfoBody card={card} actions={actions} />
    </Modal>
  );
}

/** 画面の右に常に置くカード詳細のパネル（デッキ構築・図鑑） */
export function CardInfoPanel({ card, actions, hint }: { card: CardDefinition | null; actions?: ReactNode; hint?: ReactNode }) {
  return (
    <aside className="info-panel panel" data-testid="card-info">
      <div className="panel-title">
        CARD INFO<span>カード詳細</span>
      </div>
      {card ? (
        <CardInfoBody card={card} actions={actions} panel />
      ) : (
        <div className="info-empty">
          <div className="info-empty-mark">◆</div>
          {hint ?? <p>カードにマウスを乗せるか、クリックすると詳細がここに出ます。</p>}
        </div>
      )}
    </aside>
  );
}

/** 見た目の選択肢の1枚（画像のサムネイル） */
function ArtThumb({ imgKey, label, on, onPick, onDelete }: { imgKey?: string; label: string; on: boolean; onPick: () => void; onDelete?: () => void }) {
  const url = useCachedImage(imgKey);
  return (
    <div className={'look-art' + (on ? ' on' : '')} role="button" title={label} onClick={onPick} data-testid="look-art">
      {url ? <img src={url} alt={label} draggable={false} /> : <span>枠</span>}
      <span className="look-tag">{label}</span>
      {onDelete && (
        <button
          className="look-del"
          title="この画像を削除"
          onClick={(e) => {
            e.stopPropagation();
            if (confirm('この画像を削除しますか？')) onDelete();
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}

/**
 * カードの見た目（カード名ごと）：イラストの版を選ぶ・自分の画像を足す・キラ加工をかける。
 * 同名で別IDのカード（公式の別イラスト版）を保存してあれば、その絵も選べる。
 */
function CardLookEditor({ card }: { card: CardDefinition }) {
  const cards = useApp((s) => s.cards);
  const look = useCardLooks((s) => s.looks[card.name]);
  const { setArt, setFoil, addUpload, removeUpload } = useCardLooks.getState();
  const [err, setErr] = useState('');
  const [fetching, setFetching] = useState('');
  // 同名カードの画像（自分自身を含む。同じ画像は1つにまとめる）
  const variants = useMemo(() => {
    const seen = new Set<string>();
    const out: { key: string; label: string }[] = [];
    for (const c of [card, ...cards.filter((c) => c.name === card.name && c.id !== card.id)]) {
      if (!c.imageRef || seen.has(c.imageRef)) continue;
      seen.add(c.imageRef);
      out.push({ key: c.imageRef, label: [c.rarity, c.set?.replace(/^公式 /, '')].filter(Boolean).join(' ') || c.id.replace(/^dm:/, '') });
    }
    return out;
  }, [cards, card]);
  const art = look?.art;
  // 他のカードの公式画像から選ぶ
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    const t = q.trim();
    if (!t) return [];
    const seen = new Set(variants.map((v) => v.key));
    return cards.filter((c) => c.imageRef && c.name.includes(t) && !seen.has(c.imageRef) && (seen.add(c.imageRef), true)).slice(0, 24);
  }, [cards, q, variants]);
  const borrowed = art && !variants.some((v) => v.key === art) && !look?.uploads?.includes(art) ? art : undefined;
  const isOn = (key: string | undefined) => (key === card.imageRef ? !art || art === key : art === key);
  return (
    <div className="look-editor" data-testid="look-editor">
      <h3>見た目（この名前のカードすべてに反映）</h3>
      <div className="look-arts">
        {!card.imageRef && <ArtThumb label="標準" on={!art} onPick={() => setArt(card.name, undefined)} />}
        {variants.map((v) => (
          <ArtThumb key={v.key} imgKey={v.key} label={v.key === card.imageRef ? `標準 ${v.label}` : v.label} on={isOn(v.key)} onPick={() => setArt(card.name, v.key === card.imageRef ? undefined : v.key)} />
        ))}
        {(look?.uploads ?? []).map((k, i) => (
          <ArtThumb key={k} imgKey={k} label={`自分の画像${i + 1}`} on={art === k} onPick={() => setArt(card.name, k)} onDelete={() => void removeUpload(card.name, k)} />
        ))}
        {borrowed && <ArtThumb imgKey={borrowed} label="他のカードの絵" on onPick={() => {}} onDelete={() => setArt(card.name, undefined)} />}
        <label className="look-art add" title="自分の画像を追加（この端末に保存）">
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void addUpload(card.name, f).then(() => setErr(''), (x: Error) => setErr(x.message));
            }}
          />
          ＋
        </label>
      </div>
      {card.id.startsWith(OFFICIAL_PREFIX) && (
        <button
          disabled={!!fetching}
          onClick={() => {
            setFetching('検索中…');
            saveAllPrintsOf(card.name, (d, t) => setFetching(`取得中 ${d}/${t}`)).then(
              (n) => (setFetching(''), setErr(n ? '' : '新しいデザインはありませんでした')),
              (x: Error) => (setFetching(''), setErr(x.message)),
            );
          }}
        >
          {fetching || '公式の全デザインを取得'}
        </button>
      )}
      {err && <small className="ng">{err}</small>}
      <input className="look-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="他のカードの公式画像を使う（カード名で検索）" />
      {hits.length > 0 && (
        <div className="look-arts">
          {hits.map((c) => (
            <ArtThumb key={c.id} imgKey={c.imageRef} label={c.name} on={art === c.imageRef} onPick={() => setArt(card.name, c.imageRef)} />
          ))}
        </div>
      )}
      <div className="look-foils">
        <span className="muted small">キラ加工</span>
        {(Object.keys(FOIL_LABEL) as Foil[]).map((f) => (
          <button key={f} className={(look?.foil ?? 'none') === f ? 'on' : ''} onClick={() => setFoil(card.name, f)}>
            {FOIL_LABEL[f]}
          </button>
        ))}
      </div>
    </div>
  );
}
