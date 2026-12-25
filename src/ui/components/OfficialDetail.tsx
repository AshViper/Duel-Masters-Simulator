import { useEffect, useState } from 'react';
import { convertOfficialCard, officialCardId } from '../../core/cards/officialConvert';
import type { OfficialCardDetail } from '../../server/dmOfficial';
import { useApp } from '../../store/appStore';
import { saveOfficialCard } from '../../store/officialCards';
import { api } from '../officialApi';
import { ManualLines, manualLines, Modal } from './CardDetail';
import { groupManualLines, ManualCopyButton, manualOf } from './ManualCopy';

function ManualNotice({ detail }: { detail: OfficialCardDetail }) {
  const card = convertOfficialCard(detail);
  const lines = manualLines(card);
  if (lines.length === 0) return <p className="ok small" data-testid="official-manual">✓ すべて自動で処理できます</p>;
  return (
    <div className="manual-notice" data-testid="official-manual">
      <b>⚠ 対戦中に手動操作が必要な能力（{lines.length}）</b>
      <ManualLines card={card} />
      <ManualCopyButton groups={groupManualLines([{ card, value: manualOf(card) }])} />
    </div>
  );
}

/** 公式カードの詳細（保存していないカードも見られる） */
export function OfficialDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const [detail, setDetail] = useState<OfficialCardDetail | null>(null);
  const [error, setError] = useState('');
  const saved = useApp((st) => !!st.registry[officialCardId(id)]);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setDetail(null);
    api<OfficialCardDetail>(`/dm-api/detail?id=${encodeURIComponent(id)}`)
      .then(setDetail)
      .catch((e: Error) => setError(e.message));
  }, [id]);
  const rows = (f: OfficialCardDetail['faces'][number]) =>
    [
      ['カードの種類', f.type],
      ['文明', f.civilization],
      ['コスト', f.cost],
      ['パワー', f.power],
      ['種族', f.race],
      ['レアリティ', f.rarity],
      ['マナ', f.mana],
      ['イラストレーター', f.illustrator],
    ].filter(([, v]) => v);
  return (
    <Modal onClose={onClose} wide>
      {error && <p className="ng">{error}</p>}
      {!detail && !error && <p className="muted">読み込み中…</p>}
      {detail && (
        <div className="official-detail" data-testid="official-detail">
          <div className="official-detail-img">
            {detail.faces[0]?.imageUrl && <img src={detail.faces[0].imageUrl} alt={detail.faces[0].name} referrerPolicy="no-referrer" />}
          </div>
          <div className="detail-info">
            <ManualNotice detail={detail} />
            {detail.faces.map((f, i) => (
              <section key={i} className="official-face">
                <h2>
                  {f.name} <span className="muted small">{f.packName}</span>
                </h2>
                <table>
                  <tbody>
                    {rows(f).map(([k, v]) => (
                      <tr key={k}>
                        <th>{k}</th>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {f.abilities.length > 0 && (
                  <ul className="detail-text abilities">
                    {f.abilities.map((a, k) => <li key={k}>{a}</li>)}
                  </ul>
                )}
                {f.flavor && <p className="flavor">{f.flavor}</p>}
              </section>
            ))}
            <div className="row">
              <button
                className="primary"
                disabled={saved || saving}
                data-testid="official-save"
                onClick={() => {
                  setSaving(true);
                  saveOfficialCard(id)
                    .catch((e: Error) => setError(e.message))
                    .finally(() => setSaving(false));
                }}
              >
                {saved ? '保存済み（デッキ構築・対戦で使えます）' : saving ? '保存中…' : '保存してデッキ構築・対戦で使う'}
              </button>
              <a className="btn" href={detail.detailUrl} target="_blank" rel="noreferrer">公式サイトで見る</a>
              {detail.productUrl && <a className="btn" href={detail.productUrl} target="_blank" rel="noreferrer">収録商品</a>}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
