import { useMemo, useState } from 'react';
import { ABILITY_EXAMPLES, buildCustomCard, canTwin, CUSTOM_PREFIX, customManualLines, hasPower, type CustomDraft } from '../../core/cards/customCard';
import { CARD_TYPES, CARD_TYPE_LABEL, CIV_LABEL, CIVILIZATIONS, SUPPORT_LABEL, type CardDefinition, type CardType, type Civilization } from '../../core/cards/types';
import { uid, useApp } from '../../store/appStore';
import { Modal } from './CardDetail';
import { CardView, CIV_COLOR } from './CardView';

const COLORS = CIVILIZATIONS.filter((c) => c !== 'zero');

/** 絵を長辺 480px の JPEG にする（カード定義に入れて持ち運ぶので小さくする） */
async function shrinkImage(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 480 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

/** 枠の画像をカードの比率（63:88）にそろえる。透明な所が無い画像は、絵の窓をくり抜く */
async function frameImage(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = 504;
  canvas.height = 704;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const alpha = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  if (!alpha.some((v, i) => i % 4 === 3 && v < 250)) ctx.clearRect(canvas.width * 0.06, canvas.height * 0.15, canvas.width * 0.88, canvas.height * 0.46);
  return canvas.toDataURL('image/webp', 0.85);
}

/** 完成したカード画像：まわりの白（か透明）の余白を切り落とし、角を丸くする */
async function cardImage(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const src = document.createElement('canvas');
  src.width = img.width;
  src.height = img.height;
  const sctx = src.getContext('2d')!;
  sctx.drawImage(img, 0, 0);
  const { data } = sctx.getImageData(0, 0, img.width, img.height);
  const rows = new Array<number>(img.height).fill(0);
  const cols = new Array<number>(img.width).fill(0);
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      if (data[i + 3] > 20 && Math.min(data[i], data[i + 1], data[i + 2]) < 225) (rows[y]++, cols[x]++);
    }
  }
  // 影や点の汚れは数が少ないので、3割以上が埋まっている行・列だけをカードとみなす
  const range = (counts: number[], size: number) => {
    const from = counts.findIndex((c) => c > size * 0.3);
    let to = counts.length - 1;
    while (to > 0 && counts[to] <= size * 0.3) to--;
    return from < 0 ? [0, counts.length] : [from, to + 1 - from];
  };
  const [x, w] = range(cols, img.height);
  const [y, h] = range(rows, img.width);
  const canvas = document.createElement('canvas');
  canvas.width = 630;
  canvas.height = 880;
  const ctx = canvas.getContext('2d')!;
  ctx.roundRect(0, 0, canvas.width, canvas.height, canvas.width * 0.05);
  ctx.clip();
  ctx.drawImage(src, x, y, w, h, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.9);
}

function draftOf(card: CardDefinition | undefined): CustomDraft {
  if (!card) return { name: '', cost: 3, civilizations: ['fire'], type: 'creature', races: '', power: 3000, text: '' };
  return {
    name: card.name,
    cost: card.cost,
    civilizations: card.civilizations.filter((c) => c !== 'zero'),
    type: card.type,
    races: card.races.join('/'),
    power: card.power ?? 3000,
    text: card.text,
    imageUrl: card.imageUrl,
    frame: card.frame,
    ornament: card.ornament,
    frameUrl: card.frameUrl,
    ...(card.twin ? { twin: { name: plainSpellName(card), cost: card.twin.cost, civilizations: card.twin.civilizations.filter((c) => c !== 'zero'), text: card.twin.text, imageUrl: card.twin.imageUrl } } : {}),
  };
}

function CivToggles({ value, onChange }: { value: Civilization[]; onChange: (v: Civilization[]) => void }) {
  return (
    <div className="civ-toggles">
      {COLORS.map((c) => (
        <button key={c} className={'civ-btn' + (value.includes(c) ? ' on' : '')} style={{ '--c': CIV_COLOR[c] } as React.CSSProperties} onClick={() => onChange(COLORS.filter((x) => (x === c ? !value.includes(c) : value.includes(x))))}>
          {CIV_LABEL[c]}
        </button>
      ))}
    </div>
  );
}

/** 能力の文の末尾に例文を足すボタン（畳んでおく） */
function Examples({ lines, text, onChange }: { lines: string[]; text: string; onChange: (v: string) => void }) {
  return (
    <details>
      <summary>例文から追加</summary>
      <div className="card-editor-examples">
        {lines.map((line) => (
          <button key={line} className="tiny" onClick={() => onChange(text.trim() ? `${text.replace(/\n+$/, '')}\n${line}` : line)}>
            ＋{line}
          </button>
        ))}
      </div>
    </details>
  );
}

const FRAMES = [
  [undefined, '全面絵'],
  ['standard', '通常'],
  ['gold', '豪華'],
  ['image', '自分の画像'],
  ['whole', '完成画像'],
] as const;

/** 以前の版が呪文の名前に付けた「（呪文）」と、区別用の見えない文字を外す */
const plainSpellName = (card: CardDefinition) => (card.twin!.name === `${card.name}（呪文）` ? card.name : card.twin!.name.replace('\u200b', ''));

const toCost = (v: string) => Math.max(0, Math.floor(Number(v)) || 0);

/** 入力中は空欄のままにできる数値の入力欄。欄から離れると今の値（空なら 0）を出す */
function NumberInput({ value, onChange, ...props }: { value: number; onChange: (v: number) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const [typed, setTyped] = useState<string | null>(null);
  return <input {...props} type="number" min={0} value={typed ?? value} onChange={(e) => (setTyped(e.target.value), onChange(toCost(e.target.value)))} onBlur={() => setTyped(null)} />;
}

/** オリジナルカードを作る・直す画面。card があればそのカードを直す */
export function CardEditor({ card, onClose, onSaved }: { card?: CardDefinition; onClose: () => void; onSaved: (c: CardDefinition) => void }) {
  const [id] = useState(() => card?.id ?? CUSTOM_PREFIX + uid());
  const [d, setD] = useState(() => draftOf(card));
  const [err, setErr] = useState('');
  const importCards = useApp((s) => s.importCards);
  const patch = (p: Partial<CustomDraft>) => setD((cur) => ({ ...cur, ...p }));
  const preview = useMemo(() => buildCustomCard(d, id), [d, id]);
  const manual = useMemo(() => customManualLines(preview), [preview]);
  const examples = ABILITY_EXAMPLES[d.type === 'spell' || d.type === 'evolution' ? d.type : 'creature'];

  // 外側のクリックや × で、入力した内容が黙って消えないようにする
  const close = () => {
    if (JSON.stringify(d) === JSON.stringify(draftOf(card)) || confirm('入力した内容を捨てて閉じますか？')) onClose();
  };

  const save = async () => {
    if (!preview.name) return setErr('カード名を入れてください');
    if (preview.twin && !d.twin?.name.trim()) return setErr('呪文の名前を入れてください');
    try {
      await importCards([preview]);
      onSaved(preview);
    } catch (e) {
      setErr(`保存できませんでした: ${(e as Error).message}`);
    }
  };

  return (
    <Modal wide onClose={close}>
      <div className="card-editor" data-testid="card-editor">
        <div className="card-editor-form">
          <h2>{card ? 'オリジナルカードを編集' : 'オリジナルカードを作る'}</h2>
          <section>
            <h3>① カードの枠</h3>
            <div className="card-editor-frames" role="group" aria-label="カードの枠" data-testid="ce-frame">
              {FRAMES.map(([frame, label]) => (
                <button key={label} className={d.frame === frame ? 'on' : ''} aria-pressed={d.frame === frame} onClick={() => patch({ frame })} data-testid={`ce-frame-${frame ?? 'full'}`}>
                  <CardView card={{ ...preview, frame, frameUrl: d.frameUrl }} size="sm" />
                  {label}
                </button>
              ))}
            </div>
            {d.frame !== 'whole' && (
              <>
                <h3>装飾（枠の上に重ねる）</h3>
                <div className="card-editor-frames" role="group" aria-label="カードの装飾" data-testid="ce-ornament">
                  {([[undefined, 'なし'], ['thorn', '闇の棘']] as const).map(([ornament, label]) => (
                    <button key={label} className={d.ornament === ornament ? 'on' : ''} aria-pressed={d.ornament === ornament} onClick={() => patch({ ornament })} data-testid={`ce-ornament-${ornament ?? 'none'}`}>
                      <CardView card={{ ...preview, ornament, frameUrl: d.frameUrl }} size="sm" />
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
            {d.frame === 'image' && (
              <label>
                枠の画像（縦長 63:88。透明な所が無い画像は、絵の窓を自動でくり抜きます）
                <input
                  type="file"
                  accept="image/*"
                  data-testid="ce-frame-file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void frameImage(f).then((frameUrl) => (patch({ frameUrl }), setErr('')), () => setErr('画像を読み込めませんでした'));
                  }}
                />
              </label>
            )}
          </section>
          <section>
            <h3>② {CARD_TYPE_LABEL[d.type]}の面</h3>
            <label>
              種類
              <select value={d.type} onChange={(e) => patch({ type: e.target.value as CardType })} data-testid="ce-type">
                {CARD_TYPES.map((t) => (
                  <option key={t} value={t}>{CARD_TYPE_LABEL[t]}</option>
                ))}
              </select>
            </label>
            <label>
              カード名
              <input value={d.name} onChange={(e) => patch({ name: e.target.value })} data-testid="ce-name" />
            </label>
            <div>
              文明（複数選ぶと多色、選ばないと無色）
              <CivToggles value={d.civilizations} onChange={(civilizations) => patch({ civilizations })} />
            </div>
            <div className="row">
              <label>
                コスト
                <NumberInput className="num" max={99} value={d.cost} onChange={(cost) => patch({ cost })} data-testid="ce-cost" />
              </label>
              {hasPower(d.type) && (
                <label>
                  パワー
                  <NumberInput step={500} value={d.power} onChange={(power) => patch({ power })} data-testid="ce-power" />
                </label>
              )}
            </div>
            <label>
              種族（「/」で区切る）
              <input value={d.races} onChange={(e) => patch({ races: e.target.value })} />
            </label>
            <label>
              能力（1行に1つ。公式カードと同じ書き方なら自動で処理します）
              <textarea rows={6} value={d.text} onChange={(e) => patch({ text: e.target.value })} data-testid="ce-text" />
            </label>
            <Examples lines={examples} text={d.text} onChange={(text) => patch({ text })} />
            <label>
              {d.frame === 'whole' ? 'カード画像（まわりの白い余白は自動で切り抜きます。上の名前・能力は対戦の処理に使います）' : '絵（省略できます）'}
              <input
                type="file"
                accept="image/*"
                data-testid="ce-image"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) void (d.frame === 'whole' ? cardImage : shrinkImage)(f).then((imageUrl) => (patch({ imageUrl }), setErr('')), () => setErr('画像を読み込めませんでした'));
                }}
              />
            </label>
            {d.imageUrl && <button className="tiny" onClick={() => patch({ imageUrl: undefined })}>絵を外す</button>}
          </section>
          {canTwin(d.type) && (
            <section>
              <h3>③ 呪文の面（ツインパクト）</h3>
              <label className="card-editor-check">
                <input type="checkbox" checked={!!d.twin} onChange={(e) => patch({ twin: e.target.checked ? { name: '', cost: 2, civilizations: d.civilizations, text: '' } : undefined })} data-testid="ce-twin" />
                ツインパクト（呪文の面を付ける）
              </label>
              {d.twin && (
                <>
                  <div className="row">
                    <label>
                      呪文の名前
                      <input value={d.twin.name} onChange={(e) => patch({ twin: { ...d.twin!, name: e.target.value } })} data-testid="ce-twin-name" />
                    </label>
                    <label>
                      呪文のコスト
                      <NumberInput className="num" max={99} value={d.twin.cost} onChange={(cost) => patch({ twin: { ...d.twin!, cost } })} />
                    </label>
                  </div>
                  <div>
                    呪文の文明
                    <CivToggles value={d.twin.civilizations} onChange={(civilizations) => patch({ twin: { ...d.twin!, civilizations } })} />
                  </div>
                  <label>
                    呪文の能力
                    <textarea rows={4} value={d.twin.text} onChange={(e) => patch({ twin: { ...d.twin!, text: e.target.value } })} data-testid="ce-twin-text" />
                  </label>
                  <Examples lines={ABILITY_EXAMPLES.spell} text={d.twin.text} onChange={(text) => patch({ twin: { ...d.twin!, text } })} />
                  {d.frame !== 'whole' && (
                    <>
                      <label>
                        呪文側の絵（省略できます。区切りの下に出ます）
                        <input
                          type="file"
                          accept="image/*"
                          data-testid="ce-twin-image"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) void shrinkImage(f).then((imageUrl) => (setD((cur) => (cur.twin ? { ...cur, twin: { ...cur.twin, imageUrl } } : cur)), setErr('')), () => setErr('画像を読み込めませんでした'));
                          }}
                        />
                      </label>
                      {d.twin.imageUrl && <button className="tiny" onClick={() => patch({ twin: { ...d.twin!, imageUrl: undefined } })}>呪文側の絵を外す</button>}
                    </>
                  )}
                </>
              )}
            </section>
          )}
        </div>
        <div className="card-editor-preview">
          <CardView card={preview} size="lg" />
          <div className="card-editor-status">
            {(d.text.trim() || d.twin?.text.trim()) && <div className={`support-${preview.support}`} data-testid="ce-support">{SUPPORT_LABEL[preview.support]}</div>}
            {manual.length > 0 && (
              <div className="detail-manual">
                <p className="small">次の行は読み取れないので、対戦中に手動で処理します。</p>
                <ul>{manual.map((l, i) => <li key={i}>{l}</li>)}</ul>
              </div>
            )}
            {err && <p className="ng small">{err}</p>}
            <div className="row">
              <button onClick={close}>やめる</button>
              <button className="primary" onClick={() => void save()} data-testid="ce-save">保存</button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
