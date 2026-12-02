// يومياتي AI Worker — المنطق (من غير أي تخزين لنص المستخدم). كل الحدود والأسرار من env.
export const DEFAULT_ORIGINS = ['https://ziadjksi-creator.github.io', 'capacitor://localhost', 'https://localhost'];
export const MAX_BODY = 20000, MAX_PROMPT = 12000;
const DEVICE_RX = /^[a-z0-9-]{16,64}$/;

export function allowedOrigins(env) {
  const extra = String((env && env.EXTRA_ORIGINS) || '').split(',').map(s => s.trim()).filter(Boolean);
  return DEFAULT_ORIGINS.concat(extra);
}
export function corsHeaders(origin) {
  return { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS, GET', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
}
export function validatePayload(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_BODY) return { ok: false, status: 413, code: 'too_large' };
  let b; try { b = JSON.parse(raw); } catch (e) { return { ok: false, status: 400, code: 'bad_json' }; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { ok: false, status: 400, code: 'bad_request' };
  if (typeof b.prompt !== 'string' || b.prompt.trim().length < 2) return { ok: false, status: 400, code: 'bad_prompt' };
  if (b.prompt.length > MAX_PROMPT) return { ok: false, status: 413, code: 'prompt_too_long' };
  if (typeof b.device !== 'string' || !DEVICE_RX.test(b.device)) return { ok: false, status: 400, code: 'bad_device' };
  return { ok: true, prompt: b.prompt, device: b.device };
}
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
// عدّادات: KV لو متوصّل (RATE)، وإلا ذاكرة النسخة (أفضل جهد). المفتاح = هاش الجهاز، مش نص.
const mem = new Map();
export function _resetMem() { mem.clear(); }
async function bump(env, key, ttl) {
  if (env.RATE) { const cur = Number(await env.RATE.get(key)) || 0; await env.RATE.put(key, String(cur + 1), { expirationTtl: Math.max(60, ttl) }); return cur + 1; }
  const now = Date.now(), e = mem.get(key);
  if (!e || e.exp < now) { mem.set(key, { n: 1, exp: now + ttl * 1000 }); return 1; }
  e.n++; return e.n;
}
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };
export async function checkLimits(env, device, now = Date.now()) {
  const h = await sha(device), day = new Date(now).toISOString().slice(0, 10), min = Math.floor(now / 60000);
  const lim = { m: num(env.LIMIT_PER_MINUTE, 10), d: num(env.LIMIT_PER_DAY, 120), g: num(env.LIMIT_GLOBAL_PER_DAY, 2000) };
  if (await bump(env, 'm:' + h + ':' + min, 120) > lim.m) return { ok: false, reason: 'minute', retry: 60 };
  if (await bump(env, 'd:' + h + ':' + day, 90000) > lim.d) return { ok: false, reason: 'daily', retry: 3600 };
  if (await bump(env, 'g:' + day, 90000) > lim.g) return { ok: false, reason: 'global', retry: 3600 };
  return { ok: true };
}
function extractJSON(text) {
  text = String(text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const i = text.indexOf('{'), k = text.lastIndexOf('}'); if (i >= 0 && k > i) text = text.slice(i, k + 1);
  try { const o = JSON.parse(text); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; }
}
export async function callModel(env, prompt, fetchImpl) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), num(env.TIMEOUT_MS, 25000));
  try {
    let r, text;
    if (env.ANTHROPIC_API_KEY) {
      r = await fetchImpl('https://api.anthropic.com/v1/messages', { method: 'POST', signal: ac.signal,
        headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: env.ANTHROPIC_MODEL || 'claude-haiku-5-5', max_tokens: 1500, temperature: 0.4, messages: [{ role: 'user', content: prompt + '\n\nReply with a single valid JSON object only, no markdown fences, no text outside the JSON.' }] }) });
      if (!r.ok) return { ok: false, status: 502, code: 'upstream_' + (r.status === 429 ? 'busy' : 'failed') };
      const j = await r.json(); text = ((j.content || []).filter(c => c.type === 'text').map(c => c.text).join('')) || '';
    } else if (env.GEMINI_API_KEY) {
      r = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(env.GEMINI_MODEL || 'gemini-2.5-flash') + ':generateContent', { method: 'POST', signal: ac.signal,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, responseMimeType: 'application/json' } }) });
      if (!r.ok) return { ok: false, status: 502, code: 'upstream_' + (r.status === 429 ? 'busy' : 'failed') };
      const j = await r.json(); text = (((j.candidates || [])[0] || {}).content || {}).parts; text = (text || []).map(p => p.text || '').join('');
    } else return { ok: false, status: 500, code: 'misconfigured' };
    const o = extractJSON(text);
    return o ? { ok: true, json: o } : { ok: false, status: 502, code: 'upstream_bad_json' };
  } catch (e) {
    return { ok: false, status: e && e.name === 'AbortError' ? 504 : 502, code: e && e.name === 'AbortError' ? 'timeout' : 'upstream_failed' };
  } finally { clearTimeout(t); }
}
const J = (obj, status, extra) => new Response(JSON.stringify(obj), { status, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, extra || {}) });
export async function handle(request, env, fetchImpl) {
  fetchImpl = fetchImpl || fetch;
  const origin = request.headers.get('Origin') || '';
  if (!allowedOrigins(env).includes(origin)) return J({ error: 'origin_not_allowed' }, 403);
  const cors = corsHeaders(origin), url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method === 'GET' && url.pathname === '/health') return J({ ok: true }, 200, cors);
  if (request.method !== 'POST' || url.pathname !== '/v1/json') return J({ error: 'not_found' }, 404, cors);
  const cl = Number(request.headers.get('content-length') || 0);
  if (cl > MAX_BODY) return J({ error: 'too_large' }, 413, cors);
  let raw; try { raw = await request.text(); } catch (e) { return J({ error: 'bad_request' }, 400, cors); }
  const v = validatePayload(raw);
  if (!v.ok) return J({ error: v.code }, v.status, cors);
  const lim = await checkLimits(env, v.device);
  if (!lim.ok) return J({ error: 'rate_limited', reason: lim.reason, retry_after: lim.retry }, 429, Object.assign({ 'retry-after': String(lim.retry) }, cors));
  const r = await callModel(env, v.prompt, fetchImpl);
  if (!r.ok) return J({ error: r.code }, r.status, cors);
  return J({ json: r.json }, 200, cors);
}
