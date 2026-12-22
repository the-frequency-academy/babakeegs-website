// Course access helpers (D1 table created on first use)
let ready = false;
export async function ensureTable(env) {
  if (ready || !env.DB) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS course_access (
    token TEXT PRIMARY KEY, course TEXT NOT NULL, name TEXT, email TEXT,
    created TEXT NOT NULL, last_used TEXT, uses INTEGER NOT NULL DEFAULT 0, revoked INTEGER NOT NULL DEFAULT 0)`).run();
  try { await env.DB.prepare('ALTER TABLE course_access ADD COLUMN sub_id TEXT').run(); } catch (e) { /* already there */ }
  ready = true;
}
export function newToken() {
  const b = new Uint8Array(18); crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function lookup(env, token) {
  if (!token || !/^[A-Za-z0-9_-]{16,40}$/.test(token)) return null;
  await ensureTable(env);
  return env.DB.prepare('SELECT * FROM course_access WHERE token = ? AND revoked = 0').bind(token).first();
}
