/*
 * Connection to the GEM journey planner (Supabase Edge Functions in "GEM Backend").
 *   POST {SUPABASE_URL}/functions/v1/plan-journey   visitor profile in, verified journey out
 *   GET  {SUPABASE_URL}/functions/v1/get-journey    a stored journey by journey_id or visitor_id
 * Calls go through GEM Compass's backend client (src/journeyApi.ts), so the survey uses the app's
 * publishable key from GEM-Platform/.env.local and the same visitor as the rest of the app.
 */
import { AGES } from '../data/survey';
import { TICKET } from '../data/ticket';
import { kidsU12 } from '../game/plan';
import type { Answers, Lang } from '../types';
import { BackendError, getVisitorId, isBackendConfigured, request } from '../../journeyApi';

const SECTOR = (import.meta.env.VITE_GEM_SECTOR_ID as string | undefined) || 'gem_main';
const START_NODE = (import.meta.env.VITE_GEM_START_NODE as string | undefined) || 'gem_ticketing';

export const plannerConfigured = isBackendConfigured;

/* ── response contract (plan-journey / get-journey) ── */
export interface JourneyNode {
  id: string; name: string; type: string; sequence: number;
  estimated_duration_minutes: number;
  artifact_id?: string; visit_reason?: string; navigation_target_id?: string; is_revisit?: boolean;
  navigation?: { route_segment_index: number; walking_distance_m: number; walking_time_minutes: number };
  children: JourneyNode[];
}
export interface Journey {
  schema_version: string; journey_id: string; journey_revision: number; visitor_id: string; sector_id: string;
  title: string; total_duration_minutes: number; language: string; generated_at: string;
  planning: {
    strategy: string; reasoning_summary?: string; fallback_reason?: string | null; adjustments?: string[];
    text_language?: string; time_budget_minutes?: number; total_visit_minutes?: number; total_walking_minutes?: number;
    artifact_count?: number; demo_data?: boolean;
  };
  journey_points: JourneyNode[];
  navigation?: { total_distance_m?: number; total_walking_minutes?: number };
}
export { BackendError as PlannerError };

/* ── mapping the survey to the planner's visitor profile ── */

/** a representative age per band; for groups the youngest member is used, so every stop suits everyone */
const BAND_AGE: Record<string, number> = { u6: 5, '6-12': 9, '13-17': 15, '18-24': 21, '25-39': 32, '40-59': 50, '60+': 67 };
/** picture cards → catalog tags in the museum database (artifacts.tags) */
const INTEREST_TAGS: Record<string, string[]> = {
  tut: ['tutankhamun', 'gold', 'treasure', 'masks'],
  pharaohs: ['kings', 'statues', 'ramesses_ii', 'colossal', 'kingship'],
  boat: ['boats', 'khufu', 'engineering'],
  mummies: ['mummies', 'afterlife', 'funerary', 'beliefs'],
  daily: ['daily_life', 'society', 'furniture'],
  writing: ['writing', 'inscriptions'],
  art: ['jewelry', 'precious_metals', 'gold'],
  kids: ['animals', 'models'],
  surprise: ['highlights'],
};
const PACE: Record<string, 'fast' | 'moderate' | 'relaxed'> = { quick: 'fast', balanced: 'moderate', slow: 'relaxed', day: 'relaxed' };
const MINUTES: Record<string, number> = { quick: 120, balanced: 165, slow: 240, day: 420 };

export function visitorAge(a: Answers): number | undefined {
  if (a.party === 'solo') return a.self ? BAND_AGE[a.self] : undefined;
  const bands = AGES.map(g => g.v).filter(v => (a.ages[v] || 0) > 0);
  return bands.length ? BAND_AGE[bands[0]!] : undefined;
}

export function buildRequest(a: Answers, lang: Lang, visitorId: string, journeyId?: string) {
  const tags = [...new Set(a.interests.flatMap(i => INTEREST_TAGS[i] ?? []))];
  const experience = ['storytelling', ...(kidsU12(a) ? ['family', 'interactive'] : [])];
  return {
    schema_version: '1.0',
    visitor_id: visitorId,
    ...(journeyId ? { journey_id: journeyId } : {}),
    visitor: { visitor_id: visitorId, age: visitorAge(a), preferred_language: lang },
    survey_responses: {
      ticket: { date: TICKET.isoDate, arrival: a.arrival, tickets: a.tickets, party: a.party },
      ages: a.party === 'solo' ? (a.self ? { [a.self]: 1 } : {}) : a.ages,
      first_visit: a.first === 'yes',
      time: a.time,
      interests: a.interests,
      wheelchair: a.wheel === 'yes',
      food_stop: a.food,
      pocket_companion: a.pocket === 'yes',
      events: Object.entries(a.events).filter(([, v]) => v.reg || v.plan).map(([id, v]) => ({ id, register: v.reg, in_plan: v.plan })),
      kid_friendly_stops: kidsU12(a),
      photo_spots: true,
      gift_shop_at_end: true,
      consent: a.consent,
    },
    preferences: {
      interests: tags,
      preferred_experience: experience,
      preferred_pace: PACE[a.time ?? 'balanced'] ?? 'moderate',
      available_time_minutes: MINUTES[a.time ?? 'balanced'] ?? 165,
      accessibility_preferences: a.wheel === 'yes' ? ['wheelchair'] : [],
    },
    activity_history: { visited_artifacts: [], skipped_artifacts: [], interactions: [], completed_activities: [] },
    starting_position: { navigation_node_id: START_NODE },
    context: { sector_id: SECTOR },
    options: { allow_fallback: true },
  };
}

/** the planner can take up to two minutes when it writes a personal journey */
function call<T>(path: string, init: RequestInit, timeoutMs = 120000): Promise<T> {
  return request<T>(path, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

export const planJourney = (a: Answers, lang: Lang, visitorId: string, journeyId?: string) =>
  call<Journey>('plan-journey', { method: 'POST', body: JSON.stringify(buildRequest(a, lang, visitorId, journeyId)) });

export const getJourney = (q: { journey_id?: string; visitor_id?: string }) =>
  call<Journey>(`get-journey?${new URLSearchParams(q as Record<string, string>)}`, { method: 'GET' }, 15000);

/* ── this device's visitor id and last journey ── */
const JID = 'gem.journey_id';
/** the visitor id GEM Compass keeps for this device */
export const visitorId = getVisitorId;
export const lastJourneyId = () => { try { return localStorage.getItem(JID) ?? undefined; } catch { return undefined; } };
export const rememberJourney = (j: Journey) => { try { localStorage.setItem(JID, j.journey_id); } catch { /* private mode */ } };
