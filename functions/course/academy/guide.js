// Academy guides (dragon companion + study companion). Members only.
import { lookup } from '../../_lib/course.js';
const MODELS = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'];
const cookie = (req) => (req.headers.get('cookie') || '').split(/;\s*/).map(c => c.split('=')).find(([k]) => k === 'bk_course')?.[1];
const reply = (text, status = 200) => new Response(JSON.stringify({ content: [{ type: 'text', text }] }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  const row = await lookup(env, cookie(request));
  if (!row || row.course !== 'academy') return reply('The guide speaks to academy members. Open your access link to enter.', 403);
  if (!env.AI) return reply('the field is quiet. ask again soon.');
  let b; try { b = await request.json(); } catch { return reply('ask again.', 400); }
  const system = String(b.system || '').slice(0, 6000) +
    '\n\nStay within the academy material: frequency, consciousness, symbolism, sound and energy practice. Never give medical, legal or drug advice. For anything about plant medicine, health or safety, point the seeker to book a call with Keegan.';
  const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-12)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant'))
    .map(m => ({ role: m.role, content: String(typeof m.content === 'string' ? m.content : '').slice(0, 2000) }));
  if (!msgs.length) return reply('ask, seeker.');
  const max_tokens = Math.min(Number(b.max_tokens) || 400, 600);
  for (const model of MODELS) {
    try {
      const out = await env.AI.run(model, { messages: [{ role: 'system', content: system }, ...msgs], max_tokens });
      const text = out?.response || out?.result?.response;
      if (text) return reply(String(text).trim());
    } catch (e) {}
  }
  return reply('the field is quiet. the dragon observes. ask again.');
}
