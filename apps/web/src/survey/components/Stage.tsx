import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { DRAW, bastet, room, type Ctx } from '../game/art';
import type { Walker } from '../game/engine';
import { Q, Z, zx } from '../data/survey';

interface Props {
  ctx: Ctx; walker: Walker;
  onProp: (f: string, v: string) => void; onGuide: () => void; onDial: (v: string) => void;
}

const CHARS = bastet();

/** the side-on museum hall; the walker moves the world and Bastet */
export function Stage({ ctx, walker, onProp, onGuide, onDial }: Props) {
  const svg = useRef<SVGSVGElement>(null), world = useRef<SVGGElement>(null), chars = useRef<SVGGElement>(null), zones = useRef<SVGGElement>(null);
  const markup = useMemo(() => Z.map((z, i) => room(i) + DRAW[z.id](zx(i), ctx)).join(''), [ctx]);
  const ptr = useRef({ walk: false, dial: false, dialV: null as string | null });

  useLayoutEffect(() => {
    const c = chars.current!;
    walker.attach({ world: world.current!, guide: c.querySelector('#bastet')!, emote: c.querySelector('#emote')!, emoteText: c.querySelector('#emoteT')! });
  }, [walker]);

  /* props glow when picked; the sundial shadow points at the chosen time */
  useLayoutEffect(() => {
    zones.current!.querySelectorAll<SVGGElement>('.prop').forEach(p => {
      const f = p.dataset.f!, v = p.dataset.v!, a = ctx.a;
      const on = f === 'interests' ? a.interests.includes(v) : f === 'event' ? ctx.ev === v : (a as unknown as Record<string, unknown>)[f] === v;
      p.classList.toggle('on', !!on); p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    setDial(ctx.a.time);
  });

  function setDial(v: string | null) {
    const sh = zones.current?.querySelector('#shadow'), ro = zones.current?.querySelector('#readout'); if (!sh || !ro) return;
    const k = Q.time.findIndex(x => x.v === v), cx = +sh.getAttribute('x1')!, cy = +sh.getAttribute('y1')!;
    const rx = +(sh.getAttribute('data-rx') ?? 92), ry = +(sh.getAttribute('data-ry') ?? 26);
    if (k < 0) { sh.setAttribute('x2', String(cx)); sh.setAttribute('y2', String(cy - ry)); ro.textContent = '?'; return; }
    const an = (-75 + 150 * (k + .5) / 4) * Math.PI / 180;
    sh.setAttribute('x2', String(cx + Math.sin(an) * rx)); sh.setAttribute('y2', String(cy - Math.cos(an) * ry));
    ro.textContent = ctx.lab(Q.time[k]!);
  }
  function dialPick(p: { x: number; y: number }) {
    const sh = zones.current!.querySelector('#shadow')!, cx = +sh.getAttribute('x1')!, cy = +sh.getAttribute('y1')!;
    const rx = +(sh.getAttribute('data-rx') ?? 92), ry = +(sh.getAttribute('data-ry') ?? 26);
    const an = Math.atan2(p.x - cx, (cy - p.y) * rx / ry) * 180 / Math.PI, k = Math.max(0, Math.min(3, Math.floor((an + 75) / 150 * 4)));
    const an2 = Math.max(-75, Math.min(75, an)) * Math.PI / 180;
    sh.setAttribute('x2', String(cx + Math.sin(an2) * rx)); sh.setAttribute('y2', String(cy - Math.cos(an2) * ry));
    zones.current!.querySelector('#readout')!.textContent = ctx.lab(Q.time[k]!);
    return Q.time[k]!.v;
  }

  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    const t = e.target as Element;
    if (t.closest('#bastet') || t.closest('.prop')) return;
    if (t.closest('#dial')) { ptr.current.dial = true; ptr.current.dialV = dialPick(walker.toWorld(svg.current!, e)); svg.current!.setPointerCapture(e.pointerId); return; }
    ptr.current.walk = true; walker.walkTo(walker.toWorld(svg.current!, e).x); svg.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (ptr.current.dial) ptr.current.dialV = dialPick(walker.toWorld(svg.current!, e));
    else if (ptr.current.walk) walker.walkTo(walker.toWorld(svg.current!, e).x);
  };
  const up = () => {
    if (ptr.current.dial) { ptr.current.dial = false; if (ptr.current.dialV) onDial(ptr.current.dialV); }
    ptr.current.walk = false;
  };
  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    const t = e.target as Element;
    if (t.closest('#bastet')) { onGuide(); return; }
    const p = t.closest<SVGGElement>('.prop'); if (!p) return;
    burst(p); onProp(p.dataset.f!, p.dataset.v!);
  };
  function burst(el: SVGGElement) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = el.getBBox(), m = world.current!.getCTM()!.inverse().multiply(el.getCTM()!);
    const cx = m.e + b.x * m.a + b.width * m.a / 2, cy = m.f + b.y * m.d + b.height * m.d / 3;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'burst');
    g.innerHTML = Array.from({ length: 8 }, (_, k) => { const an = k / 8 * Math.PI * 2; return `<circle cx="${cx}" cy="${cy}" r="4" fill="${k % 2 ? '#e0a526' : '#1f4fa0'}" style="--dx:${Math.cos(an) * 26}px;--dy:${Math.sin(an) * 26}px"/>`; }).join('');
    world.current!.appendChild(g); setTimeout(() => g.remove(), 700);
  }

  /* arrow keys walk */
  useEffect(() => {
    const kd = (e: KeyboardEvent) => { if ((e.target as Element).closest('input,textarea')) return; if (e.key === 'ArrowLeft') walker.setHold(-1); if (e.key === 'ArrowRight') walker.setHold(1); };
    const ku = (e: KeyboardEvent) => { if ((e.key === 'ArrowLeft' && walker.hold === -1) || (e.key === 'ArrowRight' && walker.hold === 1)) walker.setHold(0); };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  }, [walker]);

  const hold = (d: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.preventDefault(); walker.setHold(d); e.currentTarget.setPointerCapture?.(e.pointerId); },
    onPointerUp: () => { if (walker.hold === d) walker.setHold(0); },
    onPointerCancel: () => { if (walker.hold === d) walker.setHold(0); },
    onPointerLeave: () => { if (walker.hold === d) walker.setHold(0); },
  });

  return (
    <section className="stage">
      <svg ref={svg} viewBox="0 0 400 360" preserveAspectRatio="xMidYMax meet" aria-label="Museum hall"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd27a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></linearGradient>
          <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfac74" /><stop offset="1" stopColor="#9e7a48" /></linearGradient>
          <radialGradient id="torchg"><stop offset="0" stopColor="#ffb347" stopOpacity=".75" /><stop offset=".45" stopColor="#ff9a2e" stopOpacity=".25" /><stop offset="1" stopColor="#ff9a2e" stopOpacity="0" /></radialGradient>
          <linearGradient id="doorg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff8e6" /><stop offset="1" stopColor="#ffc766" /></linearGradient>
          <linearGradient id="spillg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ffcf70" stopOpacity=".45" /><stop offset="1" stopColor="#ffcf70" stopOpacity="0" /></linearGradient>
          <linearGradient id="warmg" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stopColor="#5a3a1c" stopOpacity=".05" /><stop offset="1" stopColor="#5a3a1c" stopOpacity=".3" /></linearGradient>
          <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fc3e0" /><stop offset=".55" stopColor="#cfe6ee" /><stop offset="1" stopColor="#f6e3bb" /></linearGradient>
          <radialGradient id="lightg"><stop offset="0" stopColor="#fffbe6" /><stop offset=".35" stopColor="#ffe48a" stopOpacity=".85" /><stop offset="1" stopColor="#ffd34d" stopOpacity="0" /></radialGradient>
          <linearGradient id="goldg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6cf6a" /><stop offset="1" stopColor="#d4951c" /></linearGradient>
        </defs>
        <g ref={world}>
          <g ref={zones} dangerouslySetInnerHTML={{ __html: markup }} />
          <g ref={chars} dangerouslySetInnerHTML={{ __html: CHARS }} />
        </g>
      </svg>
      <button className="arrow" id="goL" type="button" aria-label="Walk left" {...hold(-1)}>◀</button>
      <button className="arrow" id="goR" type="button" aria-label="Walk right" {...hold(1)}>▶</button>
    </section>
  );
}
