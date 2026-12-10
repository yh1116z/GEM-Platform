import { EVENTS, Q, TYPES, cart } from '../data/survey';
import { GAL, ROWS, hm, mins, total, type LocalPlan } from '../game/plan';
import type { Journey, JourneyNode } from '../api/journey';
import type { Answers, Lang } from '../types';
import type { UiKey } from '../data/ui';

interface Props {
  a: Answers; lang: Lang; ui: (k: UiKey) => string; lab: (o: { en: string; ar: string }) => string;
  journey: Journey | null; local: LocalPlan; failed: string | null; profileJson: string;
  onRetry: () => void; onEdit: () => void; onAgain: () => void;
}
interface Row { time: string; name: string; sub?: string; walk?: string; cls?: string; loc?: boolean; mins?: number }

/** the planner's nested journey as a timed list: locations as headings, exhibits under them */
function journeyRows(j: Journey, a: Answers, lang: Lang): Row[] {
  const rows: Row[] = []; let t = mins(a.arrival) + (a.food === 'before' ? 50 : 0);
  const walkL = lang === 'ar' ? 'د مشي' : 'min walk';
  const visit = (n: JourneyNode, depth: number) => {
    if (n.type === 'artifact') {
      const w = n.navigation?.walking_time_minutes ?? 0; t += w;
      rows.push({ time: hm(t), name: n.name, sub: n.visit_reason, walk: w >= 1 ? `${Math.round(w)} ${walkL}` : undefined });
      t += n.estimated_duration_minutes;
    } else {
      rows.push({ time: '', name: n.name, loc: true, mins: depth === 0 ? n.estimated_duration_minutes : undefined });
      n.children.forEach(c => visit(c, depth + 1));
    }
  };
  j.journey_points.forEach(p => visit(p, 0));
  return rows;
}

export function Finale({ a, lang, ui, lab, journey, local, failed, profileJson, onRetry, onEdit, onAgain }: Props) {
  const ar = lang === 'ar';
  const ty = (TYPES[a.interests[0] ?? 'surprise'] ?? TYPES.surprise!)[ar ? 1 : 0];
  const tm = Q.time.find(x => x.v === a.time);
  const chips = [a.party === 'group' ? `${ui('group')} · ${total(a)}` : ui('solo'), tm && lab(tm), a.first === 'yes' ? (ar ? 'أول زيارة' : 'First visit') : (ar ? 'زيارة تانية' : 'Return visit'), a.wheel === 'yes' ? (ar ? 'بدون سلالم' : 'Step-free') : null].filter(Boolean) as string[];
  const evs = EVENTS.filter(e => a.events[e.id]?.plan);
  const extras: Row[] = journey ? [
    ...(a.food === 'before' ? [{ time: a.arrival, name: ar ? 'أكل قبل الزيارة' : 'Meal before the visit', sub: ar ? 'مطاعم المتحف' : 'Museum restaurants' }] : []),
    ...(a.food === 'mid' ? [{ time: hm(mins(a.arrival) + Math.round(journey.total_duration_minutes / 2)), name: ar ? 'بريك في الكافيه' : 'Café break', sub: ar ? 'في نص الزيارة' : 'Halfway through' }] : []),
    ...evs.map(e => ({ time: e.t, name: ar ? e.ar : e.en, sub: ar ? e.par : e.pen, cls: 'ev2' })),
    { time: hm(mins(a.arrival) + (a.food === 'before' ? 50 : 0) + journey.total_duration_minutes), name: ar ? 'محل الهدايا' : 'Gift shop', sub: ar ? 'في طريق الخروج' : 'On the way out' },
    ...(a.food === 'after' ? [{ time: hm(mins(a.arrival) + journey.total_duration_minutes + 15), name: ar ? 'أكل بعد الزيارة' : 'Meal after the visit', sub: ar ? 'مطاعم المتحف' : 'Museum restaurants' }] : []),
  ].sort((x, y) => mins(x.time) - mins(y.time)) : [];

  return (
    <section id="fin" className="show" aria-live="polite" dir={ar ? 'rtl' : 'ltr'}>
      <div className="paper unroll">
        <div className="cart hg" aria-label={a.name}>{cart(a.name)}</div>
        <h2>{ui('journey')}{a.name ? (ar ? '، ' : ', ') + a.name : ''}</h2>
        <div className="type">{journey?.title || ty}</div>
        <div className="chips">{chips.map(c => <span key={c}>{c}</span>)}</div>
        {local.stepFree && <p className="note">{ui('stepFree')}</p>}
        {journey?.planning.reasoning_summary && journey.planning.text_language === lang && <p className="summary">{journey.planning.reasoning_summary}</p>}
      </div>

      {failed && <div className="paper"><p className="note warn">{ui('planFail')}</p><button type="button" className="opt" onClick={onRetry}>{ui('retry')}</button></div>}

      <div className="paper">
        <h3>{ui('stops')}</h3>
        <ol className="route">
          {journey
            ? journeyRows(journey, a, lang).map((r, i) => r.loc
              ? <li key={i} className="loc"><span><b>{r.name}</b>{r.mins ? <small>{r.mins} {ui('minutes')}</small> : null}</span></li>
              : <li key={i}><time>{r.time}</time><span>{r.name}{r.walk && <span className="walkinfo"> · {r.walk}</span>}{r.sub && <small>{r.sub}</small>}</span></li>)
            : local.route.map((s, i) => <li key={i} className={s.cls || ''}><time>{s.time}</time><span>{ar ? s.ar : s.en}<small>{ar ? s.sar : s.sen}</small></span></li>)}
        </ol>
        {journey && <p className="sample">{ui('fromPlanner')}{journey.planning.total_walking_minutes != null ? ` · ${ui('walk')} ${Math.round(journey.planning.total_walking_minutes)} ${ui('minutes')}` : ''} · {ui('total')} {journey.total_duration_minutes} {ui('minutes')}</p>}
      </div>

      {journey && extras.length > 0 && (
        <div className="paper"><h3>{ar ? 'كمان في يومك' : 'Also on your day'}</h3>
          <ol className="route">{extras.map((r, i) => <li key={i} className={r.cls || ''}><time>{r.time}</time><span>{r.name}{r.sub && <small>{r.sub}</small>}</span></li>)}</ol>
        </div>
      )}

      {!journey && local.galleries.length > 0 && (
        <div className="paper"><h3>{ui('map')}</h3>
          <div className="map">
            <div className="hd">{ui('society')}</div><div className="hd">{ui('kingship')}</div><div className="hd">{ui('beliefs')}</div>
            {ROWS.flatMap((r, ri) => ['S', 'K', 'B'].map(c => { const id = GAL[c]![r]!; return <div key={c + r} className={`cell r${4 - ri} ${local.galleries.includes(id) ? 'lit' : ''}`}>{id}</div>; }))}
          </div>
        </div>
      )}

      <div className="paper"><h3>{ui('prof')}</h3><pre>{profileJson}</pre>
        <div className="row">
          <button type="button" className="opt" onClick={async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(profileJson); b.textContent = ui('copied'); } catch { /* no clipboard */ } }}>{ui('copy')}</button>
          <button type="button" className="opt" onClick={onEdit}>{ui('edit')}</button>
          <button type="button" className="opt go" onClick={onAgain}>{ui('again')}</button>
        </div>
        <p className="sample">{ui('sample')}</p>
      </div>
    </section>
  );
}
