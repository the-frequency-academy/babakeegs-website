// POST /api/paypal-webhook  (PayPal calls this). Revokes or restores academy access as subscriptions change.
import { json, notify } from '../_lib/config.js';
import { ensureTable } from '../_lib/course.js';
import { ACADEMY_PLAN, paypalReady, ppVerifyWebhook } from '../_lib/paypal.js';
const OFF = ['BILLING.SUBSCRIPTION.CANCELLED', 'BILLING.SUBSCRIPTION.SUSPENDED', 'BILLING.SUBSCRIPTION.EXPIRED'];
const ON = ['BILLING.SUBSCRIPTION.ACTIVATED', 'BILLING.SUBSCRIPTION.RE-ACTIVATED'];

export async function onRequestPost({ request, env }) {
  if (!paypalReady(env) || !env.DB) return json({ ok: false }, 503);
  let body; try { body = await request.json(); } catch { return json({ error: 'bad' }, 400); }
  if (!(await ppVerifyWebhook(env, request, body))) return json({ error: 'unverified' }, 401);
  const type = body.event_type, r = body.resource || {};
  if (r.plan_id && r.plan_id !== ACADEMY_PLAN) return json({ ok: true, ignored: true });
  await ensureTable(env);
  const id = r.id;
  if (id && (OFF.includes(type) || ON.includes(type))) {
    const revoked = OFF.includes(type) ? 1 : 0;
    const res = await env.DB.prepare('UPDATE course_access SET revoked = ? WHERE sub_id = ?').bind(revoked, id).run();
    if (res.meta?.changes) {
      const who = await env.DB.prepare('SELECT name, email FROM course_access WHERE sub_id = ?').bind(id).first();
      await notify(env, `Academy ${revoked ? 'access closed' : 'access restored'}: ${who?.name || who?.email || id}`, `${type.replace('BILLING.SUBSCRIPTION.', '').toLowerCase()} for ${who?.name || ''} ${who?.email || ''} (PayPal ${id}). Academy access was ${revoked ? 'turned off' : 'turned back on'} automatically.`);
    }
  }
  return json({ ok: true });
}
