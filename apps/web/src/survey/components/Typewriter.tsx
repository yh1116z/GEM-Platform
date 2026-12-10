import { useEffect, useState } from 'react';

/** Bastet's line, typed out; tap to show it all */
export function Typewriter({ text, id, onTalking }: { text: string; id: number; onTalking: (on: boolean) => void }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) { setN(text.length); return; }
    setN(0); onTalking(true);
    let k = 0;
    const iv = setInterval(() => { k += 2; setN(k); if (k >= text.length) { clearInterval(iv); onTalking(false); } }, 22);
    return () => { clearInterval(iv); onTalking(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return <p id="line" aria-live="polite" onClick={() => { setN(text.length); onTalking(false); }}>{text.slice(0, Math.max(n, 0))}</p>;
}
