import { CLOSED, OFFERINGS, WINDOW_DAYS, json, nowET, addDays, bookedRanges, openSlots, notify, clean, cleanBlock, isEmail, prettyDate, prettyTime } from '../_lib/config.js';

// POST /api/book  {offering, date, start, name, email, phone, location, notes, weekend, website}
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (b.website) return json({ ok: true }); // honeypot
  const offering = OFFERINGS[b.offering];
  const name = clean(b.name, 120), email = clean(b.email, 200), phone = clean(b.phone, 40);
  const location = clean(b.location, 200), notes = cleanBlock(b.notes, 3000);
  if (!offering) return json({ error: 'Please choose an offering.' }, 400);
  if (!name || !isEmail(email)) return json({ error: 'Please enter your name and a valid email.' }, 400);

  const weekend = !!b.weekend;
  let date = clean(b.date, 10), start = clean(b.start, 5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: 'Please choose a date.' }, 400);

  const now = nowET();
  if (CLOSED.includes(date)) return json({ error: 'Keegan is closed that day. Please pick another date.' }, 409);
  if (!weekend) {
    if (!/^\d{2}:\d{2}$/.test(start)) return json({ error: 'Please choose a time.' }, 400);
    const booked = await bookedRanges(env, now.date, addDays(now.date, WINDOW_DAYS));
    if (!openSlots(date, offering[1], booked, now).includes(start)) return json({ error: 'That time was just taken or is no longer available. Please pick another.' }, 409);
  } else {
    start = /^\d{2}:\d{2}$/.test(start) ? start : '00:00';
  }

  if (!env.DB && !env.MAILER) return json({ error: 'Online booking is being set up. Please use the contact form or DM @babakeegs on Instagram.' }, 503);
  const id = crypto.randomUUID().slice(0, 8).toUpperCase();
  const status = 'requested';
  if (env.DB) {
    await env.DB.prepare('INSERT INTO bookings (id, created, offering, label, minutes, mode, date, start, weekend, name, email, phone, location, notes, status, source) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, new Date().toISOString(), b.offering, offering[0], weekend ? 0 : offering[1], offering[2], date, start, weekend ? 1 : 0, name, email, phone, location, notes, status, clean(b.source, 20) || 'form').run();
  }

  const when = weekend ? `${prettyDate(date)} (weekend request${start !== '00:00' ? ', around ' + prettyTime(start) : ''})` : `${prettyDate(date)} at ${prettyTime(start)} Eastern (${offering[1]} min)`;
  const text = [
    `New booking request ${id}`,
    '',
    `Offering: ${offering[0]}`,
    `When: ${when}`,
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    location ? `Location / platform: ${location}` : null,
    '',
    notes ? `Notes:\n${notes}` : null,
    '',
    `Source: ${clean(b.source, 20) || 'booking page'}`,
    'Reply to this email to answer them directly.',
    `Manage bookings: https://babakeegs.com/admin/`,
  ].filter((x) => x !== null).join('\n');
  const mailed = await notify(env, `Booking request ${id}: ${offering[0].replace(/[^\x20-\x7E]/g, '')}`, text, email);

  return json({ ok: true, id, when, mailed, paymentUrl: env.PAYMENT_URL || null });
}
