import { CLOSED, OFFERINGS, WINDOW_DAYS, json, nowET, addDays, bookedRanges, openSlots } from '../_lib/config.js';

// GET /api/availability?offering=reiki-frequency
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const off = OFFERINGS[url.searchParams.get('offering')] || OFFERINGS['intro-call'];
  const now = nowET();
  const from = now.date, to = addDays(now.date, WINDOW_DAYS);
  const booked = await bookedRanges(env, from, to);
  const days = [];
  for (let i = 0; i <= WINDOW_DAYS; i++) {
    const date = addDays(from, i);
    const slots = openSlots(date, off[1], booked, now);
    if (slots.length) days.push({ date, slots });
  }
  return json({ minutes: off[1], today: from, until: to, days, closed: CLOSED });
}
