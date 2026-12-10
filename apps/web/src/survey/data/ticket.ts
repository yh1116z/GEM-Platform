import type { Ticket } from '../types';

/**
 * The visitor's booking. Date, time, ticket count and solo or group come from the ticketing
 * system, so the survey doesn't ask them. The ticket link carries them as query parameters:
 *   ?name=Nour&date=2026-12-13&arrival=10:00&tickets=3&lang=ar
 * Without parameters the sample ticket below is used.
 */
const SAMPLE: Ticket = { name: 'Nour', date: 'Sun 13 Dec', dateAr: 'الأحد ١٣ ديسمبر', arrival: '10:00', tickets: 3, lang: 'en', party: 'group', isoDate: '2026-12-13' };

function readTicket(): Ticket {
  const t = { ...SAMPLE };
  try {
    const q = new URLSearchParams(location.search);
    const name = q.get('name'); if (name) t.name = name.slice(0, 30);
    const arrival = q.get('arrival'); if (arrival && /^\d{1,2}:\d{2}$/.test(arrival)) t.arrival = arrival;
    const tickets = q.get('tickets'); if (tickets) t.tickets = Math.max(1, Math.min(20, parseInt(tickets, 10) || 1));
    if (q.get('lang') === 'ar') t.lang = 'ar';
    const date = q.get('date');
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const d = new Date(date + 'T12:00:00');
      if (!isNaN(d.getTime())) {
        t.isoDate = date;
        t.date = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        t.dateAr = d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
      }
    }
  } catch { /* keep the sample ticket */ }
  t.party = t.tickets > 1 ? 'group' : 'solo';
  return t;
}

export const TICKET = readTicket();
