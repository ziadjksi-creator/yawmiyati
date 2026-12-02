/* يومياتي — standalone runtime.
   Replaces the three claude.ai capabilities the page used (db, sample, dictation) so the same page runs as a normal website / installed PWA:
   - db        → local store (IndexedDB) that syncs to a private GitHub repo (one JSON file per collection, last-write-wins per document)
   - sample    → Google Gemini API, using the key the user types in Settings (kept on this device only)
   - dictation → the browser's SpeechRecognition
   Nothing secret is in this file. */
(function () {
  "use strict";
  var SET_KEY = "yw.settings.v1", DB_NAME = "yw-store", SHARDS_NOTE = "data";
  var S = {};
  try { S = JSON.parse(localStorage.getItem(SET_KEY) || "{}") || {}; } catch (e) {}
  function saveSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify(S)); } catch (e) {} }
  /* gemini-2.5-flash اتقفل (بيروح لـ Flash-Lite) — الموديل الحالي 3.8 Flash */
  if (!S.model || /^gemini-2\.5-flash$|^gemini-2\.0/.test(S.model)) S.model = "gemini-3.8-flash";
  if (!S.repo) S.repo = "ziadjksi-creator/yawmiyati-data";
  var $ = function (s) { return document.querySelector(s); };
  var toast = function (t) { var e = $("#toast"); if (!e) return; e.textContent = t; e.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("show"); }, 3200); };

  /* ================= local store ================= */
  var docs = {};            // path -> {d: data, u: updatedAt, x: true if deleted}
  var dirty = {};           // shard -> true
  var ready = null, saveT = null;
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
  }
  function idbGet(k) { return idb().then(function (db) { return new Promise(function (res, rej) { var q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; }); }); }
  function idbSet(k, v) { return idb().then(function (db) { return new Promise(function (res, rej) { var t = db.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = res; t.onerror = function () { rej(t.error); }; }); }); }
  function load() {
    if (ready) return ready;
    ready = idbGet("store").then(function (v) {
      if (v && v.docs) { docs = v.docs; dirty = v.dirty || {}; }
    }).catch(function () {
      try { var v = JSON.parse(localStorage.getItem("yw.store.fallback") || "null"); if (v) { docs = v.docs; dirty = v.dirty || {}; } } catch (e) {}
    });
    return ready;
  }
  function persist() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      var blob = { docs: docs, dirty: dirty };
      idbSet("store", blob).catch(function () { try { localStorage.setItem("yw.store.fallback", JSON.stringify(blob)); } catch (e) {} });
    }, 250);
  }
  var clone = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };
  var shardOf = function (p) { return p.split("/")[0]; };
  function touch(path, data, del) {
    docs[path] = del ? { x: true, u: Date.now() } : { d: clone(data), u: Date.now() };
    dirty[shardOf(path)] = true; persist(); scheduleSync(4000);
  }
  function snap(path) {
    var e = docs[path], ok = !!(e && !e.x), id = path.split("/").slice(1).join("/");
    return { id: id, exists: ok, data: function () { return ok ? clone(e.d) : undefined; } };
  }
  function docRef(path) {
    return {
      get: function () { return load().then(function () { return snap(path); }); },
      set: function (d) { return load().then(function () { touch(path, d); }); },
      delete: function () { return load().then(function () { touch(path, null, true); }); }
    };
  }
  function colRef(name) {
    var ord = null, lim = 1e9;
    var q = {
      orderBy: function (f, dir) { ord = [f, dir || "asc"]; return q; },
      limit: function (n) { lim = n; return q; },
      doc: function (id) { return docRef(name + "/" + id); },
      get: function () {
        return load().then(function () {
          var out = [], pre = name + "/";
          Object.keys(docs).forEach(function (p) { var e = docs[p]; if (!e.x && p.indexOf(pre) === 0 && p.indexOf("/", pre.length) < 0) out.push({ id: p.slice(pre.length), data: function () { return clone(e.d); }, _d: e.d }); });
          if (ord) {
            var f = ord[0], m = ord[1] === "desc" ? -1 : 1;
            out.sort(function (a, b) {
              var x = a._d[f], y = b._d[f];
              if (x === y) { var cx = a._d.createdAt || 0, cy = b._d.createdAt || 0; return (cy - cx) * m; }
              return (x > y ? 1 : -1) * m;
            });
          }
          return { docs: out.slice(0, lim).map(function (o) { return { id: o.id, data: o.data }; }), empty: !out.length };
        });
      }
    };
    return q;
  }
  var dbShim = { collection: colRef, doc: function (p) { return docRef(p); } };

  /* ================= GitHub sync ================= */
  var syncT = null, syncing = false, lastOk = 0, lastErr = "";
  var b64 = function (s) { return btoa(unescape(encodeURIComponent(s))); };
  var unb64 = function (s) { return decodeURIComponent(escape(atob(s.replace(/\n/g, "")))); };
  function gh(path, opt) {
    opt = opt || {};
    var h = { Authorization: "Bearer " + S.ghToken, Accept: opt.accept || "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    if (opt.body) h["Content-Type"] = "application/json";
    return fetch("https://api.github.com/repos/" + S.repo + "/contents/" + path, { method: opt.method || "GET", headers: h, body: opt.body, cache: "no-store" });
  }
  function chip(state, title) {
    var c = $("#syncChip"); if (!c) return;
    c.textContent = { off: "☁️ بدون مزامنة", busy: "⏳ بزامن…", ok: "☁️ متزامن", err: "⚠️ مشكلة مزامنة" }[state] || "";
    c.title = title || ""; c.dataset.s = state;
  }
  function syncOn() { return !!(S.ghToken && S.repo && /^[^/\s]+\/[^/\s]+$/.test(S.repo)); }
  function scheduleSync(ms) { if (!syncOn()) return; clearTimeout(syncT); syncT = setTimeout(sync, ms); }
  function mergeInto(local, remote) {
    var changedLocal = false, changedRemote = false, all = {};
    Object.keys(local).forEach(function (k) { all[k] = 1; }); Object.keys(remote).forEach(function (k) { all[k] = 1; });
    var out = {};
    Object.keys(all).forEach(function (k) {
      var a = local[k], b = remote[k];
      if (a && b) { if (a.u > b.u) { out[k] = a; changedRemote = true; } else if (b.u > a.u) { out[k] = b; changedLocal = true; } else out[k] = a; }
      else if (a) { out[k] = a; changedRemote = true; } else { out[k] = b; changedLocal = true; }
    });
    return { out: out, changedLocal: changedLocal, changedRemote: changedRemote };
  }
  function shardDocs(shard) { var o = {}; Object.keys(docs).forEach(function (p) { if (shardOf(p) === shard) o[p] = docs[p]; }); return o; }
  async function syncShard(shard, retry) {
    var file = SHARDS_NOTE + "/" + shard + ".json", remote = {}, sha = null;
    var r = await gh(file);
    if (r.status === 404) { remote = {}; }
    else if (r.ok) {
      var j = await r.json(); sha = j.sha;
      var txt = j.content ? unb64(j.content) : await (await gh(file, { accept: "application/vnd.github.raw+json" })).text();
      try { remote = (JSON.parse(txt) || {}).docs || {}; } catch (e) { remote = {}; }
    } else if (r.status === 401 || r.status === 403) throw new Error("التوكن مش مقبول أو مالوش صلاحية على المستودع (" + r.status + ")");
    else throw new Error("GitHub رجّع " + r.status + " (تأكد من اسم المستودع)");
    var m = mergeInto(shardDocs(shard), remote);
    if (m.changedLocal) { Object.keys(m.out).forEach(function (k) { docs[k] = m.out[k]; }); persist(); }
    if (m.changedRemote || !sha && Object.keys(m.out).length) {
      var body = JSON.stringify({ message: "sync " + shard + " " + new Date().toISOString(), content: b64(JSON.stringify({ docs: m.out })), sha: sha || undefined });
      var w = await gh(file, { method: "PUT", body: body });
      if (w.status === 409 || w.status === 422) { if (retry) throw new Error("تعارض في الحفظ، هجرّب تاني"); return syncShard(shard, true); }
      if (!w.ok) throw new Error("فشل الرفع إلى GitHub (" + w.status + ")");
    }
    return m.changedLocal;
  }
  var SHARDS = ["entries", "results", "speaking", "tests", "cdays", "srs", "chats", "meta", "challenge"];
  async function sync(force) {
    if (!syncOn() || syncing) return; if (!navigator.onLine) { chip("err", "مفيش إنترنت"); return; }
    syncing = true; chip("busy"); var pulled = false;
    try {
      await load();
      for (var i = 0; i < SHARDS.length; i++) { if (await syncShard(SHARDS[i])) pulled = true; delete dirty[SHARDS[i]]; }
      persist(); lastOk = Date.now(); lastErr = ""; chip("ok", "آخر مزامنة: " + new Date(lastOk).toLocaleTimeString("ar-EG"));
      if (pulled && typeof window.__ywRefresh === "function") window.__ywRefresh();
    } catch (e) { lastErr = e.message || String(e); chip("err", lastErr); if (force) toast("المزامنة: " + lastErr); }
    syncing = false;
  }
  window.__ywSync = sync;
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { scheduleSync(500); checkVersion(); } });
  setInterval(function () { if (!document.hidden) scheduleSync(100); }, 120000);
  window.addEventListener("online", function () { scheduleSync(500); });

  /* ================= Gemini ================= */
  function aiError(code, msg) { var e = new Error(msg); e.code = code; return e; }
  var FALLBACK = ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite"];
  function sseText(raw) {
    var out = [], push = function (j) { var ps = (((j && j.candidates || [])[0] || {}).content || {}).parts || []; ps.forEach(function (p) { if (p.text && !p.thought) out.push(p.text); }); };
    var t = raw.trim();
    if (t[0] === "[" || (t[0] === "{" && t.indexOf("data:") < 0)) { try { var j = JSON.parse(t); (Array.isArray(j) ? j : [j]).forEach(push); return out.join(""); } catch (e) {} }
    raw.split("\n").forEach(function (ln) { if (ln.indexOf("data:") === 0) { var s = ln.slice(5).trim(); if (s && s !== "[DONE]") { try { push(JSON.parse(s)); } catch (e) {} } } });
    return out.join("");
  }
  async function geminiCall(prompt, tried, noThink) {
    if (!S.gemini) throw aiError("not_granted", "حط مفتاح Gemini الأول من ⚙️ الإعدادات.");
    var model = tried && tried.length ? FALLBACK.filter(function (m) { return tried.indexOf(m) < 0; })[0] : S.model;
    if (!model) throw aiError("failed", "الموديل مش متاح. غيّره من ⚙️ الإعدادات.");
    var gc = { responseMimeType: "application/json", temperature: 0.4 };
    if (/2\.5-flash/.test(model)) gc.thinkingConfig = { thinkingBudget: 0 };
    else if (/gemini-3/.test(model) && !noThink) gc.thinkingConfig = { thinkingLevel: "low" };
    var ac = new AbortController(), timer, status = 0, raw = "";
    var timeout = new Promise(function (_, rej) { timer = setTimeout(function () { try { ac.abort(); } catch (e) {} rej(Object.assign(new Error("timeout"), { name: "TimeoutError" })); }, 45000); });
    var work = (async function () {
      var r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":streamGenerateContent?alt=sse", {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": S.gemini }, signal: ac.signal,
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: gc })
      });
      status = r.status;
      if (r.body && r.body.getReader && r.ok) {
        var rd = r.body.getReader(), dec = new TextDecoder();
        for (;;) { var c = await rd.read(); if (c.done) break; raw += dec.decode(c.value, { stream: true }); }
      } else raw = await r.text();
    })();
    try { await Promise.race([work, timeout]); }
    catch (e) {
      clearTimeout(timer); work.catch(function () {});
      var tt2 = (tried || []).concat([model]);
      if (tt2.length < 3) return geminiCall(prompt, tt2);
      throw aiError("failed", e && (e.name === "TimeoutError" || e.name === "AbortError") ? "Gemini مردّش في 45 ثانية (النت بطيء أو الموديل واقف). جرّب تاني." : "مقدرتش أوصل لـGemini: " + (e.message || e));
    }
    clearTimeout(timer);
    if (status === 429) { var t4 = (tried || []).concat([model]); if (t4.length < 3) return geminiCall(prompt, t4); throw aiError("rate_limited", "الحد المسموح من Gemini خلص مؤقتًا (المجاني). استنى دقيقة وجرّب."); }
    if (status === 400 || status === 403) {
      if (status === 400 && /thinking/i.test(raw) && !noThink) return geminiCall(prompt, tried, true);
      if (/API key|API_KEY|permission/i.test(raw)) throw aiError("not_granted", "مفتاح Gemini مش صحيح أو مالوش صلاحية.");
      throw aiError("failed", "طلب غير صالح (" + status + "): " + raw.slice(0, 120));
    }
    if (status === 404) { var tt = (tried || []).concat([model]); if (tt.length < 4) return geminiCall(prompt, tt); throw aiError("failed", "الموديل " + model + " مش موجود. غيّره من ⚙️."); }
    if (status >= 500) { var t5 = (tried || []).concat([model]); if (t5.length < 3) return geminiCall(prompt, t5); throw aiError("failed", "سيرفر Gemini مزدحم دلوقتي (" + status + "). جرّب بعد دقيقة."); }
    if (status < 200 || status >= 300) throw aiError("failed", "Gemini رجّع " + status);
    var text = sseText(raw).trim();
    if (!text && (tried || []).length < 2) return geminiCall(prompt, (tried || []).concat([model]));
    if (!text) throw aiError("failed", "Gemini رجّع رد فاضي، جرّب تاني");
    text = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var i = text.indexOf("{"), k = text.lastIndexOf("}"); if (i >= 0 && k > i) text = text.slice(i, k + 1);
    try { return JSON.parse(text); } catch (e) { throw aiError("failed", "الرد جه بصيغة غلط، جرّب تاني"); }
  }

  async function claudeCall(prompt) {
    var model = S.claudeModel || "claude-sonnet-5-5";
    var r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": S.claude, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model: model, max_tokens: 4096, temperature: 0.4, messages: [{ role: "user", content: prompt + "\n\nReply with a single valid JSON object only, no markdown fences, no text outside the JSON." }] })
    });
    if (r.status === 401 || r.status === 403) throw aiError("not_granted", "مفتاح Claude مش صحيح أو مالوش صلاحية.");
    if (r.status === 429) throw aiError("rate_limited", "الحد المسموح من Claude خلص مؤقتًا. استنى شوية وجرّب.");
    if (r.status === 404) throw aiError("failed", "الموديل " + model + " مش موجود. غيّره من ⚙️.");
    if (r.status === 400) { var t0 = await r.text(); throw aiError("failed", /credit|balance/i.test(t0) ? "رصيد Claude API خلص. اشحن من console.anthropic.com" : "طلب غير صالح: " + t0.slice(0, 120)); }
    if (!r.ok) throw aiError("failed", "Claude رجّع " + r.status);
    var j = await r.json(), text = ((j.content || []).filter(function (c) { return c.type === "text"; }).map(function (c) { return c.text; }).join("") || "").trim();
    text = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var i = text.indexOf("{"), k = text.lastIndexOf("}"); if (i >= 0 && k > i) text = text.slice(i, k + 1);
    try { return JSON.parse(text); } catch (e) { throw aiError("failed", "الرد جه بصيغة غلط، جرّب تاني"); }
  }
  /* ===== Worker خاص (اختياري): الترتيب Worker → مفتاحك → الخدمات المجانية ===== */
  var DEVK = "yw.devtoken.v1"; /* الاسم فيه token عشان النسخة الاحتياطية تستبعده */
  function deviceId() {
    var d = ""; try { d = localStorage.getItem(DEVK) || ""; } catch (e) {}
    if (!/^[a-z0-9-]{16,64}$/.test(d)) { var a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.floor(Math.random() * 256); }); d = Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); try { localStorage.setItem(DEVK, d); } catch (e) {} }
    return d;
  }
  function endpointOk(u) { return typeof u === "string" && (/^https:\/\/[^\s/]+(\/\S*)?$/.test(u) || /^http:\/\/localhost(:\d+)?(\/\S*)?$/.test(u)); }
  async function workerCall(prompt) {
    var base = String(S.aiEndpoint || "").replace(/\/+$/, ""), ac = new AbortController(), tm = setTimeout(function () { try { ac.abort(); } catch (e) {} }, 30000);
    try {
      var r = await fetch(base + "/v1/json", { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: String(prompt).slice(0, 12000), device: deviceId() }) });
      if (r.status === 429) { var j429 = {}; try { j429 = await r.json(); } catch (e) {} throw aiError("rate_limited", j429.reason === "daily" || j429.reason === "global" ? "الـ Worker وصل لحده اليومي" : "الـ Worker مشغول، استنى دقيقة"); }
      if (!r.ok) throw aiError("failed", "الـ Worker رجّع " + r.status);
      var j = await r.json(); if (!j || !j.json || typeof j.json !== "object") throw aiError("failed", "رد الـ Worker غلط"); return j.json;
    } finally { clearTimeout(tm); }
  }
  window.ywWorker = { ok: endpointOk, deviceId: deviceId };
  var lastEngine = "", freeBlockedUntil = 0;
  /* Pollinations مع إعادة محاولة بتدرّج (backoff): 0.8ث ثم 2ث، على 429 / 5xx / النت */
  async function freeCall(prompt) {
    var waits = [800, 2000, 4000], last;
    var left = Math.ceil((freeBlockedUntil - Date.now()) / 1000);
    if (left > 0) throw Object.assign(aiError("rate_limited", "الخدمة المجانية بتردّ مرة كل ~٤٥ ثانية. استنى " + left + " ثانية أو حط مفتاح من ⚙️."), { wait: left });
    for (var i = 0; i <= waits.length; i++) {
      try { return await freeCall1(prompt); }
      catch (e) { last = e; if (!e || !e.retry || i === waits.length) throw e; await new Promise(function (r) { setTimeout(r, waits[i]); }); }
    }
    throw last;
  }
  window.__ywFreeCall = freeCall;
  async function freeCall1(prompt, retried) {
    var ac = new AbortController(), timer, status = 0, raw = "";
    var timeout = new Promise(function (_, rej) { timer = setTimeout(function () { try { ac.abort(); } catch (e) {} rej(Object.assign(new Error("timeout"), { name: "TimeoutError" })); }, 45000); });
    var work = (async function () {
      var r = await fetch("https://text.pollinations.ai/openai/chat/completions", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal,
        body: JSON.stringify({ model: "openai-fast", temperature: 0.4, response_format: { type: "json_object" }, messages: [{ role: "system", content: "You are a careful English teacher for an Egyptian-Arabic speaker. Reply with a single valid JSON object only, no markdown." }, { role: "user", content: prompt }] })
      });
      status = r.status; raw = await r.text();
    })();
    try { await Promise.race([work, timeout]); }
    catch (e) { clearTimeout(timer); work.catch(function () {}); var ne = !(e && (e.name === "TimeoutError" || e.name === "AbortError")); throw Object.assign(aiError("failed", e && (e.name === "TimeoutError" || e.name === "AbortError") ? "الخدمة المجانية مردّتش في 45 ثانية. جرّب تاني." : "مقدرتش أوصل للخدمة المجانية: " + (e.message || e)), { retry: ne }); }
    clearTimeout(timer);
    if (status === 402) { freeBlockedUntil = Date.now() + 45000; throw Object.assign(aiError("rate_limited", "الخدمة المجانية وصلت حدها (رد واحد كل ~٤٥ ثانية). استنى شوية أو حط مفتاح من ⚙️."), { wait: 45, code: "rate_limited" }); }
    if (status === 429) throw Object.assign(aiError("rate_limited", "الخدمة المجانية مشغولة (حد الطلبات). استنى دقيقة وجرّب."), { retry: true });
    if (status >= 500) throw Object.assign(aiError("failed", "الخدمة المجانية رجّعت " + status), { retry: true });
    if (status < 200 || status >= 300) throw aiError("failed", "الخدمة المجانية رجّعت " + status);
    var text = "";
    try { text = (((JSON.parse(raw).choices || [])[0] || {}).message || {}).content || ""; } catch (e) {}
    text = String(text).trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var i = text.indexOf("{"), k = text.lastIndexOf("}"); if (i >= 0 && k > i) text = text.slice(i, k + 1);
    try { return JSON.parse(text); } catch (e) { throw aiError("failed", "الرد جه بصيغة غلط، جرّب تاني"); }
  }
  /* Puter.js — AI without any API key (user-pays, free starter allowance). github.com/HeyPuter/puter */
  var puterP = null;
  function puterLoad() {
    if (window.puter) return Promise.resolve(window.puter);
    if (puterP) return puterP;
    puterP = new Promise(function (res, rej) { var sc = document.createElement("script"); sc.src = "https://js.puter.com/v2/"; sc.onload = function () { window.puter ? res(window.puter) : rej(new Error("no puter")); }; sc.onerror = function () { puterP = null; rej(new Error("load")); }; document.head.appendChild(sc); setTimeout(function () { rej(new Error("timeout")); }, 15000); });
    return puterP;
  }
  async function puterSignedIn() { try { var p = await puterLoad(); return !!(p.auth && await p.auth.isSignedIn()); } catch (e) { return false; } }
  async function puterSignIn() { var p = await puterLoad(); try { await p.auth.signIn({ attempt_temp_user_creation: true }); } catch (e) { await p.auth.signIn(); } return puterSignedIn(); }
  /* Puter = البديل المجاني الموثّق (من غير مفتاح): بيجرب الموديل الحالي وبعدين القديم */
  async function puterChat(p, msg) { var ms = [S.puterModel || "gemini-3.5-flash", "gemini-2.5-flash"], e0; for (var i = 0; i < ms.length; i++) { try { return await p.ai.chat(msg, { model: ms[i] }); } catch (e) { e0 = e; } } throw e0; }
  async function puterCall(prompt) {
    if (S.puter === false) throw aiError("not_granted", "Puter مقفول");
    var p; try { p = await puterLoad(); } catch (e) { throw aiError("failed", "مقدرتش أحمّل Puter (النت؟)"); }
    if (!(await puterSignedIn())) throw aiError("not_granted", "ادخل Puter الأول من ⚙️ الإعدادات (مجاني، من غير مفتاح).");
    var r = await Promise.race([puterChat(p, "Reply with a single valid JSON object only, no markdown.\n\n" + prompt), new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, (prompt.length > 1200 || /\b(\d{1,2}) (questions|items|vocab)|questions|scripts/.test(prompt)) ? 60000 : 25000); })]).catch(function (e) { throw aiError("failed", "Puter: " + ((e && (e.message || e.error && e.error.message)) || "فشل")); });
    var text = typeof r === "string" ? r : (r && r.message && (typeof r.message.content === "string" ? r.message.content : (r.message.content || []).map(function (c) { return c.text || ""; }).join(""))) || (r && r.text) || "";
    text = String(text).trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    var i = text.indexOf("{"), k = text.lastIndexOf("}"); if (i >= 0 && k > i) text = text.slice(i, k + 1);
    try { return JSON.parse(text); } catch (e) { throw aiError("failed", "رد Puter جه بصيغة غلط"); }
  }
  window.ywBackup = {
    exp: function () { return load().then(function () { var ls = {}; for (var i = 0; i < localStorage.length; i++) { var key = localStorage.key(i); if (/^yw\./.test(key) && key !== SET_KEY && !/key|token|secret/i.test(key)) ls[key] = localStorage.getItem(key); } return JSON.stringify({ app: "yawmiyati", v: 1, at: Date.now(), docs: docs, ls: ls }); }); },
    imp: function (txt) { return load().then(function () { var o = JSON.parse(txt); if (!o || o.app !== "yawmiyati" || !o.docs) throw new Error("bad"); Object.keys(o.docs).forEach(function (p) { var a = docs[p], b = o.docs[p]; if (!a || (b.u || 0) > (a.u || 0)) { docs[p] = b; dirty[shardOf(p)] = true; } }); Object.keys(o.ls || {}).forEach(function (key) { if (/^yw\./.test(key) && key !== SET_KEY && !/key|token|secret/i.test(key) && localStorage.getItem(key) == null) localStorage.setItem(key, o.ls[key]); }); persist(); return Object.keys(o.docs).length; }); }
  };
  window.ywPuter = { signedIn: puterSignedIn, signIn: puterSignIn };
  /* حالة المحرك في مكان واحد + تسمية موحدة في كل الشاشات */
  var ENG = { Worker: "Worker (خاص بيك)", Claude: "Claude (مفتاحك)", Gemini: "Gemini (مفتاحك)", Puter: "Puter (مجاني)", free: "Pollinations (مجاني)" };
  window.ywAI = { engine: "", name: "", ok: null, at: 0, err: "" };
  window.ywAIName = function (k) { return ENG[k] || k || "—"; };
  function setAI(k, ok, err) { var A = window.ywAI; A.engine = k || A.engine; A.name = ENG[A.engine] || ""; A.ok = ok; A.at = Date.now(); A.err = err ? String(err.message || err).slice(0, 120) : ""; try { document.dispatchEvent(new CustomEvent("yw-ai", { detail: A })); } catch (e) {} aiChip(); }
  function aiChip() { var c = $("#aiChip"); if (!c) return; var A = window.ywAI; c.textContent = A.ok === null ? "🤖 —" : A.ok ? "🤖 " + (A.name || "شغال") : "🤖 واقف ⚠️"; c.title = A.ok === false ? "المراجعة الذكية مش متاحة دلوقتي: " + A.err : "محرك الذكاء: " + (A.name || "لسه ماتجربش"); c.classList.toggle("bad", A.ok === false); }
  window.ywSetAI = setAI;
  document.addEventListener("DOMContentLoaded", function () { aiChip(); var c = $("#aiChip"); if (c) c.addEventListener("click", function () { openSettings(); }); });
  /* طابور + منع تكرار: نفس الطلب شغال دلوقتي → ينتظر نفس النتيجة؛ الطلبات بتتنفذ واحد ورا التاني */
  var inflight = {}, chain = Promise.resolve();
  function gemini(prompt, tried) {
    var key = String(prompt); if (inflight[key]) return inflight[key];
    var run = chain.then(function () { return gemini1(prompt, tried); });
    chain = run.catch(function () {});
    var p = run.finally(function () { delete inflight[key]; }); inflight[key] = p; return p;
  }
  window.ywAIQueue = { pending: function () { return Object.keys(inflight).length; } };
  async function gemini1(prompt, tried) {
    try { var r = await gemini0(prompt, tried); setAI(lastEngine, true); return r; } catch (e) { setAI(lastEngine || (S.claude ? "Claude" : S.gemini ? "Gemini" : "free"), false, e); throw e; }
  }
  async function gemini0(prompt, tried) {
    lastEngine = "";
    var useFree = S.free !== false, firstErr = null;
    if (S.aiEndpoint && endpointOk(S.aiEndpoint)) { try { var rw = await workerCall(prompt); lastEngine = "Worker"; return rw; } catch (e) { firstErr = firstErr || e; } }
    if (S.claude) { try { var rc = await claudeCall(prompt); lastEngine = "Claude"; return rc; } catch (e) { firstErr = e; if (!useFree) throw e; } }
    else if (S.gemini) { try { var rg = await geminiCall(prompt, tried); lastEngine = "Gemini"; return rg; } catch (e) { firstErr = e; if (!useFree) throw e; } }
    else if (!useFree) throw aiError("not_granted", "حط مفتاح Claude أو Gemini من ⚙️، أو فعّل الخدمة المجانية.");
    if (!S.claude && !S.gemini) { try { var rp = await puterCall(prompt); lastEngine = "Puter"; return rp; } catch (ep) { if (!firstErr) firstErr = null; } }
    try { var rf = await freeCall(prompt); lastEngine = "free"; return rf; } catch (e2) { throw firstErr || e2; }
  }
  var sampleShim = { json: function (prompt) { return gemini(prompt); } };

  /* ================= speech recognition ================= */
  function makeNativeDictation(P) {
    var cbP = function () {}, cbF = function () {}, cbS = function () {}, active = false, last = "", wired = false;
    function wire() {
      if (wired) return; wired = true;
      P.addListener("partialResults", function (d) { last = ((d && d.matches && d.matches[0]) || "").trim(); cbP({ text: last }); });
      P.addListener("listeningState", function (d) {
        if (d && d.status === "stopped") {
          if (last) { cbF({ text: last }); last = ""; cbP({ text: "" }); }
          if (active) { setTimeout(function () { if (active) P.start({ language: "en-US", partialResults: true, popup: false }).catch(function () { active = false; cbS({ state: "idle" }); }); }, 150); }
          else cbS({ state: "idle" });
        }
      });
    }
    return {
      onPartial: function (f) { cbP = f; }, onFinal: function (f) { cbF = f; }, onState: function (f) { cbS = f; },
      start: async function () {
        var a = await P.available(); if (!a || !a.available) throw Object.assign(new Error("no speech"), { code: "failed" });
        var perm = await P.requestPermissions(); if (!perm || perm.speechRecognition !== "granted") throw Object.assign(new Error("denied"), { code: "not_granted" });
        wire(); active = true; last = "";
        await P.start({ language: "en-US", partialResults: true, popup: false }); cbS({ state: "listening" });
      },
      stop: async function () { active = false; try { await P.stop(); } catch (e) {} cbS({ state: "idle" }); }
    };
  }
  function makeDictation() {
    var NP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition;
    if (NP && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return makeNativeDictation(NP);
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
    var rec = null, cbP = function () {}, cbF = function () {}, cbS = function () {}, on = false;
    return {
      onPartial: function (f) { cbP = f; }, onFinal: function (f) { cbF = f; }, onState: function (f) { cbS = f; },
      start: function () {
        return new Promise(function (res, rej) {
          try {
            rec = new SR(); rec.lang = "en-US"; rec.interimResults = true; rec.continuous = true; var started = false;
            rec.onstart = function () { started = true; on = true; cbS({ state: "listening" }); res(); };
            rec.onresult = function (ev) {
              var interim = "";
              for (var i = ev.resultIndex; i < ev.results.length; i++) { var r = ev.results[i]; if (r.isFinal) cbF({ text: r[0].transcript.trim() }); else interim += r[0].transcript; }
              cbP({ text: interim.trim() });
            };
            rec.onerror = function (e) { if (!started) rej(Object.assign(new Error(e.error), { code: e.error === "not-allowed" || e.error === "service-not-allowed" ? "not_granted" : "failed" })); };
            rec.onend = function () { on = false; cbS({ state: "idle" }); };
            rec.start();
          } catch (e) { rej(e); }
        });
      },
      stop: function () { return new Promise(function (res) { try { if (rec && on) { var f = rec.onend; rec.onend = function () { f && f(); res(); }; setTimeout(res, 1500); rec.stop(); } else res(); } catch (e) { res(); } }); }
    };
  }

  /* what the page calls instead of claude.use(...) */
  window.claude = { use: function (n) { return Promise.resolve().then(function () { if (n === "db") return load().then(function () { return dbShim; }); if (n === "sample") return sampleShim; if (n === "dictation") { var d = makeDictation(); if (!d) throw new Error("no speech"); return d; } throw new Error("unknown capability " + n); }); } };

  /* ================= auto-update ================= */
  var myVer = null;
  function ywBusy() {
    try {
      if (document.querySelector(".vc-st,.modal,#coachBar,#trkBar")) return true;
      /* التحديث بيتطبق في الرئيسية بس — عمره ما يقطع درس أو تمرين */
      if (((location.hash || "#today").slice(1) || "today") !== "today") return true;
      var main = document.getElementById("main"); if (main && /⏳|بقيّم|بيحلّل|بحلّل|بيسمعك|بيتكلم/.test(main.innerText.slice(0, 4000))) return true;
      return Array.prototype.some.call(document.querySelectorAll("textarea,input[type=text],input:not([type])"), function (x) { return x.value && x.value.trim(); });
    } catch (e) { return false; }
  }
  window.ywBusy = ywBusy;
  function applyUpdate(msg) {
    if (ywBusy()) {
      if (!window.__ywPendingReload) { window.__ywPendingReload = true; toast("فيه تحديث جديد — هيتطبق أول ما تخلّص اللي بتعمله"); }
      return;
    }
    toast(msg); setTimeout(function () { location.reload(); }, 900);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden && window.__ywPendingReload) location.reload(); });
  setInterval(function () { if (window.__ywPendingReload && !ywBusy()) { window.__ywPendingReload = false; toast("بحمّل التحديث…"); setTimeout(function () { location.reload(); }, 900); } }, 15000);
  function checkVersion() {
    fetch("version.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
      if (!v || !v.v) return;
      var bm = document.querySelector('meta[name=build]'), mb = bm ? Number(bm.content) : 0;
      if (v.n && mb && Number(v.n) !== mb && !sessionStorage.getItem("yw.rl" + v.n)) {
        sessionStorage.setItem("yw.rl" + v.n, "1");
        (window.caches ? caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }) : Promise.resolve()).then(function () { applyUpdate("إصدار جديد " + v.n + "… بحمّله"); }); return; }
      if (myVer === null) { myVer = v.v; return; }
      if (v.v !== myVer) {
        applyUpdate("تحديث جديد… بحمّله");
      }
    }).catch(function () {});
  }
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").then(function (reg) { reg.update().catch(function () {}); }).catch(function () {}); });
  }
  checkVersion(); setInterval(function () { if (!document.hidden) checkVersion(); }, 5 * 60000);
  /* coming back to the app (tab shown / APK resumed) checks for a new version right away instead of waiting up to 5 minutes */
  var lastChk = Date.now();
  function chkSoon() { if (Date.now() - lastChk > 30000) { lastChk = Date.now(); checkVersion(); } }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) chkSoon(); });
  try { var CA = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App; if (CA && CA.addListener) CA.addListener("resume", chkSoon); } catch (e) {}

  /* ================= settings dialog ================= */
  function mk(tag, attrs, kids) { var e = document.createElement(tag); for (var k in (attrs || {})) { if (k === "text") e.textContent = attrs[k]; else if (k === "class") e.className = attrs[k]; else if (k === "on") for (var ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); else if (attrs[k] !== null) e.setAttribute(k, attrs[k]); } (kids || []).forEach(function (c) { if (c) e.append(c.nodeType ? c : document.createTextNode(c)); }); return e; }
  function openSettings() {
    var m = mk("div", { class: "modal", role: "dialog" }), card = mk("div", { class: "card", style: "max-height:90vh;overflow:auto" });
    var inp = function (id, label, val, type, ph, note) { return mk("label", { style: "display:block;margin-top:12px" }, [mk("b", { text: label }), note ? mk("div", { class: "mute", style: "font-size:12px", text: note }) : null, mk("input", { id: id, type: type || "text", value: val || "", placeholder: ph || "", autocomplete: "off", dir: "ltr", style: "margin-top:4px" })]); };
    var out = mk("div", { class: "mute", style: "margin-top:10px;white-space:pre-line" });
    card.append(mk("h2", { text: "⚙️ الإعدادات" }), mk("button", { class: "btn", type: "button", style: "width:100%;margin:6px 0 10px", on: { click: function () { m.remove(); if (window.openHealth) window.openHealth(); } }, text: "🩺 فحص الأذونات والإشعارات والصوت" }),
      mk("p", { class: "mute", text: "المفاتيح بتتخزن على الجهاز ده بس، مش بتتحط في الكود ولا بتترفع لأي مكان غير Google (للـAI) وGitHub (للمزامنة)." }),
      mk("h3", { text: "🤖 الذكاء الاصطناعي", style: "margin-top:14px" }),
      mk("label", { style: "display:flex;gap:8px;align-items:flex-start;margin-top:12px" }, [mk("input", { id: "set-f", type: "checkbox", style: "margin-top:4px", checked: S.free !== false ? "checked" : null }), mk("span", {}, [mk("b", { text: "الخدمة المجانية (بدون مفتاح)" }), mk("div", { class: "mute", style: "font-size:12px", text: "بتشتغل لوحدها لو مفيش مفتاح أو لو Gemini/Claude وقفوا. نص يوميتك بيتبعت لخدمة Pollinations المفتوحة. ماتكتبش بيانات شغل أو أسرار." })])]),
      mk("div", { class: "card", style: "background:var(--brand-soft);margin-top:10px" }, [mk("b", { text: "🔓 بديل المفتاح: Puter (مجاني)" }), mk("div", { class: "mute", style: "font-size:13px;margin:4px 0", text: "تسجّل دخول مرة واحدة بحساب Puter مجاني، وبعدها التصحيح والمقابلات والكلمات الجديدة تشتغل من غير أي مفتاح. (بيستخدم Gemini عن طريق Puter.)" }), mk("div", { id: "puter-st", class: "mute", text: "الحالة: بشيّك…" }), mk("button", { class: "btn", style: "margin-top:6px", on: { click: async function () { var st = $("#puter-st"); st.textContent = "بفتح تسجيل الدخول…"; try { var ok = await puterSignIn(); st.textContent = ok ? "✅ داخل. الذكاء الاصطناعي شغال من غير مفتاح" : "❌ ماتسجلش. جرّب تاني"; } catch (e) { st.textContent = "❌ " + (e && e.message || "فشل. لو على التطبيق، افتح الموقع من متصفح Chrome وسجّل دخول مرة."); } } } }, ["🔑 ادخل Puter"])]),
      inp("set-w", "AI Endpoint (اختياري — Worker خاص بيك)", S.aiEndpoint || "", "text", "https://yawmiyati-ai.<حسابك>.workers.dev", "فاضي = مش مستخدم. لو اتحط بيتجرّب الأول، ولو وقع بنكمل بمفتاحك ثم الخدمات المجانية. مفيش مفتاح بيتحط هنا (المفاتيح على الـ Worker نفسه)."),
      inp("set-c", "Claude API key (لو اتحط، هو اللي بيصحّح)", S.claude, "password", "sk-ant-…", "من console.anthropic.com ← API Keys (محتاج رصيد). اشتراك Claude العادي مش بيفتح API"),
      inp("set-cm", "موديل Claude", S.claudeModel || "claude-sonnet-5-5", "text", "claude-sonnet-5-5", "الأرخص: claude-haiku-5-5"),
      inp("set-g", "Gemini API key", S.gemini, "password", "AIza…", "من aistudio.google.com ← Get API key"),
      inp("set-m", "اسم الموديل", S.model, "text", "gemini-3.8-flash", "لو وقف الموديل غيّره (مثلًا gemini-3.5-flash أو gemini-3.5-flash-lite)"),
      mk("h3", { text: "☁️ المزامنة بين الأجهزة (GitHub)", style: "margin-top:18px" }),
      inp("set-r", "المستودع الخاص بالبيانات", S.repo, "text", "owner/yawmiyati-data", "لازم يكون Private"),
      inp("set-t", "GitHub token", S.ghToken, "password", "github_pat_…", "Fine-grained token على المستودع ده بس، صلاحية Contents: Read and write"),
      out,
      mk("div", { class: "row", style: "margin-top:14px" }, [
        mk("button", { class: "btn", on: { click: function () { apply(); out.textContent = "اتحفظت ✅"; } } }, ["حفظ"]),
        mk("button", { class: "btn ghost", on: { click: async function () { apply(); out.textContent = "بجرّب الـAI…"; try { var r = await gemini('Return JSON {"ok":true,"say":"hello"}'); out.textContent = "شغال ✅ عن طريق: " + lastEngine; } catch (e) { out.textContent = "❌ " + e.message; } } } }, ["جرّب الـAI"]),
        mk("button", { class: "btn ghost", on: { click: async function () { apply(); out.textContent = "بزامن…"; await sync(true); out.textContent = lastErr ? "❌ " + lastErr : "المزامنة تمام ✅"; } } }, ["زامن دلوقتي"]),
        mk("button", { class: "btn ghost", on: { click: async function () {
          apply(); var L = []; var t0 = Date.now();
          try { var v = await fetch("version.json?_=" + Date.now()).then(function (r) { return r.json(); }); L.push("إصدار: " + v.v); } catch (e) { L.push("إصدار: مش عارف أقرأه (" + e.message + ")"); }
          L.push("منصة: " + ((window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) ? "APK" : "متصفح") + " | نت: " + (navigator.onLine ? "تمام" : "مقطوع"));
          L.push("مفتاح: " + (S.claude ? "Claude" : S.gemini ? "Gemini (" + S.gemini.length + " حرف، موديل " + S.model + ")" : "مفيش"));
          L.push("قاعدة البيانات: " + (typeof db !== "undefined" && db ? "شغالة" : "مش شغالة") + " | يوميات محفوظة: " + (typeof entries !== "undefined" ? entries.length : "؟"));
          out.textContent = L.join("\n") + "\nبجرّب تصحيح حقيقي…";
          try {
            var r = await askJSON('Correct this learner text and return JSON {"score":number 0-10,"corrected_text":"...","mistakes":[{"wrong":"","correct":"","type":""}]}\nText: "Today I go to work early and I have many meeting with my manager."');
            L.push("التصحيح ✅ (" + window.ywAIName(lastEngine) + ") درجة " + r.score + " في " + Math.round((Date.now() - t0) / 100) / 10 + " ثانية | " + (r.mistakes || []).length + " أخطاء");
          } catch (e) { L.push("التصحيح ❌ " + (e.code || "") + " " + (e.message || e)); }
          out.textContent = L.join("\n");
        } } }, ["تشخيص"]),
        mk("button", { class: "btn ghost", on: { click: function () { m.remove(); if (window.openPlacement) window.openPlacement(); } } }, ["🎯 أعد اختبار المستوى"]),
        mk("button", { class: "btn ghost", on: { click: function () { m.remove(); if (window.ywVoicePicker) window.ywVoicePicker(); } } }, ["🔊 صوت المدرب"]),
        mk("button", { class: "btn ghost", on: { click: function () { m.remove(); if (window.ywReportIssue) window.ywReportIssue(); } } }, ["🐞 تقرير مشكلة"]),
        mk("button", { class: "btn ghost", on: { click: function () { m.remove(); } } }, ["إغلاق"])]));
    setTimeout(function () { var st = $("#puter-st"); if (st) puterSignedIn().then(function (ok) { st.textContent = ok ? "الحالة: ✅ داخل" : "الحالة: مش داخل (دوس ادخل)"; }); }, 600);
    function apply() { var ep = ($("#set-w") && $("#set-w").value.trim()) || ""; S.aiEndpoint = endpointOk(ep) ? ep.replace(/\/+$/, "") : ""; if (ep && !S.aiEndpoint) toast("عنوان الـ Worker لازم يبدأ بـ https://"); S.free = !!($("#set-f") && $("#set-f").checked); S.claude = $("#set-c").value.trim(); S.claudeModel = $("#set-cm").value.trim() || "claude-sonnet-5-5"; S.gemini = $("#set-g").value.trim(); S.model = $("#set-m").value.trim() || "gemini-3.6-flash"; S.repo = $("#set-r").value.trim(); S.ghToken = $("#set-t").value.trim(); saveSettings(); chip(syncOn() ? "ok" : "off"); }
    m.append(card); m.addEventListener("click", function (e) { if (e.target === m) m.remove(); }); document.body.append(m);
  }
  document.addEventListener("DOMContentLoaded", function () {
    var b = $("#setBtn"); if (b) b.addEventListener("click", openSettings);
    chip(syncOn() ? "busy" : "off");
    var c = $("#syncChip"); if (c) c.addEventListener("click", function () { if (syncOn()) sync(true); else openSettings(); });
    load().then(function () { if (syncOn()) sync(); else if (!S.gemini && !S.claude && S.free === false) setTimeout(function () { toast("أهلًا! افتح ⚙️ وحط مفتاح عشان التصحيح يشتغل"); }, 2500); });
  });
})();
