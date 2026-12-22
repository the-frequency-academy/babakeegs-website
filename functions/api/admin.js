import { json, nowET, addDays } from '../_lib/config.js';
import { ensureTable, newToken } from '../_lib/course.js';

const authed = (request, env) => env.ADMIN_KEY && request.headers.get('x-admin-key') === env.ADMIN_KEY;

// GET /api/admin -> upcoming bookings
export async function onRequestGet({ request, env }) {
  if (!authed(request, env)) return json({ error: 'Unauthorized' }, 401);
  const from = addDays(nowET().date, -7);
  const { results } = await env.DB.prepare('SELECT * FROM bookings WHERE date >= ? ORDER BY date, start').bind(from).all();
  await ensureTable(env);
  const students = (await env.DB.prepare('SELECT token, course, name, email, created, last_used, uses, revoked FROM course_access ORDER BY created DESC LIMIT 200').all()).results;
  return json({ bookings: results, students });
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
  if (b.action === 'grant') {
    await ensureTable(env);
    const course = ['dragon-voice', 'dragons-den', 'academy'].includes(b.course) ? b.course : 'dragon-voice';
    const token = newToken();
    await env.DB.prepare('INSERT INTO course_access (token, course, name, email, created) VALUES (?,?,?,?,?)')
      .bind(token, course, String(b.name || '').slice(0, 120), String(b.email || '').slice(0, 160), new Date().toISOString()).run();
    return json({ ok: true, token, link: new URL(request.url).origin + '/course/access?k=' + token });
  }
  if (b.action === 'revoke' || b.action === 'restore') {
    await ensureTable(env);
    await env.DB.prepare('UPDATE course_access SET revoked = ? WHERE token = ?').bind(b.action === 'revoke' ? 1 : 0, String(b.token || '')).run();
    return json({ ok: true });
  }
  return json({ error: 'Unknown action' }, 400);
}
