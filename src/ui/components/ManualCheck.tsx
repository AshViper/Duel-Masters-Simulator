import { useEffect, useState } from 'react';
import type { CardDefinition } from '../../core/cards/types';
import type { OfficialCardDetail, OfficialSearchResult } from '../../server/dmOfficial';
import { officialCardId, convertOfficialCard } from '../../core/cards/officialConvert';
import { useApp } from '../../store/appStore';
import { api } from '../officialApi';
import { manualLines } from './CardDetail';

// 公式の検索結果のうち、対戦中に手動操作が必要になるカードを保存前に調べる

export type ManualInfo = { card: CardDefinition; lines: string[] };
const CHECK_KEY = 'dm-sim:official-check-manual';

export function manualInfo(card: CardDefinition): ManualInfo {
  return { card, lines: manualLines(card) };
}

/** 表示中のページを1枚ずつ調べる。詳細は中継が間隔をあけて取得し、しばらく覚えている */
export function useManualCheck(result: OfficialSearchResult | null) {
  const [check, setCheck] = useState(() => localStorage.getItem(CHECK_KEY) !== '0');
  const [manual, setManual] = useState<Record<string, ManualInfo>>({});
  const [checked, setChecked] = useState(0);
  useEffect(() => {
    setChecked(0);
    if (!check || !result) return;
    let stop = false;
    void (async () => {
      for (const c of result.cards) {
        try {
          const card = useApp.getState().registry[officialCardId(c.id)] ?? convertOfficialCard(await api<OfficialCardDetail>(`/dm-api/detail?id=${encodeURIComponent(c.id)}`));
          if (stop) return;
          setManual((m) => ({ ...m, [c.id]: manualInfo(card) }));
        } catch {
          // 取得できないカードは印なしのまま
        }
        if (stop) return;
        setChecked((n) => n + 1);
      }
    })();
    return () => {
      stop = true;
    };
  }, [check, result]);
  const toggleCheck = (on: boolean) => {
    setCheck(on);
    localStorage.setItem(CHECK_KEY, on ? '1' : '0');
  };
  return { check, toggleCheck, manual, checked };
}

export function ManualBadge({ info }: { info: ManualInfo }) {
  if (info.lines.length === 0) return <span className="manual-badge auto">自動</span>;
  return (
    <span className="manual-badge" title={info.lines.join('\n')}>
      {info.card.support === 'manual' ? '手動' : '一部手動'}
    </span>
  );
}
