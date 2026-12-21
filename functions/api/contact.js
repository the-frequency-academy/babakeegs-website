import { json, notify, clean, cleanBlock, isEmail } from '../_lib/config.js';

// POST /api/contact (form data or JSON) -> emails Keegan, stores in D1 if available
export async function onRequestPost({ request, env }) {
  let b = {};
  const ct = request.headers.get('content-type') || '';
  try { b = ct.includes('json') ? await request.json() : Object.fromEntries(await request.formData()); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (b.website) return json({ ok: true });
  const name = clean(`${b.first_name || ''} ${b.last_name || ''}`.trim() || b.name, 120);
  const email = clean(b.email, 200);
  if (!name || !isEmail(email)) return json({ error: 'Please enter your name and a valid email.' }, 400);
  const interest = clean(b.interest, 120), phone = clean(b.phone, 40), message = cleanBlock(b.message, 4000);
  const id = 'MSG' + crypto.randomUUID().slice(0, 5).toUpperCase();
  if (env.DB) {
    await env.DB.prepare("INSERT INTO bookings (id, created, offering, label, minutes, mode, date, start, weekend, name, email, phone, notes, status, source) VALUES (?,?,?,?,0,'message',date('now'),'00:00',0,?,?,?,?,'message','contact form')")
      .bind(id, new Date().toISOString(), 'message', interest || 'Message', name, email, phone, message).run();
  }
  const text = [`New message ${id} from babakeegs.com`, '', `Interested in: ${interest}`, `Name: ${name}`, `Email: ${email}`, phone ? `Phone: ${phone}` : null, '', message, '', 'Reply to this email to answer them directly.'].filter((x) => x !== null).join('\n');
  const mailed = await notify(env, `Website message ${id}: ${interest.replace(/[^\x20-\x7E]/g, '')}`, text, email);
  if (!mailed && !env.DB) return json({ error: 'Messages are temporarily unavailable. Please DM @babakeegs on Instagram.' }, 503);
  return json({ ok: true, id });
}
