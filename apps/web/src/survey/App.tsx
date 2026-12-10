import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EVENTS, FACTS, Q, REACT, REQ, SAY, Z, ZI } from './data/survey';
import { TICKET } from './data/ticket';
import { UI, type UiKey } from './data/ui';
import { Walker } from './game/engine';
import type { Ctx } from './game/art';
import { breakAt, evClash, evOutside, hm, plan, profile } from './game/plan';
import { PlannerError, lastJourneyId, planJourney, buildRequest, rememberJourney, visitorId, type Journey } from './api/journey';
import { Stage } from './components/Stage';
import { Typewriter } from './components/Typewriter';
import { Finale } from './components/Finale';
import type { Answers, Lang, Opt, QuestionId, Txt, ZoneId } from './types';

const freshAnswers = (): Answers => ({
  name: TICKET.name, date: TICKET.date, arrival: TICKET.arrival, tickets: TICKET.tickets, party: TICKET.party,
  self: null, ages: {}, first: null, time: null, interests: [], wheel: null, food: null, pocket: null, events: {}, consent: true,
});
type Mode = 'zone' | 'talk' | 'papyrus' | 'building';
interface Btn { label: string; sub?: string; cls?: string; pressed?: boolean; disabled?: boolean; on: () => void }

interface Props {
  /** GEM Compass: takes over once the planner returns the journey (journey code, then the 3D journey) */
  onJourney?: (journey: Journey) => void;
}

export default function App({ onJourney }: Props = {}) {
  const [lang, setLang] = useState<Lang>(TICKET.lang);
  const [a, setA] = useState<Answers>(freshAnswers);
  const [zone, setZone] = useState(-1);
  const [mode, setMode] = useState<Mode>('zone');
  const [line, setLine] = useState({ text: '', id: 0 });
  const [ev, setEv] = useState<string | null>(null);
  const [seenEv, setSeenEv] = useState(false);
  const [built, setBuilt] = useState(false);
  const [journey, setJourney] = useState<Journey | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [showFin, setShowFin] = useState(false);

  /* helpers bound to the current language */
  const t = useCallback((x: Txt) => x[lang] ?? x.en, [lang]);
  const ui = useCallback((k: UiKey) => UI[lang][k] as string, [lang]);
  const lab = useCallback((op: { en: string; ar: string }) => lang === 'ar' ? op.ar : op.en, [lang]);
  const short = useCallback((op: Opt) => lang === 'ar' ? (op.sa || op.s || op.ar) : (op.s || op.en), [lang]);
  const isDoneWith = useCallback((id: ZoneId, x: Answers) => ({
    first: !!x.first, time: !!x.time, interests: x.interests.length > 0,
    wheel: !!x.wheel, food: !!x.food, pocket: !!x.pocket, events: seenEv, gate: true, desk: built,
  })[id], [seenEv, built]);
  const isDone = useCallback((id: ZoneId) => isDoneWith(id, a), [isDoneWith, a]);
  const missing = REQ.filter(id => !isDone(id));

  /* the latest state, for callbacks fired by the walker loop */
  const live = useRef({ a, lang, mode, zone, missing });
  live.current = { a, lang, mode, zone, missing };

  const say = useCallback((text: string) => setLine(l => ({ text, id: l.id + 1 })), []);

  const walker = useMemo(() => new Walker(z => setZone(z), () => idleRef.current()), []);
  const idleRef = useRef(() => {});
  const nudge = useRef(0);
  idleRef.current = () => {
    if (live.current.mode !== 'zone' || showFin) return;
    const zz = Z[live.current.zone]; if (!zz) return; nudge.current++;
    if (zz.q && !isDone(zz.id)) { walker.emote('?'); walker.act('think', 1400); }
    else { walker.emote(lang === 'ar' ? '←' : '→'); walker.act(nudge.current % 2 ? 'wave' : 'hop', 1200); }
  };
  useEffect(() => { walker.start(); return () => walker.stop(); }, [walker]);

  /* each area's opening line */
  const zoneLine = useCallback((id: ZoneId, x: Answers): string => {
    switch (id) {
      case 'gate': return SAY.gate[lang]({ name: x.name, date: lang === 'ar' ? TICKET.dateAr : TICKET.date, time: x.arrival, n: x.tickets });
      case 'events': return SAY.events[lang](lang === 'ar' ? TICKET.dateAr : TICKET.date);
      case 'desk': { const m = REQ.filter(r => !isDoneWith(r, x)); return m.length ? SAY.deskMissing[lang](m.map(r => t(Z[ZI[r]]!.name)).join(lang === 'ar' ? '، ' : ', ')) : t(SAY.deskReady); }
      default: return t(SAY[id as QuestionId] as Txt);
    }
  }, [t, lang, isDoneWith]);

  const prevZone = useRef(-1);
  useEffect(() => {
    if (zone < 0) return;
    const id = Z[zone]!.id;
    setMode('zone'); setEv(null);
    if (id === 'events') setSeenEv(true);
    say(zoneLine(id, a));
    if (prevZone.current >= 0) walker.emote(Z[zone]!.q && !isDone(id) ? '?' : '♪', 1300);
    prevZone.current = zone;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone]);

  /* answering */
  const setAns = (f: string, v: string) => {
    const zid = Z[zone]?.id ?? 'gate', before = isDone(zid);
    const n: Answers = { ...a, ages: { ...a.ages }, interests: [...a.interests], events: { ...a.events } };
    let r: Txt | undefined;
    if (f === 'self') { n.self = v; r = { en: 'Noted on my papyrus!', ar: 'اتكتبت على البردية!' }; }
    else if (f === 'interests') {
      const I = a.interests;
      if (v === 'surprise') n.interests = I.includes(v) ? [] : ['surprise'];
      else { const base = I.filter(x => x !== 'surprise'); n.interests = base.includes(v) ? base.filter(x => x !== v) : [...base, v]; }
      if (n.interests.includes(v)) r = REACT.interests[v];
    } else if (f === 'first' || f === 'time' || f === 'wheel' || f === 'food' || f === 'pocket') { n[f] = v; r = (REACT[f] as Record<string, Txt>)[v]; }
    setA(n);
    const nowDone = isDoneWith(zid, n);
    if (r) { say(t(r)); walker.emote(f === 'interests' ? '♥' : '✎'); walker.act(nowDone && !before ? 'hop' : 'write', 1000); }
  };
  /* the next stop along the hall: an unanswered question, or Today's events if not visited yet */
  const nextId = (): ZoneId => {
    const cur = Z[zone]?.id ?? 'gate';
    const ahead = Z.find(z => ZI[z.id] > ZI[cur] && (missing.includes(z.id) || (z.id === 'events' && !seenEv)));
    return ahead?.id ?? missing[0] ?? 'desk';
  };

  /* building the journey with the museum planner */
  const vid = useMemo(() => visitorId(), []);
  const journeyIdRef = useRef<string | undefined>(lastJourneyId());
  const build = async () => {
    setBuilt(true); setMode('building'); setFailed(null);
    say(lang === 'ar' ? 'استنى... بكتب رحلتك... وبختمها!' : 'Hold on... writing your journey... and sealing it!');
    walker.act('write', 4000); walker.emote('✎', 4000);
    try {
      const j = await planJourney(a, lang, vid, journeyIdRef.current);
      journeyIdRef.current = j.journey_id; rememberJourney(j);
      if (onJourney) { onJourney(j); return; } // the app shows the journey code instead of the finale
      setJourney(j);
    } catch (e) {
      const err = e as PlannerError;
      if (err.status === 403) journeyIdRef.current = undefined; // that journey belongs to another visitor: start a new one next time
      setJourney(null); setFailed(err.code ?? err.message);
      console.warn('[plan-journey]', err.status, err.code, err.message);
    }
    walker.act('hop', 900); walker.emote('★', 900);
    setShowFin(true); setMode('zone');
  };

  /* Bastet's menu */
  const factN = useRef<Record<string, number>>({});
  const talk = () => {
    if (mode === 'building') return;
    if (mode === 'talk' || mode === 'papyrus') { setMode('zone'); say(zoneLine(Z[zone]!.id, a)); return; }
    setMode('talk'); walker.act('wave', 1400); walker.emote('☺', 1200);
    say(lang === 'ar' ? (missing.length ? `أيوه؟ لسه فاضل ${missing.length} في البردية. عايز إيه؟` : 'البردية كملت! عايز إيه؟') : (missing.length ? `Yes? ${missing.length} left on my papyrus. What do you need?` : 'My papyrus is complete! What do you need?'));
  };

  const ctx: Ctx = useMemo(() => ({
    lang, a, ev, built, t, ui, lab, short, isDone, evClash: e => evClash(a, e),
  }), [lang, a, ev, built, t, ui, lab, short, isDone]);

  /* what the card shows */
  const zid: ZoneId = Z[zone]?.id ?? 'gate';
  const buttons: Btn[] = [];
  let extra: React.ReactNode = null;
  const walkOn = () => {
    const id = nextId(); if (id === zid) return;
    const fw = ZI[id] > zone;
    buttons.push({ label: `${ui('walkOn')} ${(fw !== (lang === 'ar')) ? '→' : '←'}`, cls: 'go', on: () => walker.goZone(ZI[id]) });
  };
  if (mode === 'building') {
    extra = <p className="planning"><i />{ui('planning')}</p>;
  } else if (mode === 'talk') {
    const [n1, n2, n3, n4] = UI[lang].menu;
    buttons.push(
      { label: n1!, on: () => { const id = nextId(); setMode('zone'); say(lang === 'ar' ? `تعالى ورايا! اللي بعده: ${t(Z[ZI[id]]!.name)}.` : `Follow me! Next up: ${t(Z[ZI[id]]!.name)}.`); walker.emote(lang === 'ar' ? '←' : '→'); walker.goZone(ZI[id]); } },
      { label: n2!, on: () => { const F = FACTS[zid]; const k = ((factN.current[zid] ?? -1) + 1) % F.length; factN.current[zid] = k; say(t(F[k]!)); walker.act('think', 1600); walker.emote('✦'); } },
      { label: n3!, on: () => { setMode('papyrus'); say(lang === 'ar' ? 'ده اللي كتبته لحد دلوقتي. دوس على أي سطر عشان نروح نغيره.' : "Here's what I've written so far. Tap a line to go back and change it."); walker.act('write', 1500); } },
      { label: n4!, cls: 'soft', on: () => { setMode('zone'); say(zoneLine(zid, a)); } },
    );
  } else if (mode === 'papyrus') {
    const fmt = (id: ZoneId) => {
      if (id === 'interests') return a.interests.map(v => short(Q.interests.find(x => x.v === v)!)).join(lang === 'ar' ? '، ' : ', ');
      const op = Q[id as QuestionId]?.find(x => x.v === (a as unknown as Record<string, unknown>)[id]); return op ? lab(op) : '';
    };
    REQ.forEach(id => { const v = fmt(id); buttons.push({ label: `${Z[ZI[id]]!.ic} ${t(Z[ZI[id]]!.name)}`, sub: v || (lang === 'ar' ? 'لسه' : 'not yet'), cls: v ? '' : 'soft', on: () => { setMode('zone'); walker.goZone(ZI[id]); } }); });
    buttons.push({ label: UI[lang].menu[3]!, cls: 'soft', on: () => { setMode('zone'); say(zoneLine(zid, a)); } });
  } else if (zid === 'gate') {
    buttons.push({ label: `${ui('walkOn')} ${lang === 'ar' ? '←' : '→'}`, cls: 'go', on: () => walker.goZone(1) });
  } else if (zid in Q) {
    const id = zid as QuestionId, multi = id === 'interests';
    Q[id].forEach(op => buttons.push({ label: lab(op), sub: op.d ? t(op.d) : undefined, pressed: multi ? a.interests.includes(op.v) : (a as unknown as Record<string, unknown>)[id] === op.v, on: () => setAns(id, op.v) }));
    if (isDone(id)) walkOn();
  } else if (zid === 'events') {
    if (ev) {
      const e = EVENTS.find(x => x.id === ev)!, st = a.events[ev] ?? { reg: false, plan: false };
      const setSt = (s: { reg: boolean; plan: boolean }) => setA({ ...a, events: { ...a.events, [ev]: s } });
      extra = (
        <div className="ev"><h4>{lab(e)}</h4><p>{e.t} · {e.d} {ui('minutes')} · {lang === 'ar' ? e.par : e.pen}{e.full ? ' · ' + ui('full') : ''}</p>
          <div className="row">
            <button type="button" className="opt" aria-pressed={st.reg} onClick={() => { const reg = !st.reg; setSt({ reg, plan: reg ? true : st.plan }); if (reg) { walker.emote('✎'); walker.act('write', 900); } }}>{e.full ? (st.reg ? ui('waitd') : ui('wait')) : (st.reg ? ui('regd') : ui('reg'))}</button>
            <button type="button" className="opt" aria-pressed={st.plan} onClick={() => { setSt({ ...st, plan: !st.plan }); if (!st.plan) walker.emote('✓'); }}>{st.plan ? ui('inP') : ui('addP')}</button>
          </div>
          {evClash(a, e) && st.plan && <p className="note warn">{UI[lang].clash(hm(breakAt(a)))}</p>}
          {evOutside(a, e) && <p className="note warn">{ui('outside')}</p>}
        </div>);
    }
    EVENTS.forEach(e => buttons.push({ label: `${e.t} · ${lab(e)}`, pressed: ev === e.id, on: () => setEv(ev === e.id ? null : e.id) }));
    walkOn();
  } else if (zid === 'desk') {
    if (missing.length) missing.forEach(x => buttons.push({ label: `${Z[ZI[x]]!.ic} ${t(Z[ZI[x]]!.name)}`, on: () => walker.goZone(ZI[x]) }));
    else {
      buttons.push({ label: ui('build'), cls: 'go', on: build });
    }
  }

  /* re-say the area line when the desk's gaps change or the language switches */
  useEffect(() => { if (zone >= 0 && mode === 'zone' && zid === 'desk') say(zoneLine(zid, a)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [missing.length]);
  useEffect(() => () => { document.documentElement.lang = 'en'; }, []); // GEM Compass is in English
  useEffect(() => {
    document.documentElement.lang = lang;
    if (zone >= 0 && !built) { setMode('zone'); say(zoneLine(zid, a)); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const local = useMemo(() => plan(a), [a]);
  const profileJson = useMemo(() => JSON.stringify({ survey: profile(a, lang, local), plannerRequest: buildRequest(a, lang, vid, journeyIdRef.current) }, null, 2), [a, lang, local, vid]);

  const ar = lang === 'ar';
  return (
    <div id="app">
      <header className="top">
        <img className="logo" src={`${import.meta.env.BASE_URL}icons/bastet-logo.png`} alt={ar ? 'امشي مع باستت' : 'Walk with Bastet'} width="44" height="44" />
        <b className="title">{ar ? 'امشي مع باستت' : 'Walk with Bastet'}</b>
        <button className="lang" type="button" aria-label={ui('lang')} title={ui('lang')} onClick={() => setLang(ar ? 'en' : 'ar')}>
          {/* two speech bubbles, A and ع: the language switch */}
          <svg viewBox="0 0 48 48" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 4h18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H13l-6 6v-6H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
            <path d="M9 19l5-12 5 12M10.8 15h6.4" />
            <path d="M25 18h18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2v6l-6-6H25a2 2 0 0 1-2-2V20a2 2 0 0 1 2-2z" />
            <path d="M38 24.5a4 4 0 1 0-4 4.5a4.5 4.5 0 1 0 4.5 4.8" />
          </svg>
        </button>
      </header>
      <Stage ctx={ctx} walker={walker}
        onProp={(f, v) => { if (f === 'event') { setEv(ev === v ? null : v); if (ev !== v) walker.emote('📌', 1000); } else setAns(f, v); }}
        onGuide={talk} onDial={v => setAns('time', v)} />
      <section className="card" dir={ar ? 'rtl' : 'ltr'}>
        <div className="who"><span className="tag">{ar ? 'باستت' : 'Bastet'}</span></div>
        <div className="scroll">
          <Typewriter text={line.text} id={line.id} onTalking={on => walker.talking(on)} />
          {extra && <div id="extra">{extra}</div>}
          <div id="opts">{buttons.map((b, i) => (
            <button key={i} type="button" className={`opt ${b.cls ?? ''}`} aria-pressed={b.pressed} disabled={b.disabled} onClick={b.on}>{b.label}{b.sub && <small>{b.sub}</small>}</button>
          ))}</div>
        </div>
      </section>
      {showFin && <Finale a={a} lang={lang} ui={ui} lab={lab} journey={journey} local={local} failed={failed} profileJson={profileJson}
        onRetry={() => { setShowFin(false); build(); }}
        onEdit={() => { setShowFin(false); setBuilt(false); setMode('zone'); say(zoneLine(zid, a)); }}
        onAgain={() => { setShowFin(false); setBuilt(false); setJourney(null); setFailed(null); setSeenEv(false); setA(freshAnswers()); walker.reset(); prevZone.current = -1; }} />}
    </div>
  );
}
