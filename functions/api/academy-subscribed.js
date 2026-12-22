// POST /api/academy-subscribed {subscriptionID} -> verifies with PayPal, grants academy access instantly.
import { json, notify } from '../_lib/config.js';
import { ensureTable, newToken } from '../_lib/course.js';
import { ACADEMY_PLAN, paypalReady, ppGet } from '../_lib/paypal.js';

export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  const id = String(b.subscriptionID || '');
  if (!/^I-[A-Z0-9]{6,30}$/.test(id)) return json({ error: 'Invalid subscription.' }, 400);
  if (!paypalReady(env) || !env.DB) return json({ manual: true });
  let sub;
  try { sub = await ppGet(env, '/v1/billing/subscriptions/' + id); } catch { return json({ manual: true }); }
  if (sub.plan_id !== ACADEMY_PLAN || !['ACTIVE', 'APPROVED'].includes(sub.status)) return json({ manual: true });
  await ensureTable(env);
  const s = sub.subscriber || {};
  const name = [s.name?.given_name, s.name?.surname].filter(Boolean).join(' ').slice(0, 120);
  const email = String(s.email_address || '').slice(0, 200);
  let row = await env.DB.prepare('SELECT token FROM course_access WHERE sub_id = ?').bind(id).first();
  let token = row?.token, isNew = false;
  if (!token) {
    token = newToken(); isNew = true;
    await env.DB.prepare('INSERT INTO course_access (token, course, name, email, created, sub_id) VALUES (?,?,?,?,?,?)').bind(token, 'academy', name, email, new Date().toISOString(), id).run();
  }
  const link = new URL(request.url).origin + '/course/access?k=' + token;
  if (isNew) await notify(env, `New Academy member: ${name || email}`, [`New $22/month Frequency Academy member, already let in automatically.`, '', `Name: ${name}`, `Email: ${email}`, `PayPal subscription: ${id}`, '', `Their access link: ${link}`, '', 'You can send them a personal welcome by replying to this email. If they cancel, access shuts off automatically.'].join('\n'), email || undefined);
  return json({ ok: true, link, name }, 200);
}
