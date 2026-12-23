// POST /api/intake -> stores the general client intake and emails Keegan
import { json, notify, clean, cleanBlock, isEmail } from '../_lib/config.js';
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => clean(x, 80)).join(', ');
export async function onRequestPost({ request, env }) {
  let b; try { b = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (b.website) return json({ ok: true });
  const name = clean(b.name, 120), email = clean(b.email, 200);
  if (!name || !isEmail(email)) return json({ error: 'Please enter your name and a valid email.' }, 400);
  if (b.adult !== 'yes' || b.agree_not_medical !== 'yes' || b.agree_self !== 'yes') return json({ error: 'Please confirm the age and agreement boxes.' }, 400);
  const id = 'INT' + crypto.randomUUID().slice(0, 5).toUpperCase();
  const lines = [
    `New client intake ${id}`, '',
    `Name: ${name}${b.pronouns ? ' (' + clean(b.pronouns, 40) + ')' : ''}`, `Email: ${email}`, `Phone: ${clean(b.phone, 40)}`, `Location: ${clean(b.location, 120)}`, `Found Keegan via: ${clean(b.source, 60)}`, '',
    `Interested in: ${list(b.interest)}`, `Experience: ${clean(b.experience, 60)}`, '',
    `What's bringing them here:`, cleanBlock(b.why, 3000), '', `What they hope to walk away with:`, cleanBlock(b.hopes, 3000), '',
    `Wellbeing: ${list(b.health) || 'none ticked'}`, `Medications / notes: ${cleanBlock(b.health_notes, 2000)}`, `Comfort, touch, trauma notes: ${cleanBlock(b.comfort, 2000)}`,
    `Emergency contact: ${clean(b.ec_name, 120)} ${clean(b.ec_phone, 40)}`, '',
    `Agreed: 18+, not medical treatment, self-care.`, `OK to record remote sessions: ${b.agree_recording === 'yes' ? 'yes' : 'no'}`,
  ];
  const text = lines.join('\n');
  if (env.DB) {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS intakes (id TEXT PRIMARY KEY, created TEXT, name TEXT, email TEXT, body TEXT)').run();
    await env.DB.prepare('INSERT INTO intakes (id, created, name, email, body) VALUES (?,?,?,?,?)').bind(id, new Date().toISOString(), name, email, text).run();
  }
  const mailed = await notify(env, `Client intake ${id}: ${name}`, text + '\n\nReply to this email to answer them directly.', email);
  if (!mailed && !env.DB) return json({ error: 'The intake is temporarily unavailable. Please email Keegan directly.' }, 503);
  return json({ ok: true, id });
}
