/* Free walking along the hall: Bastet, the visitor's guide, and the camera. Runs on rAF and moves SVG nodes directly. */
import { WW, Z, ZW, spot, zx } from '../data/survey';

export type Act = 'wave' | 'hop' | 'write' | 'think';
export interface WalkerEls { world: SVGGElement; guide: SVGGElement; emote: SVGGElement; emoteText: SVGTextElement }

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Walker {
  hx = spot(0); hf = 1; cam = zx(0) + 180 - 200;
  target: number | null = null; hold = 0; auto = false; walking = false; zone = -1; idle = 0;
  private raf = 0; private last = 0; private els: WalkerEls | null = null;
  private emT = 0; private actT = 0;

  constructor(private onZone: (z: number) => void, private onIdle: () => void) {}

  attach(els: WalkerEls) { this.els = els; this.place(); }
  start() { this.last = performance.now(); const f = (now: number) => { this.frame(now); this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); }
  stop() { cancelAnimationFrame(this.raf); }
  reset() { this.hx = spot(0); this.hf = 1; this.target = null; this.zone = -1; this.cam = zx(0) + 180 - 200; }

  walkTo(x: number, auto = false) { this.target = Math.max(24, Math.min(WW - 24, x)); this.auto = auto; this.idle = 0; }
  goZone(i: number) { this.walkTo(spot(i), true); }
  setHold(d: number) { this.hold = d; if (d) { this.target = null; this.auto = false; } }

  private frame(now: number) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    let dir = 0;
    if (this.hold) dir = this.hold;
    else if (this.target != null) { const d = this.target - this.hx; if (Math.abs(d) > 3) dir = Math.sign(d); else { this.target = null; this.auto = false; } }
    const sp = this.auto ? 190 : 150;
    if (dir) {
      const st = dir * sp * dt;
      if (!this.hold && this.target != null && Math.abs(this.target - this.hx) <= Math.abs(st)) { this.hx = this.target; this.target = null; this.auto = false; }
      else this.hx = Math.max(24, Math.min(WW - 24, this.hx + st));
      this.hf = dir; this.idle = 0;
    } else this.idle += dt;
    this.walking = !!dir;
    /* camera: lead while walking, settle on the area when standing */
    const z = Math.max(0, Math.min(Z.length - 1, Math.floor(this.hx / ZW)));
    const want = (this.walking ? this.hx + this.hf * 70 : zx(z) + 180) - 200;
    this.cam += (want - this.cam) * Math.min(1, dt * (reduce() ? 20 : 3.2));
    this.cam = Math.max(-20, Math.min(WW - 380, this.cam));
    this.place();
    if (z !== this.zone) { this.zone = z; this.onZone(z); }
    if (this.idle > 9) { this.idle = -6; this.onIdle(); }
  }

  private place() {
    const e = this.els; if (!e) return;
    e.world.setAttribute('transform', `translate(${(-this.cam).toFixed(1)} 0)`);
    e.guide.setAttribute('transform', `translate(${this.hx.toFixed(1)} 344) scale(${0.86 * this.hf} .86)`); e.guide.classList.toggle('walk', this.walking);
    e.emote.setAttribute('transform', `translate(0 -146) scale(${this.hf} 1)`);
  }

  /** a speech-bubble icon over Bastet */
  emote(s: string, ms = 1600) {
    const e = this.els; if (!e) return;
    e.emoteText.textContent = s; e.emote.classList.remove('off');
    clearTimeout(this.emT); this.emT = window.setTimeout(() => e.emote.classList.add('off'), ms);
  }
  /** a short animation on Bastet */
  act(cls: Act, ms = 1400) {
    const g = this.els?.guide; if (!g || reduce()) return;
    g.classList.remove('wave', 'hop', 'write', 'think'); void g.getBBox(); g.classList.add(cls);
    clearTimeout(this.actT); this.actT = window.setTimeout(() => g.classList.remove(cls), ms);
  }
  talking(on: boolean) { this.els?.guide.classList.toggle('talk', on); }

  /** pointer position in world units */
  toWorld(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: q.x + this.cam, y: q.y };
  }
}
