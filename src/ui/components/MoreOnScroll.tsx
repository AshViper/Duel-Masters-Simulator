import { useEffect, useRef, useState, type ReactNode } from 'react';

const STEP = 120;

/**
 * 長いカード一覧を、下へスクロールした分だけ描く（数千枚を一度に描くとブラウザが固まるため）。
 * resetKey（検索条件など）が変わったら、先頭から描き直す。
 */
export function MoreOnScroll<T>({ items, resetKey, render }: { items: T[]; resetKey: unknown; render: (item: T) => ReactNode }) {
  const [state, setState] = useState({ key: resetKey, n: STEP });
  const n = state.key === resetKey ? state.n : STEP;
  const end = useRef<HTMLDivElement>(null);
  const more = n < items.length;
  useEffect(() => {
    if (!more || !end.current) return;
    // 見える少し手前で足して、スクロール中に途切れて見えないようにする
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setState({ key: resetKey, n: n + STEP }), { root: end.current.parentElement, rootMargin: '1200px 0px' });
    io.observe(end.current);
    return () => io.disconnect();
  }, [more, n, resetKey]);
  return (
    <>
      {items.slice(0, n).map(render)}
      {more && <div ref={end} style={{ gridColumn: '1 / -1', height: 1 }} />}
    </>
  );
}
