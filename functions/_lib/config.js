// Shared booking configuration for babakeegs.com
export const TZ = 'America/New_York';
export const OPEN = { start: '10:00', end: '17:00', days: [1, 2, 3, 4, 5] }; // Mon-Fri, Eastern
export const STEP = 30; // minutes between start times
export const LEAD_HOURS = 24; // minimum notice
export const WINDOW_DAYS = 90; // how far ahead people can book
// Days Keegan is closed (no bookings or weekend requests). Add dates as 'YYYY-MM-DD'.
export const CLOSED = ['2026-12-24', '2026-12-25', '2026-12-31'];

// id: [label, minutes, mode]
export const OFFERINGS = {
  'intro-call':        ['Free intro call (20 min)', 30, 'remote'],
  'reiki-frequency':   ['Reiki Immersion: breathwork, Reiki & live music (in person)', 90, 'in-person'],
  'scalar-rife':       ['Scalar & Rife Frequency Session (in person)', 60, 'in-person'],
  'reiki-group':       ['Group Reiki Immersion (in person)', 120, 'in-person'],
  'sound-ceremony':    ['Sound Healing Ceremony (in person)', 90, 'in-person'],
  'breathwork':        ['Breathwork Ceremony (in person)', 120, 'in-person'],
  'medicine-consult':  ['Plant medicine consultation call (after intake)', 30, 'remote'],
  'training-consult':  ['Training / attunement consultation', 30, 'remote'],
  'dva-live':          ['Dragon Voice Activation live session (enrolled students)', 60, 'remote'],
  // MYCO-HIDDEN 'mycology-lesson':   ['Mushroom Cultivation Lesson (in person, on the land)', 120, 'in-person'],
  'distance-reiki':    ['Remote Reiki Immersion (video)', 75, 'remote'],
  'virtual-breathwork':['Virtual Breathwork Journey (video)', 90, 'remote'],
  'mentorship':        ['1:1 Mentorship (video)', 60, 'remote'],
  'integration':       ['Medicine Preparation & Integration (video)', 60, 'remote'],
  'device-consult':    ['Custom Device Consultation (video)', 30, 'remote'],
  'event':             ['Retreat, event or ceremonial music inquiry', 30, 'remote'],
  'workshop':          ['Workshop session or workshop tour (in person, Lexington)', 120, 'in-person'],
};

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Current date/time in Eastern as {date:'YYYY-MM-DD', min: minutes since midnight}
export function nowET() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const weekday = (date) => new Date(date + 'T12:00:00Z').getUTCDay();
export const prettyDate = (date) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const prettyTime = (hhmm) => { const m = toMin(hhmm); const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

// Booked ranges per date from D1
export async function bookedRanges(env, from, to) {
  const out = {};
  if (!env.DB) return out;
  const { results } = await env.DB.prepare("SELECT date, start, minutes FROM bookings WHERE date BETWEEN ? AND ? AND status IN ('requested','confirmed','blocked')").bind(from, to).all();
  for (const r of results) (out[r.date] ||= []).push([toMin(r.start), toMin(r.start) + r.minutes]);
  return out;
}

// Open start times for one date and duration
export function openSlots(date, minutes, booked, now) {
  if (CLOSED.includes(date) || !OPEN.days.includes(weekday(date))) return [];
  const leadDate = now.date, slots = [];
  const lead = LEAD_HOURS * 60;
  for (let s = toMin(OPEN.start); s + minutes <= toMin(OPEN.end); s += STEP) {
    // minimum notice
    const daysAhead = Math.round((new Date(date + 'T12:00:00Z') - new Date(leadDate + 'T12:00:00Z')) / 864e5);
    if (daysAhead * 1440 + s - now.min < lead) continue;
    const clash = (booked[date] || []).some(([a, b]) => s < b && s + minutes > a);
    if (!clash) slots.push(toHHMM(s));
  }
  return slots;
}

export async function notify(env, subject, text, replyTo) {
  if (!env.MAILER) return false;
  try {
    const r = await env.MAILER.fetch('https://mailer/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ subject, text, replyTo }) });
    return r.ok;
  } catch { return false; }
}

export const clean = (v, n = 500) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);
export const cleanBlock = (v, n = 3000) => String(v ?? '').trim().slice(0, n);
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
