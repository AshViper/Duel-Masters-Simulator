import type { ManualDiagnosis } from '../../core/cards/textParser';

// 手動の能力の「文のどこで読めなくなったか」を色分けして出す（未対応画面・カード詳細・公式検索で共用）

export function ManualDiag({ diag: d }: { diag: ManualDiagnosis }) {
  return (
    <>
      <div className="cov-text">
        <span className="cov-read">{d.readText}</span>
        <span className="cov-part">{d.partText}</span>
        <span className="cov-stuck">{d.stuckText}</span>
        <span className="cov-rest">{d.restText}</span>
      </div>
      <div className="cov-meta">
        <span className="cov-tag">{d.note ?? (d.stage === 'trigger' ? '誘発・常在効果の言い方で止まった' : '効果の本文で止まった')}</span>
        {d.unknown.length > 0 && <span className="cov-tag warn">辞書にない語：{d.unknown.join('・')}</span>}
      </div>
    </>
  );
}

export function ManualLegend() {
  return (
    <p className="muted small cov-legend">
      <span className="cov-read">読めた部分</span> <span className="cov-part">止まった文の読めた所</span> <span className="cov-stuck">読めなくなった所</span> <span className="cov-rest">未確認（後ろの文）</span>
    </p>
  );
}
