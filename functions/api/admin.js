import { json, nowET, addDays } from '../_lib/config.js';

const authed = (request, env) => env.ADMIN_KEY && request.headers.get('x-admin-key') === env.ADMIN_KEY;

// GET /api/admin -> upcoming bookings
export async function onRequestGet({ request, env }) {
  if (!authed(request, env)) return json({ error: 'Unauthorized' }, 401);
  const from = addDays(nowET().date, -7);
  const { results } = await env.DB.prepare('SELECT * FROM bookings WHERE date >= ? ORDER BY date, start').bind(from).all();
  return json({ bookings: results });
}

// POST /api/admin {action:'status', id, status} | {action:'block', date, start, minutes, note}
export async function onRequestPost({ request, env }) {
  if (!authed(request, env)) return json({ error: 'Unauthorized' }, 401);
  const b = await request.json();
  if (b.action === 'status' && ['requested', 'confirmed', 'cancelled', 'done'].includes(b.status)) {
    await env.DB.prepare('UPDATE bookings SET status = ? WHERE id = ?').bind(b.status, b.id).run();
    return json({ ok: true });
  }
  if (b.action === 'block' && /^\d{4}-\d{2}-\d{2}$/.test(b.date)) {
    const id = 'BLK' + crypto.randomUUID().slice(0, 5).toUpperCase();
    const start = /^\d{2}:\d{2}$/.test(b.start) ? b.start : '10:00';
    const minutes = Math.max(30, Math.min(1440, Number(b.minutes) || 420));
    await env.DB.prepare("INSERT INTO bookings (id, created, offering, label, minutes, mode, date, start, weekend, name, email, status, source, notes) VALUES (?,?,?,?,?,?,?,?,0,'Blocked','','blocked','admin',?)")
      .bind(id, new Date().toISOString(), 'block', 'Blocked time', minutes, 'none', b.date, start, String(b.note || '').slice(0, 300)).run();
    return json({ ok: true, id });
  }
  return json({ error: 'Unknown action' }, 400);
}
