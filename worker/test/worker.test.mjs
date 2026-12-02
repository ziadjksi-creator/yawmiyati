// node worker/test/worker.test.mjs — اختبارات الـ Worker بـ mocks (من غير نت ولا مفاتيح حقيقية)
import { handle, validatePayload, _resetMem, MAX_BODY } from '../src/core.js';
let bad = []; const ok = (c, n, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + (i || ''))); if (!c) bad.push(n); };
const ORI = 'https://ziadjksi-creator.github.io', DEV = 'abcdef0123456789abcdef';
const SECRET = 'sk-ant-SECRET-SHOULD-NEVER-LEAK';
const req = (body, o = {}) => new Request('https://w.example/v1/json', { method: o.method || 'POST', headers: Object.assign({ 'Origin': o.origin === undefined ? ORI : o.origin, 'content-type': 'application/json' }, o.headers || {}), body: o.method === 'OPTIONS' || o.method === 'GET' ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
const good = (p = 'hello world') => ({ prompt: p, device: DEV });
const up = (obj, status = 200) => async () => new Response(JSON.stringify(obj), { status });
const anth = j => up({ content: [{ type: 'text', text: typeof j === 'string' ? j : JSON.stringify(j) }] });
const env = (x = {}) => Object.assign({ ANTHROPIC_API_KEY: SECRET }, x);
const body = async r => { try { return await r.json(); } catch (e) { return null; } };
const logs = []; const oc = console.log, oe = console.error, ow = console.warn;
const spy = () => { console.log = (...a) => logs.push(a.join(' ')); console.error = (...a) => logs.push(a.join(' ')); console.warn = (...a) => logs.push(a.join(' ')); };
const unspy = () => { console.log = oc; console.error = oe; console.warn = ow; };

// CORS
_resetMem();
let r = await handle(req(good(), { method: 'OPTIONS' }), env(), anth({ a: 1 }));
ok(r.status === 204 && r.headers.get('Access-Control-Allow-Origin') === ORI, 'preflight ok for github.io');
for (const o of ['capacitor://localhost', 'https://localhost']) { r = await handle(req(good(), { method: 'OPTIONS', origin: o }), env(), anth({})); ok(r.status === 204 && r.headers.get('Access-Control-Allow-Origin') === o, 'origin allowed: ' + o); }
for (const o of ['https://evil.example', 'http://ziadjksi-creator.github.io', 'https://ziadjksi-creator.github.io.evil.com', '', 'null']) { r = await handle(req(good(), { origin: o }), env(), anth({})); ok(r.status === 403 && !r.headers.get('Access-Control-Allow-Origin'), 'origin rejected: "' + o + '"'); }
r = await handle(req(good(), { origin: 'http://localhost:8123' }), env({ EXTRA_ORIGINS: 'http://localhost:8123' }), anth({ a: 1 })); ok(r.status === 200, 'EXTRA_ORIGINS honoured');
r = await handle(req(good()), env(), anth({ a: 1 })); ok(r.headers.get('Access-Control-Allow-Origin') === ORI && r.headers.get('Vary') === 'Origin', 'CORS headers on success');

// payload validation
_resetMem();
const cases = [['not json{', 400, 'bad_json'], ['[]', 400, 'bad_request'], ['null', 400, 'bad_request'], [{ device: DEV }, 400, 'bad_prompt'], [{ prompt: 5, device: DEV }, 400, 'bad_prompt'], [{ prompt: ' ', device: DEV }, 400, 'bad_prompt'],
  [{ prompt: 'hello', device: 'short' }, 400, 'bad_device'], [{ prompt: 'hello', device: 'UPPERCASE-NOT-ALLOWED-12345' }, 400, 'bad_device'], [{ prompt: 'hello', device: DEV + '!!' }, 400, 'bad_device'], [{ prompt: 'hello' }, 400, 'bad_device'],
  [{ prompt: 'x'.repeat(12001), device: DEV }, 413, 'prompt_too_long'], ['x'.repeat(MAX_BODY + 1), 413, 'too_large']];
for (const [b, st, code] of cases) { r = await handle(req(b), env(), anth({ a: 1 })); const j = await body(r); ok(r.status === st && j && j.error === code, 'invalid payload → ' + st + ' ' + code + ' (' + String(JSON.stringify(b)).slice(0, 25) + ')', r.status + ' ' + JSON.stringify(j)); }
r = await handle(new Request('https://w.example/v1/json', { method: 'POST', headers: { Origin: ORI, 'content-length': String(MAX_BODY + 5) }, body: 'x' }), env(), anth({})); ok(r.status === 413, 'content-length over limit rejected early');
r = await handle(req('', { method: 'GET' }), env(), anth({})); ok(r.status === 404, 'GET /v1/json → 404');
r = await handle(new Request('https://w.example/health', { method: 'GET', headers: { Origin: ORI } }), env(), anth({})); const hj = await body(r); ok(r.status === 200 && hj.ok === true && !JSON.stringify(hj).includes(SECRET), 'health ok, no secrets');
ok(validatePayload(JSON.stringify(good())).ok, 'validatePayload accepts good');

// success + JSON extraction
_resetMem();
r = await handle(req(good()), env(), anth({ reply: 'hi' })); let j = await body(r); ok(r.status === 200 && j.json.reply === 'hi', 'happy path returns json');
r = await handle(req(good()), env(), anth('```json\n{"x":1}\n```')); j = await body(r); ok(j.json && j.json.x === 1, 'fenced JSON from model is parsed');
r = await handle(req(good()), env(), anth('sorry I cannot')); j = await body(r); ok(r.status === 502 && j.error === 'upstream_bad_json', 'non-JSON model output → 502 upstream_bad_json');

// upstream failures never leak key/body
_resetMem();
for (const [st, code] of [[401, 'upstream_failed'], [500, 'upstream_failed'], [429, 'upstream_busy']]) {
  r = await handle(req(good()), env(), up({ error: 'details with ' + SECRET }, st)); const t = await r.text(); ok(r.status === 502 && t.includes(code) && !t.includes(SECRET), 'upstream ' + st + ' → 502 ' + code + ', no leak'); }
r = await handle(req(good()), env(), async () => { throw new Error('boom ' + SECRET); }); let t = await r.text(); ok(r.status === 502 && !t.includes(SECRET), 'fetch throws → 502, no leak');
r = await handle(req(good()), env({ TIMEOUT_MS: '30' }), (u, o) => new Promise((res, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('a'), { name: 'AbortError' }))))); ok(r.status === 504, 'hanging upstream → 504 timeout');
r = await handle(req(good()), {}, anth({})); j = await body(r); ok(r.status === 500 && j.error === 'misconfigured', 'no secret configured → 500 misconfigured (generic)');
// key only in header to upstream, never in body
let seen; await handle(req(good('my private prompt text')), env(), async (u, o) => { seen = { u, o }; return new Response(JSON.stringify({ content: [{ type: 'text', text: '{"a":1}' }] }), { status: 200 }); });
ok(seen.o.headers['x-api-key'] === SECRET && !seen.o.body.includes(SECRET) && String(seen.u).startsWith('https://api.anthropic.com/'), 'secret sent only as header to Anthropic');
// gemini provider
let gseen; r = await handle(req(good()), { GEMINI_API_KEY: 'g-key' }, async (u, o) => { gseen = { u: String(u), o }; return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"g":1}' }] } }] }), { status: 200 }); }); j = await body(r);
ok(j.json && j.json.g === 1 && gseen.u.includes('generativelanguage.googleapis.com') && !gseen.u.includes('g-key') && gseen.o.headers['x-goog-api-key'] === 'g-key', 'gemini fallback works, key in header not URL');

// rate limits (memory mode)
_resetMem();
let st = []; for (let i = 0; i < 12; i++) { r = await handle(req(good('p' + i)), env({ LIMIT_PER_MINUTE: '10' }), anth({ a: 1 })); st.push(r.status); }
ok(st.slice(0, 10).every(s => s === 200) && st[10] === 429 && st[11] === 429, 'per-minute limit: 10 ok then 429', st.join());
r = await handle(req(good()), env({ LIMIT_PER_MINUTE: '10' }), anth({})); j = await body(r); ok(j.reason === 'minute' && Number(r.headers.get('retry-after')) > 0 && j.retry_after > 0, '429 has reason + retry-after');
r = await handle(req({ prompt: 'hello', device: 'zzzzzzzzzzzzzzzzzzzz' }), env({ LIMIT_PER_MINUTE: '10' }), anth({ a: 1 })); ok(r.status === 200, 'another device is not affected');
_resetMem(); st = []; for (let i = 0; i < 6; i++) { r = await handle(req(good()), env({ LIMIT_PER_DAY: '5', LIMIT_PER_MINUTE: '100' }), anth({ a: 1 })); st.push(r.status); }
j = await body(r); ok(st.slice(0, 5).every(s => s === 200) && st[5] === 429 && j.reason === 'daily', 'daily limit per device', st.join());
_resetMem(); st = []; for (let i = 0; i < 4; i++) { r = await handle(req({ prompt: 'hello', device: 'device' + i + 'aaaaaaaaaaaaaaaa' }), env({ LIMIT_GLOBAL_PER_DAY: '3', LIMIT_PER_MINUTE: '100' }), anth({ a: 1 })); st.push(r.status); }
j = await body(r); ok(st.slice(0, 3).every(s => s === 200) && st[3] === 429 && j.reason === 'global', 'global daily cap across devices', st.join());
// invalid requests don't consume quota
_resetMem(); for (let i = 0; i < 30; i++) await handle(req({ prompt: '', device: DEV }), env(), anth({})); r = await handle(req(good()), env({ LIMIT_PER_MINUTE: '10' }), anth({ a: 1 })); ok(r.status === 200, 'rejected payloads do not use quota');

// KV mode: counters keyed by hash, never contain prompt text/device id
_resetMem(); const kv = new Map(), KV = { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } };
const SECRETPROMPT = 'TOP-SECRET-USER-TEXT-12345';
await handle(req(good(SECRETPROMPT)), env({ RATE: KV }), anth({ a: 1 }));
const dump = JSON.stringify([...kv.entries()]); ok(kv.size >= 3 && !dump.includes(SECRETPROMPT) && !dump.includes(DEV), 'KV stores only hashed counters (no prompt, no raw device id)');
for (let i = 0; i < 12; i++) await handle(req(good()), env({ RATE: KV, LIMIT_PER_MINUTE: '10' }), anth({ a: 1 })); r = await handle(req(good()), env({ RATE: KV, LIMIT_PER_MINUTE: '10' }), anth({})); ok(r.status === 429, 'KV-backed limit works');

// no user text in logs
_resetMem(); spy(); await handle(req(good(SECRETPROMPT)), env(), anth({ a: 1 })); await handle(req(good(SECRETPROMPT)), env(), up({}, 500)); unspy();
ok(!logs.join('\n').includes(SECRETPROMPT) && !logs.join('\n').includes(SECRET), 'user text and secret never logged');
// response never echoes prompt
r = await handle(req(good(SECRETPROMPT)), env(), anth({ a: 1 })); t = await r.text(); ok(!t.includes(SECRETPROMPT), 'response does not echo prompt');

console.log(bad.length ? 'WORKER FAIL ' + bad.join(' | ') : 'WORKER ALL PASS'); process.exit(bad.length ? 1 : 0);
