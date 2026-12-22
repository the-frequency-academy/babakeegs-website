// Gate everything under /course/ except the public locked page.
import { lookup } from '../_lib/course.js';
const COOKIE = 'bk_course';
const getCookie = (req) => (req.headers.get('cookie') || '').split(/;\s*/).map(c => c.split('=')).find(([k]) => k === COOKIE)?.[1];

export async function onRequest(ctx) {
  const { request, env, next } = ctx;
  const url = new URL(request.url);
  const path = url.pathname;
  if (path.startsWith('/course/locked')) return next();

  // Access link: /course/access?k=TOKEN
  if (path === '/course/access' || path === '/course/access/') {
    const row = await lookup(env, url.searchParams.get('k'));
    if (!row) return Response.redirect(url.origin + '/course/locked/', 302);
    const now = new Date().toISOString();
    await env.DB.prepare('UPDATE course_access SET last_used = ?, uses = uses + 1 WHERE token = ?').bind(now, row.token).run();
    return new Response(null, { status: 302, headers: {
      Location: '/course/' + row.course + '/',
      'Set-Cookie': `${COOKIE}=${row.token}; Path=/course; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`,
      'Cache-Control': 'no-store' } });
  }

  const row = await lookup(env, getCookie(request));
  // Academy members also get the Dragon Voice course and the Den library.
  const allowed = row ? (row.course === 'academy' ? ['academy', 'dragon-voice', 'dragons-den'] : [row.course]) : [];
  if (!allowed.some(c => path.startsWith('/course/' + c + '/'))) {
    if (/\.(m3u8|ts|jpg|png|pdf|mp4|webm|json)$/.test(path)) return new Response('Access required', { status: 403 });
    return Response.redirect(url.origin + '/course/locked/', 302);
  }
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, no-store');
  out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return out;
}
