// PayPal REST helpers. Needs Cloudflare secrets PAYPAL_CLIENT_ID and PAYPAL_SECRET (live app).
export const ACADEMY_PLAN = 'P-1BR80909HV1679827NMVKCPA';
const API = 'https://api-m.paypal.com';
export const paypalReady = (env) => !!(env.PAYPAL_CLIENT_ID && env.PAYPAL_SECRET);
export async function ppToken(env) {
  const r = await fetch(API + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + btoa(env.PAYPAL_CLIENT_ID + ':' + env.PAYPAL_SECRET), 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' });
  if (!r.ok) throw new Error('PayPal auth failed');
  return (await r.json()).access_token;
}
export async function ppGet(env, path) {
  const t = await ppToken(env);
  const r = await fetch(API + path, { headers: { Authorization: 'Bearer ' + t } });
  if (!r.ok) throw new Error('PayPal lookup failed');
  return r.json();
}
export async function ppVerifyWebhook(env, request, body) {
  if (!env.PAYPAL_WEBHOOK_ID) return false;
  const h = (k) => request.headers.get(k);
  const t = await ppToken(env);
  const r = await fetch(API + '/v1/notifications/verify-webhook-signature', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'content-type': 'application/json' },
    body: JSON.stringify({ auth_algo: h('paypal-auth-algo'), cert_url: h('paypal-cert-url'), transmission_id: h('paypal-transmission-id'), transmission_sig: h('paypal-transmission-sig'), transmission_time: h('paypal-transmission-time'), webhook_id: env.PAYPAL_WEBHOOK_ID, webhook_event: body }) });
  return r.ok && (await r.json()).verification_status === 'SUCCESS';
}
