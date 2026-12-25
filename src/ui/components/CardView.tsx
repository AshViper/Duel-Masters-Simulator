import { useContext, useState, type CSSProperties, type DragEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { CUSTOM_PREFIX } from '../../core/cards/customCard';
import { needsManual, CARD_TYPE_LABEL, CIV_LABEL, type CardDefinition, type Civilization } from '../../core/cards/types';
import { useCachedImage } from '../../db/imageCache';
import { LookOwnerContext, useCardLooks } from '../cardLooks';
import { useCutoutImage } from '../cutoutImage';

export const CIV_COLOR: Record<Civilization, string> = {
  light: '#fee900',
  water: '#00bffe',
  darkness: '#c5b8cc',
  fire: '#ff0000',
  nature: '#00e526',
  zero: '#ffffff',
};

export function civGradient(civs: Civilization[]): string {
  if (civs.length === 0) return CIV_COLOR.zero;
  if (civs.length === 1) return CIV_COLOR[civs[0]];
  const step = 100 / civs.length;
  return `linear-gradient(135deg, ${civs.map((c, i) => `${CIV_COLOR[c]} ${i * step}%, ${CIV_COLOR[c]} ${(i + 1) * step}%`).join(', ')})`;
}

/** xs: マナ・シールド / sm: 一覧 / fd: バトルゾーン / hd: 手札 / md・lg: 詳細 */
export type CardSize = 'xs' | 'sm' | 'fd' | 'hd' | 'md' | 'lg';

interface Props {
  card?: CardDefinition;
  faceDown?: boolean;
  tapped?: boolean;
  size?: CardSize;
  power?: number;
  /** 常在効果込みのコスト（元と違えば色付きで表示） */
  cost?: number;
  selected?: boolean;
  highlight?: 'target' | 'attacker' | 'playable' | 'ready' | 'source' | null;
  badge?: ReactNode;
  onClick?: (e: MouseEvent) => void;
  onContextMenu?: (e: MouseEvent) => void;
  onDoubleClick?: (e: MouseEvent) => void;
  onHover?: (on: boolean) => void;
  draggable?: boolean;
  onDragStart?: (e: DragEvent) => void;
  title?: string;
  testId?: string;
  /** 封印などで無視されているカードを薄く表示する */
  dimmed?: boolean;
  /** 盤面のドラッグ操作（ポインターで掴む） */
  onPointerDown?: (e: PointerEvent) => void;
  /** ドラッグの落とし先として使う時のキー（data-drop） */
  dropId?: string;
  /** 追加のクラス */
  className?: string;
  /** 効果で得た・失った能力（盤面で小さな札にして見せる）。bad は不利な能力 */
  chips?: { label: string; bad?: boolean }[];
}

/** 枠の能力欄に薄く入れる文明の紋章（このアプリ独自の図案） */
const EMBLEM: Record<Civilization, string> = {
  light: 'M50 4 59 34 82 18 66 41 96 50 66 59 82 82 59 66 50 96 41 66 18 82 34 59 4 50 34 41 18 18 41 34Z',
  water: 'M50 6C68 34 80 48 80 64a30 30 0 0 1-60 0C20 48 32 34 50 6Z',
  darkness: 'M64 8a44 44 0 1 0 28 64A36 36 0 0 1 64 8Z',
  fire: 'M52 4c4 22 30 32 30 58a32 32 0 0 1-64 0c0-14 8-24 16-30 0 10 4 16 10 18C38 34 46 16 52 4Z',
  nature: 'M88 12C40 10 14 34 18 68L8 90l8 4 10-20c36 8 62-18 62-62ZM30 68c10-22 24-34 40-42-12 14-24 26-40 42Z',
  zero: 'M50 6 88 28v44L50 94 12 72V28Zm0 20L30 38v24l20 12 20-12V38Z',
};

/** 文明の色を順に等分した塗り。conic は丸（コスト・マナ）、それ以外は帯 */
function civSplit(civs: Civilization[], kind: 'conic' | '90deg' | '115deg'): string {
  const colors = (civs.length ? civs : (['zero'] as const)).map((c) => CIV_COLOR[c]);
  const step = 100 / colors.length;
  const stops = colors.map((c, i) => `${c} ${i * step}% ${(i + 1) * step}%`).join(', ');
  return kind === 'conic' ? `conic-gradient(${stops})` : `linear-gradient(${kind}, ${stops})`;
}

/** 能力欄：全文が欄に収まるまで文字を小さくする（大きさは枠の幅比なので、表示サイズが変わっても崩れない） */
function OricaText({ className, text }: { className: string; text: string }) {
  const fit = (el: HTMLDivElement | null) => {
    if (!el) return;
    const shrink = () => {
      el.style.fontSize = '';
      for (let s = 3.1; s >= 2.2 && el.scrollHeight > el.clientHeight; s -= 0.2) el.style.fontSize = `${s}cqw`;
    };
    shrink();
    // フォントが後から読み込まれると行数が変わる
    void document.fonts?.ready.then(shrink);
  };
  return <div className={className} ref={fit}>{text.split('\n').map((l) => `■${l}`).join('\n')}</div>;
}

/** オリジナルカードの枠：太い黒縁、絵は全面、文明の色で分けた丸と帯 */
function OricaFace({ card, size, power, cost }: { card: CardDefinition; size: CardSize; power?: number; cost?: number }) {
  const detail = size === 'md' || size === 'lg';
  const shownPower = power ?? card.power;
  const twin = card.twin;
  // ツインパクトは、マナの丸だけ両面の文明の色にする（ほかは各面の色）
  const civs = [...new Set([...card.civilizations, ...(twin?.civilizations ?? [])])];
  const powered = shownPower !== undefined;
  const rotated = card.type === 'field' && card.frame !== 'image';
  const deco = card.ornament && <div className={`orica-deco deco-${card.ornament}`} />;
  const body = (
    <>
      <div className="orica-art">{card.imageUrl && <img src={card.imageUrl} alt="" draggable={false} />}</div>
      {twin?.imageUrl && (
        <div className="orica-art-spell">
          <img src={twin.imageUrl} alt="" draggable={false} />
        </div>
      )}
      {card.frame === 'image' ? card.frameUrl && <img className="orica-frame" src={card.frameUrl} alt="" draggable={false} /> : card.frame && <div className="orica-frame" />}
      {/* 横向きの面は回転で重なり順が閉じるので、装飾も中に入れて文字を上にする */}
      {rotated && deco}
      <div className="orica-name">{card.name}</div>
      {detail && card.races.length > 0 && <div className="orica-race">{card.races.join(' / ')}</div>}
      {twin && (
        <>
          <svg className="orica-base" viewBox="0 0 378 528" aria-hidden>
            <path d="M16 331 362 245V261L16 347ZM362 448V460L172 508H126Z" fill="#141414" />
          </svg>
          <span className="orica-cost twin-cost" style={{ background: civSplit(twin.civilizations, 'conic') }}>{twin.cost}</span>
          <div className="orica-name twin-name">{twin.name}</div>
          <div className="orica-type twin-type" style={{ background: civSplit(twin.civilizations, '115deg') }}>呪文</div>
          {detail && twin.text && <OricaText className="orica-text twin-text" text={twin.text} />}
        </>
      )}
      <span className={'orica-cost' + (cost !== undefined && cost !== card.cost ? (cost < card.cost ? ' down' : ' up') : '')}>{cost ?? card.cost}</span>
      <div className="orica-type">
        {card.typeLabel ?? CARD_TYPE_LABEL[card.type]}
      </div>
      {detail && card.text && <OricaText className="orica-text" text={card.text} />}
    </>
  );
  return (
    <div className={'orica-face' + (twin ? ' twin' : '') + (twin?.imageUrl ? ' split' : '') + ` type-${card.type}` + (powered ? '' : ' no-power') + (card.frame ? ` frame-${card.frame}` : '') + (card.ornament ? ' decorated' : '')} style={{ '--pie': civSplit(card.civilizations, 'conic'), '--band': civSplit(card.civilizations, '90deg'), '--pill': civSplit(card.civilizations, '115deg') } as CSSProperties}>
      {/* フィールドは公式と同じ横向き（自分の画像の枠は文字の位置を変えないので縦のまま） */}
      {rotated ? <div className="orica-rot">{body}</div> : body}
      <svg className="orica-base" viewBox="0 0 378 528" aria-hidden>
        {/* パワーのないカード（呪文など）は、左下の段差がない */}
        <path d={powered ? 'M0 477H106L125 508H378V528H0Z' : 'M0 508H378V528H0Z'} fill="#141414" />
        <circle cx="189" cy="497" r="29" fill="#141414" />
      </svg>
      <div className="orica-line" />
      {!rotated && deco}
      <span className="orica-mana" style={{ background: civSplit(civs, 'conic') }}>1</span>
      {/* 多色のカードだけ、マナゾーンにタップして置く */}
      {civs.length > 1 && (
        <svg className="orica-base" viewBox="0 0 378 528" aria-hidden>
          <path id="orica-arc" d="M166 497a23 23 0 0 1 46 0" fill="none" />
          <text fill="#fff" fontSize="5.4" fontWeight="700">
            <textPath href="#orica-arc" startOffset="50%" textAnchor="middle">タップしてマナゾーンに置く</textPath>
          </text>
        </svg>
      )}
      {shownPower !== undefined && (
        <span className={'orica-power' + (power !== undefined && card.power !== undefined && power !== card.power ? (power > card.power ? ' up' : ' down') : '')}>{shownPower}</span>
      )}
      <span className="orica-kw">
        {card.keywords?.shieldTrigger && <span className="kw kw-st">S・T</span>}
        {card.keywords?.blocker && <span className="kw">B</span>}
        {needsManual(card) && <span className="kw kw-manual" title="手動処理が必要な効果を含みます">手</span>}

        {card.realWorld && <span className="kw kw-real" title="実物が必要な効果を含みます">実</span>}
      </span>
    </div>
  );
}

/** 選択中の印と、効果で得た能力の札 */
function Marks({ selected, chips }: { selected?: boolean; chips?: { label: string; bad?: boolean }[] }) {
  return (
    <>
      {selected && <span className="sel-check" aria-label="選択中">✓</span>}
      {chips && chips.length > 0 && (
        <span className="kw-chips" title={chips.map((c) => c.label).join(' / ')}>
          {chips.slice(0, 2).map((c) => (
            <span key={c.label} className={'kw-chip' + (c.bad ? ' bad' : '')}>{c.label}</span>
          ))}
          {chips.length > 2 && <span className="kw-chip more">+{chips.length - 2}</span>}
        </span>
      )}
    </>
  );
}

/** 画像がなくても読めるカード表示。文明ごとのアクセントカラー付き */
export function CardView({ card, faceDown, tapped, size = 'md', power, cost, selected, highlight, badge, onClick, onDoubleClick, onContextMenu, onHover, draggable, onDragStart, title, testId, dimmed, onPointerDown, dropId, className, chips }: Props) {
  const cls = ['card', `card-${size}`, className, tapped && 'tapped', dimmed && 'dimmed', selected && 'selected', highlight && `hl-${highlight}`, onClick && 'clickable'].filter(Boolean).join(' ');
  // 保存済みの画像（公式カードなど）。ブラウザ内の IndexedDB から読むので通信しない
  // カード名ごとに選んだイラスト・キラ加工（cardLooks.ts）
  // オンライン対戦の相手のカードは、相手が選んだ見た目で描く
  const owner = useContext(LookOwnerContext);
  const look = useCardLooks((s) => (faceDown || !card ? undefined : owner !== null && owner === s.remoteSeat ? s.remoteLooks?.[card.name] : s.looks[card.name]));
  const chosenImg = useCachedImage(faceDown ? undefined : look?.art);
  const ownImg = useCachedImage(faceDown ? undefined : card?.imageRef);
  // 選んだ画像が消えていたら本来の画像に戻す
  // 完成したカード画像で作ったオリジナルカードは、公式の画像と同じくそのまま表示する
  const rawImg = chosenImg ?? ownImg ?? (!faceDown && card?.frame === 'whole' ? card.imageUrl ?? null : null);
  // 最終禁断（5枚が十字に並んだカード）は、カードのない白い部分を透過して、四角い枠なしで描く
  const { url: cachedImg, cut: shaped } = useCutoutImage(rawImg, !faceDown && !!card?.typeLabel?.includes('最終禁断'));
  const foil = look?.foil && look.foil !== 'none' ? <span className={'foil-layer foil-' + look.foil} aria-hidden /> : null;
  // 横長の画像（D2フィールドなど）。詳細では横長の枠で描く（styles.css .landscape）
  const [wideUrl, setWideUrl] = useState<string | null>(null);
  const landscape = !!cachedImg && wideUrl === cachedImg;
  if (faceDown || !card) {
    return (
      <div className={cls + ' face-down'} onClick={onClick} onDoubleClick={onDoubleClick} onContextMenu={onContextMenu} onPointerDown={onPointerDown} data-drop={dropId} title={title} data-testid={testId}>
        <div className="card-back-mark">◆</div>
        <Marks selected={selected} />
        {badge}
      </div>
    );
  }
  const style = { '--civ': civGradient(card.civilizations), '--civ-solid': CIV_COLOR[card.civilizations[0] ?? 'zero'] } as CSSProperties;
  const shownPower = power ?? card.power;
  if (cachedImg) {
    const powerChanged = power !== undefined && card.power !== undefined && power !== card.power;
    const costChanged = cost !== undefined && cost !== card.cost;
    return (
      <div className={cls + ' has-image' + (shaped ? ' shaped' : '') + (landscape ? ' landscape' : '')} style={shaped ? ({ ...style, '--shape': `url("${cachedImg}")` } as CSSProperties) : style} onClick={onClick} onDoubleClick={onDoubleClick} onContextMenu={onContextMenu} onMouseEnter={onHover && (() => onHover(true))} onMouseLeave={onHover && (() => onHover(false))} draggable={draggable} onDragStart={onDragStart} onPointerDown={onPointerDown} data-drop={dropId} title={title ?? card.name} data-testid={testId}>
        <img className="card-full-img" src={cachedImg} alt={card.name} draggable={false} onLoad={(e) => setWideUrl(e.currentTarget.naturalWidth > e.currentTarget.naturalHeight ? cachedImg : null)} />
        {costChanged && <span className={'img-badge img-cost ' + (cost! < card.cost ? 'down' : 'up')}>{cost}</span>}
        {powerChanged && <span className={'img-badge img-power ' + (power! > card.power! ? 'up' : 'down')}>{power}</span>}
        {foil}
        {needsManual(card) && size !== 'xs' && <span className="img-badge img-manual" title="手動処理が必要な効果を含みます">手</span>}

        {card.realWorld && size !== 'xs' && <span className="img-badge img-real" title="実物が必要な効果を含みます">実</span>}
        <Marks selected={selected} chips={chips} />
        {badge}
      </div>
    );
  }
  if (card.id.startsWith(CUSTOM_PREFIX)) {
    return (
      <div className={cls + ' orica'} style={style} onClick={onClick} onDoubleClick={onDoubleClick} onContextMenu={onContextMenu} onMouseEnter={onHover && (() => onHover(true))} onMouseLeave={onHover && (() => onHover(false))} draggable={draggable} onDragStart={onDragStart} onPointerDown={onPointerDown} data-drop={dropId} title={title ?? card.name} data-testid={testId}>
        <OricaFace card={card} size={size} power={power} cost={cost} />
        {foil}
        <Marks selected={selected} chips={chips} />
        {badge}
      </div>
    );
  }
  return (
    <div className={cls} style={style} onClick={onClick} onDoubleClick={onDoubleClick} onContextMenu={onContextMenu} onMouseEnter={onHover && (() => onHover(true))} onMouseLeave={onHover && (() => onHover(false))} draggable={draggable} onDragStart={onDragStart} onPointerDown={onPointerDown} data-drop={dropId} title={title ?? card.name} data-testid={testId}>
      <div className={'card-frame' + (card.type === 'spell' ? ' is-spell' : '')}>
        <div className="card-head">
          <span className={'card-cost' + (cost !== undefined && cost !== card.cost ? (cost < card.cost ? ' down' : ' up') : '')}>{cost ?? card.cost}</span>
          <span className="card-name">{card.name}</span>
        </div>
        {card.imageUrl ? <img className="card-img" src={card.imageUrl} alt="" draggable={false} /> : <div className="card-art">{card.civilizations.map((c) => CIV_LABEL[c]).join('/')}</div>}
        {size !== 'xs' && (
          <>
            <div className="card-type">
              {card.typeLabel ?? CARD_TYPE_LABEL[card.type]}
              {(size === 'md' || size === 'lg') && card.races.length > 0 && ` / ${card.races.join('/')}`}
            </div>
            <div className="card-box">
              <svg className="card-emblem" viewBox="0 0 100 100" aria-hidden>
                <path d={EMBLEM[card.civilizations[0] ?? 'zero']} fillRule="evenodd" />
              </svg>
              {(size === 'md' || size === 'lg') && <div className="card-text">{card.text}</div>}
            </div>
          </>
        )}
        <div className="card-foot">
          {shownPower !== undefined && (
            <span className={'card-power' + (power !== undefined && card.power !== undefined && power !== card.power ? (power > card.power ? ' up' : ' down') : '')}>{shownPower}</span>
          )}
          <span className="card-mana" aria-hidden>1</span>
          {(card.keywords?.shieldTrigger || card.twin?.keywords?.shieldTrigger) && <span className="kw kw-st">S・T</span>}
          {card.twin && <span className="kw kw-twin" title={`ツインパクト：${card.twin.name}`}>T</span>}
          {card.keywords?.blocker && <span className="kw">B</span>}
          {needsManual(card) && <span className="kw kw-manual" title="手動処理が必要な効果を含みます">手</span>}

          {card.realWorld && <span className="kw kw-real" title="実物が必要な効果を含みます">実</span>}
        </div>
      </div>
      {foil}
      <Marks selected={selected} chips={chips} />
      {badge}
    </div>
  );
}
