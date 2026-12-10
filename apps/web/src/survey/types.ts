export type Lang = 'en' | 'ar';
/** a piece of text in both languages */
export interface Txt { en: string; ar: string }
/** text that needs a value filled in */
export interface TxtFn<A> { en: (x: A) => string; ar: (x: A) => string }

/** one answer option */
export interface Opt {
  v: string; en: string; ar: string;
  /** short label for scene props */
  s?: string; sa?: string;
  /** sub-label */
  d?: Txt;
  /** relative figure height for age bands */
  h?: number;
  /** minutes and gallery rows for time options */
  m?: number; rows?: number;
}

export type ZoneId = 'gate' | 'first' | 'time' | 'interests' | 'wheel' | 'food' | 'events' | 'pocket' | 'desk';
export type QuestionId = 'first' | 'time' | 'interests' | 'wheel' | 'food' | 'pocket';
export type Party = 'solo' | 'group';

export interface EventInfo {
  id: string; t: string; d: number; en: string; ar: string;
  sen: string; sar: string; pen: string; par: string; full?: boolean;
}
export interface EventChoice { reg: boolean; plan: boolean }

export interface Answers {
  name: string; date: string; arrival: string; tickets: number; party: Party;
  self: string | null;
  ages: Record<string, number>;
  first: string | null; time: string | null; interests: string[];
  wheel: string | null; food: string | null; pocket: string | null;
  events: Record<string, EventChoice>;
  consent: boolean;
}

export interface Ticket {
  name: string; date: string; dateAr: string; arrival: string; tickets: number; lang: Lang; party: Party;
  /** ISO date of the visit, sent with the survey */
  isoDate: string;
}
