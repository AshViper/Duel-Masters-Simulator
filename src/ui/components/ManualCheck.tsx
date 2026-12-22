import { useEffect, useState } from 'react';
import type { CardDefinition } from '../../core/cards/types';
import type { OfficialCardDetail, OfficialSearchResult } from '../../server/dmOfficial';
import { officialCardId, convertOfficialCard } from '../../core/cards/officialConvert';
import { useApp } from '../../store/appStore';
import { api } from '../officialApi';
import { manualLines } from './CardDetail';

// 公式の検索結果のうち、対戦中に手動操作が必要になるカードを保存前に調べる

export type ManualInfo = { card?: CardDefinition; lines: string[] }; // card は覚えていた「自動」には無い
const CHECK_KEY = 'dm-sim:official-check-manual';

export function manualInfo(card: CardDefinition): Required<ManualInfo> {
  return { card, lines: manualLines(card) };
}

// 一度「自動」と分かったカードは次から取得せずに飛ばす（手動のカードは読み取りが良くなり得るので毎回調べる）
const AUTO_KEY = 'dm-sim:official-auto';
const loadAuto = () => new Set<string>(JSON.parse(localStorage.getItem(AUTO_KEY) ?? '[]'));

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
      const auto = loadAuto();
      for (const c of result.cards) {
        try {
          const saved = useApp.getState().registry[officialCardId(c.id)];
          // 保存済みは手元の定義で調べる（通信しないので覚えた結果より優先）
          if (!saved && auto.has(c.id)) {
            setManual((m) => ({ ...m, [c.id]: { lines: [] } }));
          } else {
            const card = saved ?? convertOfficialCard(await api<OfficialCardDetail>(`/dm-api/detail?id=${encodeURIComponent(c.id)}`));
            if (stop) return;
            const info = manualInfo(card);
            setManual((m) => ({ ...m, [c.id]: info }));
            if (!saved && info.lines.length === 0) localStorage.setItem(AUTO_KEY, JSON.stringify([...auto.add(c.id)]));
          }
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
      {info.card?.support === 'manual' ? '手動' : '一部手動'}
    </span>
  );
}
