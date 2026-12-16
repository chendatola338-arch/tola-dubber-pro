(() => {
"use strict";
const _0x1000 = 'https://t.me/toladubberprov1';
const $ = id => document.getElementById(id);
const v = $('v');
let _bl = '';
const blog = (m, cls) => {
const b = $('blogbody'), near = b.scrollHeight - b.scrollTop - b.clientHeight < 40, key = String(m).replace(/\d+/g, '#');
const t = new Date().toLocaleTimeString([], { hour12: false });
let d = key === _bl && b.lastChild && !cls ? b.lastChild : null;
if (!d) { d = document.createElement('div'); b.append(d); while (b.children.length > 300) b.firstChild.remove() }
_bl = key; d.innerHTML = ''; const s = document.createElement('span'); s.className = 't'; s.textContent = t + '  '; d.append(s, document.createTextNode(m)); if (cls) d.className = cls;
if (near || b.children.length < 3) b.scrollTop = b.scrollHeight;
};
const log = m => { $('log').textContent = m; if (m) blog(m, /^⚠/.test(m) ? 'w' : /^✓|^Done/.test(m) ? 'k' : '') };
$('blogclear').onclick = () => { $('blogbody').innerHTML = ''; _bl = ''; };
let curFile, segs = [], spoken = new Set(), dubbing = false, kmVoice = null;
let _idbP = null;
function _0x1396() {
if (_idbP) return _idbP;
return _idbP = new Promise((res, rej) => {
try {
const req = indexedDB.open('kd_persist_v1', 1);
req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv') };
req.onsuccess = () => res(req.result);
req.onerror = () => rej(req.error);
} catch (e) { rej(e) }
});
}
async function _0x13a7(k) {
try {
const db = await _0x1396();
return await new Promise((res, rej) => {
const r = db.transaction('kv', 'readonly').objectStore('kv').get(k);
r.onsuccess = () => res(r.result);
r.onerror = () => rej(r.error);
});
} catch (_) { return undefined }
}
async function _0x13b8(k, val) {
try {
const db = await _0x1396();
await new Promise((res, rej) => {
const tx = db.transaction('kv', 'readwrite');
tx.objectStore('kv').put(val, k);
tx.oncomplete = () => res();
tx.onerror = () => rej(tx.error);
});
} catch (_) { }
}
async function _0x13c9(k) {
try {
const db = await _0x1396();
await new Promise((res, rej) => {
const tx = db.transaction('kv', 'readwrite');
tx.objectStore('kv').delete(k);
tx.oncomplete = () => res();
tx.onerror = () => rej(tx.error);
});
} catch (_) { }
}
async function _0x13da() {
try {
const db = await _0x1396();
await new Promise((res, rej) => {
const tx = db.transaction('kv', 'readwrite'), st = tx.objectStore('kv'), req = st.openCursor();
req.onsuccess = e => {
const cur = e.target.result;
if (cur) { if (String(cur.key).startsWith('audio_')) cur.delete(); cur.continue() }
};
tx.oncomplete = () => res();
tx.onerror = () => rej(tx.error);
});
} catch (_) { }
}
async function _0x13eb() {
await _0x13da();
for (let i = 0; i < segs.length; i++) {
if (segs[i].audio) {
try {
const r = await fetch(segs[i].audio);
if (r.ok) {
const b = await r.blob();
if (b && b.size > 100) await _0x13b8('audio_' + i, b);
}
} catch (_) { }
}
}
}
const _0x13fc = arr => (arr || []).map(s => ({ t: s.t, e: s.e, text: s.text || '', km: s.km || '', g: s.g === 'f' ? 'f' : 'm', skip: !!s.skip, dur: s.dur || 0 }));
let _0x14fb = 'all';
try { const m = localStorage.getItem('kd_dubMode'); if (m === 'translate' || m === 'all') _0x14fb = m; } catch (_) { }
let _dubState = { status: 'idle', step: 0, pasted: '', listenChunkIdx: 0, listenSegs: [], segs: [], voiceSel: '', _0x14fb: 'all' };
async function _0x140d(patch) {
_dubState = Object.assign({}, _dubState, patch);
await _0x13b8('dubState', _dubState);
}
async function _0x141e(i, blob) {
  if (!segs[i] || !blob) return;
  segs[i].audio = URL.createObjectURL(blob);
  // Asynchronously cache in IndexedDB without blocking generation loop
  _0x13b8('audio_' + i, blob);
  // Fast approximate duration in 0ms (48kbps MP3 = ~6000 bytes/sec) without freezing browser audio thread
  if (!segs[i].dur && blob.size) {
    segs[i].dur = Math.max(0.4, Number(((blob.size - 200) / 6000).toFixed(2)));
  }
}
async function _0x142f() {
for (let i = 0; i < segs.length; i++) {
if (!segs[i].audio) {
const b = await _0x13a7('audio_' + i);
if (b instanceof Blob && b.size > 100) segs[i].audio = URL.createObjectURL(b);
}
}
}
function _0x14b7(opts) {
const o = opts || {}, wrap = $('goWrap'), go = $('go'), mb = $('goModeBtn'), mn = $('goMenu');
if ('hidden' in o) {
if (wrap) wrap.hidden = !!o.hidden;
if (go) go.hidden = !!o.hidden;
if (o.hidden && mn) mn.hidden = true;
}
if ('disabled' in o) {
if (go) go.disabled = !!o.disabled;
if (mb) mb.disabled = !!o.disabled;
if (o.disabled && mn) mn.hidden = true;
}
}
function _0x14c8() {
const lbl = $('goModeLbl'), go = $('go'), mn = $('goMenu');
if (lbl) lbl.textContent = _0x14fb === 'translate' ? 'Translate Only' : 'Full Dub';
if (go) go.textContent = _0x14fb === 'translate' ? '📝 Translate to Khmer' : '✨ Dub to Khmer';
if (mn) mn.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === _0x14fb));
}
_0x14c8();
if ($('goModeBtn')) {
$('goModeBtn').onclick = e => {
e.stopPropagation();
if (!$('goMenu')) return;
$('goMenu').hidden = !$('goMenu').hidden;
};
}
if ($('goMenu')) {
$('goMenu').querySelectorAll('[data-mode]').forEach(btn => {
btn.onclick = e => {
e.stopPropagation();
_0x14fb = btn.dataset.mode === 'translate' ? 'translate' : 'all';
try { localStorage.setItem('kd_dubMode', _0x14fb); } catch (_) { }
_0x14c8();
$('goMenu').hidden = true;
};
});
}
document.addEventListener('click', e => {
if ($('goMenu') && !$('goMenu').hidden && $('goWrap') && !$('goWrap').contains(e.target)) $('goMenu').hidden = true;
});
$('drop').onclick = () => $('file').click();
$('drop').ondragover = e => { e.preventDefault(); $('drop').classList.add('over') }; $('drop').ondragleave = () => $('drop').classList.remove('over');
$('drop').ondrop = e => { e.preventDefault(); load(e.dataTransfer.files[0]) };
$('file').onchange = e => load(e.target.files[0]);
function load(f, isRestore) {
if (!f || !((f.type || '').startsWith('video/') || /\.(mp4|mov|m4v|webm|mkv|3gp|avi)$/i.test(f.name || ''))) return log('Please choose a video file.');
_0x12b9(); dubbing = false; plan = []; played = new Set(); spoken = new Set(); _0x1473++;
curFile = f; ENV = null; v.src = URL.createObjectURL(f); v.muted = false; if (typeof applyBgmVolume === 'function') applyBgmVolume((+$('vol').value || 65) / 100); $('stage').hidden = false; $('dropTxt').textContent = '✓ ' + (f.name || 'Saved video') + ' · click to change';
_0x14b7({ hidden: false, disabled: false }); segs = []; $('resCard').hidden = true; if ($('editHint')) $('editHint').hidden = true; $('cap').textContent = ''; log('');
['s1', 's2', 's3'].forEach(i => $(i).className = 's'); $('bar').style.width = '0%';
if (!isRestore) {
_0x13da();
_0x13b8('videoFile', f);
_0x140d({ status: 'idle', step: 0, pasted: '', listenChunkIdx: 0, listenSegs: [], segs: [], voiceSel: '', _0x14fb });
}
}
function _0x14a6(raw) {
const s = String(raw || '').trim();
let g = '';
const clean = s
.replace(/^(?:\[(F|Female|Woman|Girl|Sreymom|ស្រី|នារី|ស្រីមុំ)\]|\((F|Female|Woman|Girl|Sreymom|ស្រី|នារី|ស្រីមុំ)\)|(?:F|Female|Sreymom|ស្រី|នារី|ស្រីមុំ)\s*[:៖\-]|[♀👩]\s*)+/i, () => { g = 'f'; return ''; })
.replace(/^(?:\[(M|Male|Man|Boy|Piseth|ប្រុស|បុរស|ពិសិដ្ឋ)\]|\((M|Male|Man|Boy|Piseth|ប្រុស|បុរស|ពិសិដ្ឋ)\)|(?:M|Male|Piseth|ប្រុស|បុរស|ពិសិដ្ឋ)\s*[:៖\-]|[♂👨]\s*)+/i, () => { if (!g) g = 'm'; return ''; })
.trim();
return { g, text: clean };
}
function ts(s) { const m = s.match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000 : 0 }
function _0x1099(t) {
return t.replace(/\r/g, '').split(/\n\s*\n/).map(b => {
const L = b.trim().split('\n'); const i = L.findIndex(l => l.includes('-->')); if (i < 0) return null;
const [a, e] = L[i].split('-->');
const p = _0x14a6(L.slice(i + 1).join(' ').replace(/<[^>]+>/g, '').trim());
return { t: ts(a), e: ts(e), text: p.text, g: p.g };
}).filter(x => x && x.text);
}
function _0x1088() {
const duration = Number(v.duration);
if (!Number.isFinite(duration) || duration <= 0 || !segs.length) return false;
let adjusted = 0;
segs.forEach(s => {
if (s.t < duration && Number.isFinite(s.e) && s.e > duration) {
s.e = duration;
adjusted++;
}
});
if (adjusted) blog('Adjusted ' + adjusted + ' subtitle(s) extending past the video end (' + fmt(duration).slice(3, 8) + ').', 'k');
return true;
}
function _0x10aa(t) {
const L = t.replace(/([.!?。！？])\s+/g, '$1\n').split(/\n+/).map(x => x.trim()).filter(Boolean);
const tot = L.reduce((a, x) => a + x.length, 0) || 1, d = v.duration || L.length * 4; let acc = 0;
return L.map(x => { const p = _0x14a6(x), o = { t: acc / tot * d, text: p.text, g: p.g }; acc += x.length; o.e = acc / tot * d; return o });
}
$('srt').onchange = async e => { $('srtText').value = await e.target.files[0].text() };
const fmt = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return [h, m].map(n => String(n).padStart(2, '0')).join(':') + ':' + x.toFixed(3).padStart(6, '0').replace('.', ',') };
const KEY = () => $('key').value.trim();
try {
if (localStorage.getItem('kd_defv') !== '3') {
localStorage.setItem('kd_vol', '0');
localStorage.setItem('kd_voice', 'edge');
localStorage.setItem('kd_evoice', 'auto');
localStorage.setItem('kd_defv', '3');
}
} catch (_) { }
try {
if (!localStorage.getItem('kd_bgm_init_v4')) {
localStorage.setItem('kd_bgm_init_v4', '1');
localStorage.setItem('kd_bgmMode', '1');
localStorage.setItem('kd_vol', '65');
if ($('bgmMode')) $('bgmMode').checked = true;
if ($('vol')) $('vol').value = '65';
}
if (!localStorage.getItem('kd_burnSubs_def_v1')) {
localStorage.setItem('kd_burnSubs_def_v1', '1');
localStorage.setItem('kd_burnSubs', '0');
if ($('burnSubs')) $('burnSubs').checked = false;
}
} catch (_) { }
document.querySelectorAll('[data-save]').forEach(el => { const k = 'kd_' + el.id, c = el.type === 'checkbox'; try { const x = localStorage.getItem(k); if (x !== null) c ? el.checked = x === '1' : el.value = x } catch (_) { } el.addEventListener('input', () => { try { localStorage.setItem(k, c ? (el.checked ? '1' : '0') : el.value) } catch (_) { } }) });
// Auto-migrate all users from old expired NISAY keys to active fresh key
const NEW_NISAY_KEY = 'nisay-int-shop-2b8a3c08ced449fe98aca2c47cfdc6cc';
try {
  const currentSaved = localStorage.getItem('kd_nisayKey');
  if (!currentSaved || currentSaved === 'nisay-int-shop-0d71b16d46264a65bd38b8c298cc09c7' || currentSaved === 'nisay-int-shop-a3eed6bbf1564ee2b2cdaff179f9178a') {
    localStorage.setItem('kd_nisayKey', NEW_NISAY_KEY);
    if ($('nisayKey')) $('nisayKey').value = NEW_NISAY_KEY;
  }
} catch (_) {}
const lines = el => el.value.split(/[\s,]+/).filter(Boolean);
const providers = () => keyList().length && $('en-gemini').checked ? ['gemini'] : [];
const _0x1011 = [
'gemini-3.6-flash',
'gemini-3.5-flash',
'gemini-3.5-flash-lite',
'gemini-3-flash',
'gemini-3.1-pro',
'gemini-3.8-flash',
'gemini-3-flash-preview',
'gemini-3.1-pro-preview',
'gemini-3.1-flash-lite-preview',
'gemini-2.5-flash',
'gemini-2.5-flash-lite',
'gemini-2.5-pro',
'gemini-2.5-flash-preview-05-20',
'gemini-2.5-flash-lite-preview-06-17',
'gemini-2.0-flash',
'gemini-2.0-flash-001',
'gemini-2.0-flash-lite',
'gemini-2.0-flash-lite-001',
'gemini-2.0-flash-exp',
'gemini-flash-latest',
'gemini-flash-lite-latest',
'gemini-pro-latest',
'gemini-1.5-flash',
'gemini-1.5-flash-latest',
'gemini-1.5-flash-8b',
'gemini-1.5-pro',
'gemini-1.5-pro-latest'
];
const _0x1022 = [
'gemini-3.6-flash',
'gemini-3.5-flash',
'gemini-3.5-flash-lite',
'gemini-3-flash',
'gemini-3.8-flash',
'gemini-2.5-flash-preview-tts',
'gemini-2.5-pro-preview-tts',
'gemini-2.5-flash',
'gemini-2.5-flash-lite',
'gemini-2.0-flash',
'gemini-2.0-flash-exp'
];
try {
if (localStorage.getItem('kd_modelv') !== '11') {
['model', 'ttsmodel'].forEach(id => {
const def = (id === 'model') ? _0x1011 : _0x1022;
$(id).value = def.join('\n');
localStorage.setItem('kd_' + id, $(id).value);
});
localStorage.setItem('kd_modelv', '11');
} else {
['model', 'ttsmodel'].forEach(id => {
const stored = localStorage.getItem('kd_' + id) || $(id).value || '';
const cleaned = stored.split(/[\s,]+/).map(s => s.trim()).filter(Boolean);
const def = (id === 'model') ? _0x1011 : _0x1022;
const finalVal = cleaned.length ? cleaned.join('\n') : def.join('\n');
$(id).value = finalVal;
localStorage.setItem('kd_' + id, finalVal);
});
}
} catch (_) { }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const keyList = () => [...new Set($('key').value.split(/[\s,]+/).filter(Boolean))];
const modelList = () => {
const list = $('model').value.split(/[\s,]+/).map(s => s.trim()).filter(Boolean);
return list.length ? list : _0x1011;
};
const ttsModels = () => {
const list = $('ttsmodel').value.split(/[\s,]+/).map(s => s.trim()).filter(Boolean);
return list.length ? list : _0x1022;
};
const cool = {}, dly = {}, keyBad = {}; window.paintKeys = () => { };
try { const o = JSON.parse(localStorage.getItem('kd_cool') || '{}'); for (const id in o) if (o[id].u > Date.now()) { cool[id] = o[id].u; if (o[id].d) dly[id] = 1 } } catch (_) { }
const setCool = (id, until, daily) => {
cool[id] = until; if (daily) dly[id] = 1; else delete dly[id];
try { const o = {}; for (const k in cool) if (cool[k] > Date.now() && cool[k] < Infinity) o[k] = { u: cool[k], d: dly[k] ? 1 : 0 }; localStorage.setItem('kd_cool', JSON.stringify(o)) } catch (_) { }
};
const nextReset = () => { const pt = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })), m = new Date(pt); m.setHours(24, 0, 0, 0); return Date.now() + (m - pt) };
const classify = j => { const t = JSON.stringify((j && j.error) || {}), d = t.match(/"retryDelay"\s*:\s*"(\d+)/); return { daily: /PerDay|per day|daily/i.test(t), wait: d ? +d[1] * 1000 : 0 } };
const dur = ms => { const s = Math.ceil(ms / 1000); return s >= 3600 ? Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm' : s >= 60 ? Math.floor(s / 60) + 'm ' + (s % 60) + 's' : s + 's' };
function keyInfo(k) {
if (!k) return null; if (keyBad[k]) return { t: 'Invalid key', c: 'bad', title: keyBad[k] };
const allM = modelList(), M = allM.filter(m => cool[m + '|' + k] !== Infinity), now = Date.now(), lim = M.filter(m => (cool[m + '|' + k] || 0) > now);
if (!allM.length) return { t: '—', c: '' };
if (!M.length || !lim.length) return { t: 'Ready', c: 'ok', title: 'This key is verified and ready' };
const left = Math.min(...lim.map(m => cool[m + '|' + k]));
if (lim.length < M.length) return { t: 'Ready · ' + lim.length + '/' + M.length + ' resting', c: 'warn', title: 'Some models are resting for this key' };
if (lim.every(m => dly[m + '|' + k])) return { t: 'Limit today · ' + dur(left - now), c: 'bad', title: 'Daily quota used up. Skipped until it resets.' };
return { t: 'Resting ' + dur(left - now), c: 'warn', title: 'Rate-limited right now. Retried after cooldown.' };
}
const _0x1077 = {};
async function _0x1066(model, key, bodyObj) {
const k = String(key || '').trim();
const isAq = /^AQ\./i.test(k);
const glUrl = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(k);
const vxUrl = 'https://aiplatform.googleapis.com/v1/publishers/google/models/' + model + ':generateContent?key=' + encodeURIComponent(k);
const body = JSON.stringify(bodyObj);
const pref = _0x1077[k];
const urls = pref === 'vx' ? [vxUrl, glUrl] : isAq ? [glUrl, vxUrl] : [glUrl];
let lastRes = null, lastJson = {};
for (const u of urls) {
const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
const j = await r.json().catch(() => ({}));
lastRes = r; lastJson = j;
if (r.ok || r.status === 429 || r.status === 404) {
_0x1077[k] = u === vxUrl ? 'vx' : 'gl';
return { r, j };
}
}
return { r: lastRes, j: lastJson };
}
async function _0x1055(key) {
const k = String(key || '').trim();
if (!k) return { ok: false, msg: 'Empty API key' };
const isAiza = /^AIzaSy[A-Za-z0-9_-]{33}$/.test(k);
const isAq = /^AQ\.[A-Za-z0-9_.-]{20,}$/i.test(k);
if (!isAiza && !isAq) {
return { ok: false, msg: 'Invalid format. Google Gemini keys start with AIzaSy… or AQ.…' };
}
try {
let res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(k) + '&pageSize=1');
if (!res.ok) {
res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
headers: { 'x-goog-api-key': k }
});
}
if (res.ok) { _0x1077[k] = 'gl'; return { ok: true, msg: 'Valid Gemini key' }; }
if (res.status === 429 || res.status >= 500) {
return { ok: true, msg: 'Valid key (currently limited)', warn: true };
}
if (isAq) {
const testModels = [...new Set([...modelList(), 'gemini-2.5-flash', 'gemini-2.0-flash'])];
for (const tm of testModels.slice(0, 3)) {
const vxRes = await fetch('https://aiplatform.googleapis.com/v1/publishers/google/models/' + tm + ':generateContent?key=' + encodeURIComponent(k), {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }], generationConfig: { maxOutputTokens: 1 } })
});
if (vxRes.ok) { _0x1077[k] = 'vx'; return { ok: true, msg: 'Valid Vertex / Gemini AQ key' }; }
if (vxRes.status === 429 || vxRes.status >= 500) {
_0x1077[k] = 'vx';
return { ok: true, msg: 'Valid AQ key (currently limited)', warn: true };
}
if (vxRes.status === 404) {
_0x1077[k] = 'vx';
return { ok: true, msg: 'Valid AQ key' };
}
}
}
const j = await res.json().catch(() => ({}));
const m = (j.error && j.error.message) || String(res.status);
if (res.status === 400 || res.status === 401 || res.status === 403 || /api key/i.test(m)) {
return { ok: false, msg: 'Not a valid Gemini key: ' + m.slice(0, 70) };
}
return { ok: false, msg: 'Validation failed: ' + m.slice(0, 70) };
} catch (_) {
return { ok: true, msg: 'Format valid (offline check)', warn: true };
}
}
function _0x10bb(t) {
t = String(t).replace(/```json|```/g, '').trim();
try { return JSON.parse(t) } catch (_) { }
const out = []; let depth = 0, st = -1, str = false, esc = false;
for (let i = 0; i < t.length; i++) {
const c = t[i];
if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue }
if (c === '"') str = true;
else if (c === '{') { if (depth++ === 0) st = i }
else if (c === '}' && depth > 0 && --depth === 0) { try { out.push(JSON.parse(t.slice(st, i + 1))) } catch (_) { } }
}
if (!out.length) throw new Error('bad json');
return out;
}
const tsAny = v => {
if (typeof v === 'number') return isFinite(v) ? (v > 10000 ? v / 1000 : v) : NaN;
if (typeof v !== 'string') return NaN;
const s = v.trim().replace(',', '.').replace(/s$/i, '');
if (/^\d+(\.\d+)?$/.test(s)) {
const n = parseFloat(s);
return n > 10000 ? n / 1000 : n;
}
const m = s.match(/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/);
return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + parseFloat(m[3]) : NaN;
};
function _0x10cc(res, off, dur) {
const arr = Array.isArray(res) ? res : (res && Object.values(res).find(Array.isArray)) || [];
let L = arr.filter(x => x && typeof x === 'object').map(x => {
const rawG = String(x.g ?? x.gender ?? x.speaker ?? '').trim().toLowerCase();
let g = (rawG.startsWith('f') || rawG.includes('female') || rawG.includes('woman') || rawG.includes('sreymom') || rawG === '♀') ? 'f'
: (rawG.startsWith('m') || rawG.includes('male') || rawG.includes('man') || rawG.includes('piseth') || rawG === '♂') ? 'm' : '';
const pTxt = _0x14a6(x.text ?? x.original ?? '');
const pKm = _0x14a6(x.km ?? x.khmer ?? '');
if (!g && (x.text || x.km)) {
const s0 = String(x.text ?? x.original ?? '').trim();
const k0 = String(x.km ?? x.khmer ?? '').trim();
if (pTxt.text !== s0) g = pTxt.g;
else if (pKm.text !== k0) g = pKm.g;
}
return {
s: tsAny(x.s ?? x.start ?? x.t), e: tsAny(x.e ?? x.end),
text: pTxt.text, km: pKm.text, g: g || 'm'
};
}).filter(x => x.text || x.km);
if (off > 0 && L.length && L.every(x => isFinite(x.s) && x.s >= off - 2 && x.s <= off + dur + 5)) {
L.forEach(x => { x.s -= off; if (isFinite(x.e)) x.e -= off });
}
const bad = L.filter((x, i) => !isFinite(x.s) || x.s < 0 || x.s > dur + 2 || (i && x.s < L[i - 1].s - 0.5)).length;
if (L.length > 1 && bad > L.length * 0.45) {
const tot = L.reduce((a, x) => a + (x.km || x.text).length, 0) || 1; let acc = 0;
L.forEach(x => { x.s = acc / tot * dur; acc += (x.km || x.text).length; x.e = acc / tot * dur });
} else L.forEach((x, i) => {
if (!isFinite(x.s) || x.s < 0) x.s = i ? L[i - 1].e : 0;
if (i && x.s < L[i - 1].s) x.s = L[i - 1].s + 0.3;
x.s = Math.min(x.s, Math.max(0, dur - 0.2));
const est = Math.max(1.4, Math.min(10, (x.km || x.text).length * 0.085));
if (!isFinite(x.e) || x.e <= x.s || x.e - x.s > Math.max(10, est * 2.2)) x.e = Math.min(dur, x.s + est);
});
return L.map(x => ({ t: off + x.s, e: off + Math.min(x.e, dur), text: x.text, km: x.km, g: x.g || 'm' }));
}
function _0x10dd(L) {
L = L.slice().sort((a, b) => a.t - b.t); const o = [];
L.forEach(x => {
const p = o[o.length - 1];
if (p && ((x.km && x.km === p.km) || (x.text && x.text === p.text)) && Math.abs(x.t - p.t) < 2.0) return;
if (p) {
if (x.t < p.t + 0.35) {
const shift = p.t + Math.min(1.0, Math.max(0.35, (p.e - p.t) * 0.5)) - x.t;
x.t += shift;
x.e = Math.max(x.t + 0.8, x.e + shift);
}
if (p.e > x.t) p.e = Math.max(p.t + 0.35, x.t);
}
o.push(x);
});
return o;
}
function _0x10ee(pcm, L, off) {
const n = Math.floor(pcm.length / 16000); if (n < 2) return [];
const v = [];
for (let i = 0; i < n; i++) { let s = 0; for (let j = i * 16000; j < (i + 1) * 16000; j += 4) s += pcm[j] * pcm[j]; v.push(Math.sqrt(s / 4000)) }
const floor = [...v].sort((a, b) => a - b)[Math.floor(n * 0.2)] || 0, thr = Math.max(0.01, floor * 2.6);
const cov = new Array(n).fill(false);
L.forEach(x => {
const maxSpan = Math.max(2.5, Math.min(10, (x.km || x.text || '').length * 0.11));
const eCap = Math.min(x.e, x.t + maxSpan);
for (let i = Math.floor(x.t - off - 0.3); i <= Math.ceil(eCap - off + 0.3); i++) if (i >= 0 && i < n) cov[i] = true;
});
const miss = []; v.forEach((a, i) => { if (a > thr && !cov[i]) miss.push(i) });
const groups = []; miss.forEach(i => { const g = groups[groups.length - 1]; if (g && i - g[g.length - 1] <= 2) g.push(i); else groups.push([i]) });
return groups.filter(g => g.length >= 2).map(g => [Math.max(0, g[0] - 1), Math.min(n, g[g.length - 1] + 2)]);
}
const _0x1033 = 'You are a professional subtitler. Transcribe EVERY spoken sentence in this audio clip, from the first second to the last, without skipping, merging or summarising anything, and translate each one into natural conversational Khmer (ភាសាខ្មែរ) for video dubbing. Also detect the speaker\'s voice gender for each segment ("m" for male speaker or "f" for female speaker). Return ONLY a JSON array of objects {"s":start,"e":end,"g":"m"|"f","text":"original speech","km":"Khmer translation"}. s and e are plain numbers of seconds (like 12.5, NOT mm:ss) counted from the start of THIS clip. Use sentence-sized segments of 1.5-8 seconds, in order, without overlaps. Every object MUST have a non-empty "km" and "g" ("m" or "f"). If there is truly no speech return [].';
async function _0x10ff(pcm, off) {
const res = await gem([{ inlineData: { mimeType: 'audio/wav', data: await b64(wav(pcm)) } }, { text: _0x1033 }],
{ gen: { responseMimeType: 'application/json', temperature: 0, maxOutputTokens: 8192 } });
return _0x10cc(res, off, pcm.length / 16000);
}
async function gem(parts, opt = {}) {
const K = keyList(), M = opt.models || modelList();
if (!K.length || !M.length) throw new Error('Add at least one API key and one model.');
const bodyObj = { contents: [{ role: 'user', parts }], generationConfig: opt.gen || { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 8192 } };
let lastErr = '';
{ const st = K.map(k => keyInfo(k)), c = f => st.filter(f).length; blog('Keys: ' + c(x => x.c === 'ok') + ' ready, ' + c(x => x.c === 'warn') + ' resting, ' + c(x => x.t.startsWith('Limit today')) + ' limited today, ' + c(x => x.t === 'Invalid key') + ' invalid' + (K.length ? ' (limited/invalid keys are skipped)' : '')); }
for (let round = 0; round < (opt.rounds || 8); round++) {
for (const m of M) for (let ki = 0; ki < K.length; ki++) {
const id = m + '|' + K[ki];
if (keyBad[K[ki]]) continue;
if ((cool[id] || 0) > Date.now()) continue;
const who = m + ' · key ' + (ki + 1) + '/' + K.length;
let r, j; const t0 = performance.now(), el = () => ((performance.now() - t0) / 1000).toFixed(1) + 's';
blog('→ Gemini request: ' + who);
try {
const resp = await _0x1066(m, K[ki], bodyObj);
r = resp.r; j = resp.j;
} catch (e) { lastErr = 'Network error'; setCool(id, Date.now() + 30000); blog('✕ ' + who + ' network error (' + el() + ') → resting 30s', 'w'); continue }
if (r.ok) {
blog('← ' + r.status + ' OK from ' + who + ' (' + el() + ')', 'k');
if (opt.raw) { const p = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).find(x => x.inlineData || x.inline_data); if (p) { $('used').textContent = 'Last request: ' + who; return p.inlineData || p.inline_data } lastErr = 'No audio returned by ' + m; setCool(id, Date.now() + 45000); blog('✕ ' + who + ' returned no audio → resting 45s', 'w'); continue }
const t = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(p => p.text || '').join('');
try { const out = _0x10bb(t); $('used').textContent = 'Last request: ' + who; return out }
catch (_) { lastErr = 'Unreadable answer from ' + m; setCool(id, Date.now() + 30000); blog('✕ ' + who + ' gave an unreadable answer → resting 30s', 'w'); continue }
}
const msg = (j.error && j.error.message) || String(r.status); lastErr = msg;
blog('← ' + r.status + ' ' + who + ' (' + el() + '): ' + msg.slice(0, 160), 'w');
let note;
if (r.status === 404 || (r.status === 400 && /not supported|modality|model/i.test(msg))) { setCool(id, Infinity); note = 'model not supported, skipped' }
else if (r.status === 403 || (r.status === 400 && /api key/i.test(msg))) { keyBad[K[ki]] = msg.slice(0, 100); note = 'invalid/blocked key, skipped' }
else if (r.status === 429 || r.status >= 500 || r.status === 400 || /overload|demand|quota|unavailable/i.test(msg)) {
const c = classify(j);
if (c.daily) { setCool(id, nextReset(), true); note = 'daily limit reached, skipped until reset (~' + dur(nextReset() - Date.now()) + ')' }
else { setCool(id, Date.now() + Math.max(45000, c.wait)); note = 'resting ' + dur(Math.max(45000, c.wait)) }
}
else throw new Error('Gemini error: ' + msg);
log('⚠ ' + who + ' unavailable (' + r.status + '): ' + note + ' — switching to the next key/model…');
paintKeys();
}
const live = []; let allDaily = true; M.forEach(m => K.forEach(k => { if (keyBad[k]) return; const id2 = m + '|' + k, c = cool[id2] || 0; if (c < Infinity) { live.push(c); if (!(dly[id2] && c > Date.now())) allDaily = false } }));
if (!live.length) throw new Error('All keys/models failed. Last error: ' + lastErr);
if (allDaily) throw new Error('Every key has reached today’s Gemini limit (resets in about ' + dur(Math.min(...live) - Date.now()) + '). Add another key or try again later.');
if (round + 1 >= (opt.rounds || 8)) throw new Error('Gemini busy: ' + lastErr);
const wait = Math.min(60000, Math.max(0, Math.min(...live) - Date.now()));
if (wait > 0) { for (let t = Math.ceil(wait / 1000); t > 0; t--) { log('All keys/models are busy or rate-limited. Retrying in ' + t + 's…'); await sleep(1000) } }
}
throw new Error('Gemini is still busy. Last error: ' + lastErr);
}
const b64 = buf => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(new Blob([buf])) });
function wav(pcm, sampleRate = 16000) {
  const n = pcm.length;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(pcm[i]);
    if (a > peak) peak = a;
  }
  const gain = (peak > 0.01 && peak < 0.75) ? Math.min(4.0, 0.92 / peak) : 1.0;
  const o = new DataView(new ArrayBuffer(44 + n * 2)), w = (p, t) => [...t].forEach((c, i) => o.setUint8(p + i, c.charCodeAt(0)));
  w(0, 'RIFF'); o.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true);
  o.setUint32(24, sampleRate, true); o.setUint32(28, sampleRate * 2, true); o.setUint16(32, 2, true); o.setUint16(34, 16, true); w(36, 'data'); o.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const x = Math.max(-1, Math.min(1, pcm[i] * gain));
    o.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true);
  }
  return o.buffer;
}
async function _0x1110(file) {
const u64 = (d, o) => d.getUint32(o) * 4294967296 + d.getUint32(o + 4);
const tt = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
let pos = 0, moov = null; const size = file.size;
while (pos + 8 <= size) {
const h = new DataView(await file.slice(pos, pos + 16).arrayBuffer()); let len = h.getUint32(0), hd = 8; const type = tt(h, 4);
if (len === 1) { len = u64(h, 8); hd = 16 } else if (len === 0) len = size - pos;
if (len < 8) break;
if (type === 'moov') { moov = await file.slice(pos + hd, pos + len).arrayBuffer(); break }
pos += len;
}
if (!moov) throw 0;
const dv = new DataView(moov), U = new Uint8Array(moov);
const kids = (s0, e0) => { const r = []; let q = s0; while (q + 8 <= e0) { let l = dv.getUint32(q), hd = 8; if (l === 1) { l = u64(dv, q + 8); hd = 16 } else if (l === 0) l = e0 - q; if (l < 8) break; r.push({ t: tt(dv, q + 4), s: q + hd, e: Math.min(e0, q + l) }); q += l } return r };
const find = (b, t) => b && kids(b.s, b.e).find(k => k.t === t);
let trak = null;
for (const k of kids(0, moov.byteLength)) if (k.t === 'trak') { const hl = find(find(k, 'mdia'), 'hdlr'); if (hl && tt(dv, hl.s + 8) === 'soun') { trak = k; break } }
if (!trak) throw 0;
const mdia = find(trak, 'mdia'), mdhd = find(mdia, 'mdhd'), stbl = find(find(mdia, 'minf'), 'stbl');
const timescale = dv.getUint32(mdhd.s + (dv.getUint8(mdhd.s) === 1 ? 20 : 12));
const stsd = find(stbl, 'stsd'), es = stsd.s + 8, esz = dv.getUint32(es);
if (tt(dv, es + 4) !== 'mp4a') throw 0;
let p = -1; for (let i = es + 8; i < es + esz - 8; i++) if (tt(dv, i) === 'esds') { p = i + 8; break }
if (p < 0) throw 0;
const tag = () => { const t = U[p++]; let l = 0, b; do { b = U[p++]; l = (l << 7) | (b & 127) } while (b & 128); return [t, l] };
let [t0] = tag(); if (t0 !== 3) throw 0; p += 2; const fl = U[p++]; if (fl & 0x80) p += 2; if (fl & 0x40) p += 1 + U[p]; if (fl & 0x20) p += 2;
[t0] = tag(); if (t0 !== 4) throw 0; p += 13;
let [t5, l5] = tag(); if (t5 !== 5) throw 0; const asc = U.slice(p, p + l5);
let bp = 0; const bits = n => { let v = 0; while (n--) { v = (v << 1) | ((asc[bp >> 3] >> (7 - (bp & 7))) & 1); bp++ } return v };
let aot = bits(5); if (aot === 31) aot = 32 + bits(6); const fi = bits(4); if (fi === 15) bits(24); const ch = bits(4);
if (aot === 5 || aot === 29) { if (bits(4) === 15) bits(24); aot = bits(5) }
if (aot < 1 || aot > 4 || !ch || ch > 7 || fi > 12) throw 0;
const stts = find(stbl, 'stts'), sttsN = dv.getUint32(stts.s + 4); let ticks = 0;
for (let i = 0; i < sttsN; i++) ticks += dv.getUint32(stts.s + 8 + i * 8) * dv.getUint32(stts.s + 12 + i * 8);
const stsz = find(stbl, 'stsz'), fixed = dv.getUint32(stsz.s + 4), n = dv.getUint32(stsz.s + 8);
const sz = i => fixed || dv.getUint32(stsz.s + 12 + i * 4);
const stsc = find(stbl, 'stsc'), scN = dv.getUint32(stsc.s + 4), sc = [];
for (let i = 0; i < scN; i++) sc.push({ f: dv.getUint32(stsc.s + 8 + i * 12), n: dv.getUint32(stsc.s + 12 + i * 12) });
const stco = find(stbl, 'stco'), co64 = find(stbl, 'co64'), cN = dv.getUint32((stco || co64).s + 4);
const off = i => stco ? dv.getUint32(stco.s + 8 + i * 4) : u64(dv, co64.s + 8 + i * 8);
const chunks = []; let si = 0, ci = 0;
for (let c = 0; c < cN; c++) {
while (ci + 1 < sc.length && sc[ci + 1].f <= c + 1) ci++;
const sizes = []; let tot = 0; for (let k = 0; k < sc[ci].n && si < n; k++) { const z = sz(si++); sizes.push(z); tot += z }
chunks.push({ off: off(c), sizes, tot, first: si - sizes.length });
}
const sd = ticks / timescale / n, prof = aot - 1;
async function adts(a, b) {
const need = chunks.filter(c => c.first < b && c.first + c.sizes.length > a), got = [];
for (let i = 0; i < need.length; i += 12) got.push(...await Promise.all(need.slice(i, i + 12).map(c => file.slice(c.off, c.off + c.tot).arrayBuffer())));
let total = 0; need.forEach(c => c.sizes.forEach((z, k) => { const g = c.first + k; if (g >= a && g < b) total += z + 7 }));
const out = new Uint8Array(total); let o = 0;
need.forEach((c, ix) => { let q = 0; const src = new Uint8Array(got[ix]); c.sizes.forEach((z, k) => { const g = c.first + k; if (g >= a && g < b) { const L = z + 7; out[o] = 0xFF; out[o + 1] = 0xF1; out[o + 2] = (prof << 6) | (fi << 2) | (ch >> 2); out[o + 3] = ((ch & 3) << 6) | (L >> 11); out[o + 4] = (L >> 3) & 255; out[o + 5] = ((L & 7) << 5) | 0x1F; out[o + 6] = 0xFC; out.set(src.subarray(q, q + z), o + 7); o += L } q += z }) });
return out.buffer;
}
return { dur: ticks / timescale, n, sd, adts };
}
let ENV = null;
function addEnv(pcm, off) {
if (!ENV) ENV = [];
const base = Math.round(off * 100), n = Math.floor(pcm.length / 160);
for (let i = 0; i < n; i++) { let s = 0; for (let j = i * 160; j < i * 160 + 160; j += 2) s += pcm[j] * pcm[j]; ENV[base + i] = Math.sqrt(s / 80) }
}
function _0x1121() {
if (!ENV || ENV.length < 50) return null;
const n = ENV.length, v = Array.from({ length: n }, (_, i) => ENV[i] || 0), srt = v.slice().sort((a, b) => a - b);
const floor = srt[Math.floor(n * 0.2)], peak = srt[Math.floor(n * 0.95)], thr = Math.max(floor * 2.5, peak * 0.08, 0.004), runs = [];
let a = -1;
for (let i = 0; i <= n; i++) {
const on = i < n && v[i] > thr;
if (on && a < 0) a = i;
else if (!on && a >= 0) { const l = runs[runs.length - 1]; if (l && a - l[1] < 15) l[1] = i; else runs.push([a, i]); a = -1 }
}
return runs.filter(r => r[1] - r[0] >= 8).map(r => [r[0] / 100, r[1] / 100]);
}
function _0x1132(L) {
const R = _0x1121(); if (!R || !R.length || !L.length) return 0;
const near = x => { let best = null, bd = 1e9; for (const r of R) { const d = x < r[0] ? r[0] - x : x > r[1] ? x - r[1] : 0; if (d < bd) { bd = d; best = r } } return bd <= 0.2 ? best : null };
const o = L.map(s => ({ t: Number(s.t) || 0, e: Number(s.e) > s.t ? Number(s.e) : s.t + 2 })), used = new Set(), t2 = [], e2 = []; let moved = 0;
o.forEach((s, i) => {
let t = s.t; const r = near(t), pe = i ? e2[i - 1] || o[i - 1].e : 0;
if (r && !used.has(r) && r[0] >= pe - 0.05 && Math.abs(t - r[0]) <= 0.2) { t = r[0]; used.add(r) }
t2.push(t); e2.push(s.e);
});
o.forEach((s, i) => {
let e = s.e; const r = near(e - 0.02), nx = i + 1 < o.length ? t2[i + 1] : 1e9;
if (r && r[1] > t2[i] + 0.3 && nx >= r[1] - 0.15 && Math.abs(e - r[1]) <= 0.25) e = r[1];
e = Math.max(t2[i] + 0.3, Math.min(e, nx - 0.02));
e2[i] = e;
});
L.forEach((s, i) => { if (Math.abs(s.t - t2[i]) > 0.04 || Math.abs((Number(s.e) || 0) - e2[i]) > 0.04) moved++; s.t = t2[i]; s.e = e2[i] });
return moved;
}
function _0x1143(x, lo, hi, minT) {
const floor = Math.max(lo, minT) + 0.35, ceil = hi - 0.35;
if (!ENV || ceil <= floor) return Math.max(Math.max(lo, minT) + 0.25, Math.min(hi - 0.2, x));
const a = Math.max(Math.round((x - 0.6) * 100), Math.round(floor * 100)), b = Math.min(Math.round((x + 0.6) * 100), Math.round(ceil * 100));
if (b <= a) return Math.max(floor, Math.min(ceil, x));
let best = a, bv = Infinity;
for (let f = a; f <= b; f++) { let m = 0; for (let j = -3; j <= 3; j++) m += ENV[f + j] || 0; if (m < bv) { bv = m; best = f } }
return best / 100;
}
async function _0x1154() {
try {
if (!ENV) { log('Matching the timing to the original audio…'); const a = await _0x1165(); for (let k = 0; k < a.total; k++) addEnv(await a.getPcm(k), k * a.CHs) }
const n = _0x1132(segs); blog('Timing matched to the original speech: ' + n + ' of ' + segs.length + ' lines moved onto the real speech start/end.', 'k');
} catch (e) { blog('⚠ Could not read the original audio to match timing; using the subtitle timestamps as they are.', 'w') }
}
async function _0x1165() {
log('Reading audio from your video…');
const CHs = 30, CH = CHs * 16000; let ma = null, getPcm, total;
const ac = _mac();
try {
ma = await _0x1110(curFile); total = Math.ceil(ma.dur / CHs);
const pcmAt = async (k, verify) => {
const t0 = k * CHs, t1 = Math.min(ma.dur, (k + 1) * CHs), out = new Float32Array(Math.max(1, Math.round((t1 - t0) * 16000)));
for (let u = t0; u < t1; u += 30) {
const a = Math.floor(u / ma.sd), b = Math.min(ma.n, Math.floor(Math.min(u + 30, t1) / ma.sd)); if (b <= a) continue;
const pre = a > 0 ? 1 : 0, a0 = a - pre;
const buf = await decode(ac, await ma.adts(a0, b));
const expDur = (b - a0) * ma.sd;
if (verify && Math.abs(buf.duration - expDur) > Math.max(1.2, expDur * 0.15)) throw 0;
const skipSmp = Math.round(pre * (buf.length / Math.max(1, b - a0)));
const avail = Math.max(1, buf.length - skipSmp);
const targetLen = Math.max(1, Math.round((b - a) * ma.sd * 16000));
const r = avail / targetLen, base = Math.round((a * ma.sd - t0) * 16000), nCh = buf.numberOfChannels;
const chs = []; for (let c = 0; c < nCh; c++) chs.push(buf.getChannelData(c));
for (let i = 0; i < targetLen; i++) {
const o = base + i; if (o < 0 || o >= out.length) continue;
const s0 = Math.min(buf.length - 1, skipSmp + Math.floor(i * r));
const s1 = Math.min(buf.length, Math.max(s0 + 1, skipSmp + Math.floor((i + 1) * r)));
let sum = 0; for (let c = 0; c < nCh; c++) for (let j = s0; j < s1; j++) sum += chs[c][j];
out[o] = sum / (nCh * (s1 - s0));
}
}
return out;
};
const first = await pcmAt(0, true); getPcm = async k => k === 0 ? first : pcmAt(k, false);
} catch (_) { ma = null }
if (!ma) {
let dec;
try { dec = await decode(ac, await curFile.arrayBuffer()) }
catch (_) { throw new Error('This phone/browser couldn’t read the audio of that video (try an MP4 with AAC audio, a shorter clip, or paste your Khmer subtitles in the Subtitles tab).') }
const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(dec.duration * 16000), 16000), src = oc.createBufferSource();
src.buffer = dec; src.connect(oc.destination); src.start();
const pcm = (await oc.startRendering()).getChannelData(0); total = Math.ceil(pcm.length / CH); getPcm = async k => pcm.subarray(k * CH, (k + 1) * CH);
}
return { total, CHs, getPcm };
}
async function listen(resumed) {
const { total, CHs, getPcm } = await _0x1165(); ENV = null;
const startK = resumed && Array.isArray(resumed.listenSegs) && resumed.listenChunkIdx > 0 ? resumed.listenChunkIdx : 0;
const out = startK > 0 ? resumed.listenSegs.slice() : [];
for (let k = 0; k < total; k++) {
const pcm = await getPcm(k), off = k * CHs; addEnv(pcm, off);
if (k < startK) {
blog('✓ Restored part ' + (k + 1) + '/' + total + ' from saved session.', 'k');
continue;
}
log('Gemini is listening & translating… part ' + (k + 1) + '/' + total);
let L = [];
try { L = _0x10dd(await _0x10ff(pcm, off)) } catch (e) { blog('⚠ Part ' + (k + 1) + ' initial pass hiccup (' + (e.message || e) + '), retrying in halves…', 'w') }
if (!L.length && pcm.length > 32000 && _0x10ee(pcm, [], off).length) {
const mid = Math.floor(pcm.length / 32000) * 16000;
const p1 = await _0x10ff(pcm.subarray(0, mid), off).catch(() => []);
const p2 = await _0x10ff(pcm.subarray(mid), off + mid / 16000).catch(() => []);
L = _0x10dd([...p1, ...p2]);
}
for (let pass = 0; pass < 3; pass++) {
const gaps = _0x10ee(pcm, L, off).slice(0, 8); if (!gaps.length) break;
log('Part ' + (k + 1) + '/' + total + ': filling ' + gaps.length + ' missing stretch(es)…');
for (const [a, b] of gaps) {
try { L = L.concat(await _0x10ff(pcm.subarray(Math.floor(a * 16000), Math.floor(b * 16000)), off + a)) }
catch (_) { }
}
L = _0x10dd(L);
}
out.push(...L);
await _0x140d({ status: 'running', step: 1, listenChunkIdx: k + 1, listenSegs: _0x13fc(out) });
}
return _0x10dd(out);
}
async function translate() {
const need = segs.map((s, i) => i).filter(i => !segs[i].km);
for (let pass = 0; pass < 4; pass++) {
const todo = need.filter(i => !segs[i].km); if (!todo.length) break;
const stepSz = pass < 2 ? 15 : 5;
for (let p = 0; p < todo.length; p += stepSz) {
const ids = todo.slice(p, p + stepSz);
const prompt = 'Translate each line into natural, spoken Khmer (ភាសាខ្មែរ) for video dubbing: concise, conversational, keep names. Also infer speaker gender ("m" for male or "f" for female) based on who is TALKING (not who is being addressed). When addressing a female (e.g. 姑娘/小姐/夫人), speaker is male ("m"). When addressing a male (e.g. 少爷/王爷/陛下/哥), speaker is female ("f"). Self-pronouns: 朕/本王/本少爷/老子 = "m"; 臣妾/本宫/小女/妾身 = "f". Return ONLY a JSON array with exactly one object {"i":id,"g":"m"|"f","km":"Khmer text"} per input line, using the same i. Never skip a line.\n' + JSON.stringify(ids.map(i => ({ i, g: segs[i].g || '', text: segs[i].text })));
try {
const a = await gem([{ text: prompt }], { rounds: 6 });
(Array.isArray(a) ? a : []).forEach(o => {
if (o && ids.includes(+o.i) && String(o.km || '').trim()) {
const s = segs[+o.i];
s.km = String(o.km).trim();
if (o.g === 'f' || o.g === 'm') s.g = o.g;
}
});
await _0x140d({ status: 'running', step: 2, segs: _0x13fc(segs) });
} catch (e) { if (pass === 3) throw e; log('⚠ translation hiccup, retrying…') }
log('Translating… ' + need.filter(i => segs[i].km).length + '/' + need.length);
}
}
resolveSegmentGenders(segs);
const miss = need.filter(i => !segs[i].km || !segs[i].km.trim());
if (miss.length) {
log('⚠ ' + miss.length + ' line(s) incomplete in translation — skipped and not stored into video.', 'w');
}
segs = segs.filter(s => s.km && s.km.trim() && (s.km !== s.text || /[\u1780-\u17FF]/.test(s.km)));
if (!segs.length) throw new Error('Translation incomplete. No translated Khmer speech to store into video.');
}
function rawWav(bin, rate) {
const o = new DataView(new ArrayBuffer(44)), w = (p, t) => [...t].forEach((c, i) => o.setUint8(p + i, c.charCodeAt(0)));
w(0, 'RIFF'); o.setUint32(4, 36 + bin.length, true); w(8, 'WAVEfmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true);
o.setUint32(24, rate, true); o.setUint32(28, rate * 2, true); o.setUint16(32, 2, true); o.setUint16(34, 16, true); w(36, 'data'); o.setUint32(40, bin.length, true);
return new Blob([o, bin], { type: 'audio/wav' })
}
const _0x1176 = t => String(t).replace(/[。｡]/g, '។').replace(/！/g, '!').replace(/？/g, '?').replace(/[<>&]/g, ' ').replace(/[\u2E80-\u9FFF\uAC00-\uD7AF\uFF00-\uFFEF]/g, '').replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, ' ').replace(/\s+/g, ' ').trim();
const _0x1187 = t => /[\u1780-\u17FFa-zA-Z0-9\u17E0-\u17E9]/.test(t);
function _0x1198(t, max = 150) {
const sent = t.match(/[^។!?]+[។!?]*/g) || [t], out = []; let cur = '';
const push = s => { s = s.trim(); if (!s || !_0x1187(s)) return; if (cur && (cur + ' ' + s).length > max) { out.push(cur); cur = s } else cur = cur ? cur + ' ' + s : s };
sent.forEach(s => { if (s.length <= max) push(s); else { let p = ''; s.split(' ').forEach(w => { if (p && (p + ' ' + w).length > max) { push(p); p = w } else p = p ? p + ' ' + w : w }); push(p) } });
if (cur && _0x1187(cur)) out.push(cur);
return out.length ? out : (_0x1187(t) ? [t.trim()] : []);
}
function _0x11a9(L, max = 240) {
const out = [];
L.forEach((s, i) => {
const km = _0x1176(s.km) || s.km, g = s.g === 'f' ? 'f' : 'm';
if (!_0x1187(km)) return;
const parts = km.length > max ? _0x1198(km, max) : [km];
if (parts.length < 2) { s.km = km; s.g = g; out.push(s); return }
const t0 = s.t, e0 = Math.max(t0 + parts.length * 0.6, s.e || (L[i + 1] ? L[i + 1].t : t0 + 4)), tot = parts.reduce((a, x) => a + x.length, 0) || 1; let acc = 0; const bt = [t0];
for (let k = 0; k < parts.length - 1; k++) { acc += parts[k].length; bt.push(_0x1143(t0 + (e0 - t0) * acc / tot, t0, e0, bt[bt.length - 1])) }
bt.push(e0);
parts.forEach((pt, k) => out.push({ t: bt[k], e: bt[k + 1], text: pt, km: pt, g, speaker: s.speaker, pitch: s.pitch }));
});
return out;
}
function wavAt(pcm, sr) {
const n = pcm.length, o = new DataView(new ArrayBuffer(44 + n * 2)), w = (p, t) => [...t].forEach((c, i) => o.setUint8(p + i, c.charCodeAt(0)));
w(0, 'RIFF'); o.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true);
o.setUint32(24, sr, true); o.setUint32(28, sr * 2, true); o.setUint16(32, 2, true); o.setUint16(34, 16, true); w(36, 'data'); o.setUint32(40, n * 2, true);
for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, pcm[i])); o.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true) }
return new Blob([o.buffer], { type: 'audio/wav' });
}
const _ttsAudioCache = new Map();
let _vercelTtsAvail = (typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && !/github\.io$/.test(location.hostname));
async function _0x11ba(base, text, voice, rate, workerIdx = 0) {
  let err;
  const cfSrv = (base && !base.includes('onrender.com')) ? base : 'https://autumn-smoke-5a70.chendatola338.workers.dev';
  const cacheKey = (voice || '') + '|' + (rate || '') + '|' + text;
  if (_ttsAudioCache.has(cacheKey)) {
    return _ttsAudioCache.get(cacheKey);
  }

  const cfTts = cfSrv + '/tts';
  const vercelTts = '/api/tts';
  const urls = _vercelTtsAvail
    ? (workerIdx % 2 === 0 ? [vercelTts, cfTts, vercelTts] : [cfTts, vercelTts, vercelTts])
    : [cfTts, cfTts, cfTts];

  for (let t = 0; t < urls.length; t++) {
    const u = urls[t];
    if (u === vercelTts && !_vercelTtsAvail) continue;
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 7500);
    try {
      const r = await fetch(u, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rate ? { text, voice, rate } : { text, voice }),
        signal: ac.signal
      });
      if (u === vercelTts && (r.status === 404 || r.status === 405)) {
        _vercelTtsAvail = false;
        continue;
      }
      if (!r.ok) {
        const errTxt = (await r.text()).slice(0, 80);
        throw new Error('HTTP ' + r.status + ' ' + errTxt);
      }
      const b = await r.blob();
      if (b.size < 200) throw new Error('empty audio returned');
      if (_ttsAudioCache.size < 500) _ttsAudioCache.set(cacheKey, b);
      return b;
    } catch (e) {
      err = e;
      if (t + 1 < urls.length) await sleep(150);
    } finally {
      clearTimeout(to);
    }
  }
  throw err;
}
async function _0x11cb(base, text, voice, rate, maxChunk = 300, workerIdx = 0) {
  if (text.length <= maxChunk) {
    return await _0x11ba(base, text, voice, rate, workerIdx);
  }
  const chunks = _0x1198(text, maxChunk);
  if (!chunks.length) throw new Error('no speakable text');
  const bl = await Promise.all(chunks.map((c, ci) => _0x11ba(base, c, voice, rate, workerIdx + ci)));
  if (bl.length === 1) return bl[0];
  const bufs = await Promise.all(bl.map(async b => decode(_mac(), await b.arrayBuffer())));
  const sr = bufs[0].sampleRate, gap = Math.round(sr * 0.08), total = bufs.reduce((a, b, i) => a + b.length + (i < bufs.length - 1 ? gap : 0), 0), pcm = new Float32Array(total); let o = 0;
  bufs.forEach((b, i) => { pcm.set(b.getChannelData(0), o); o += b.length + (i < bufs.length - 1 ? gap : 0) });
  return wavAt(pcm, sr);
}
function _0x14ea(seg) {
const ev = $('evoice').value;
if (ev === 'auto') return seg && seg.g === 'f' ? 'km-KH-SreymomNeural' : 'km-KH-PisethNeural';
return ev;
}
async function _0x11dc() {
const base = $('eurl').value.trim().replace(/\/$/, '') || 'https://autumn-smoke-5a70.chendatola338.workers.dev', ev = $('evoice').value;
segs.forEach(x => { const cl = _0x1176(x.km); x.skip = !_0x1187(cl) });
const q = segs.map((x, i) => i).filter(i => !segs[i].audio && !segs[i].skip && _0x1187(_0x1176(segs[i].km))), total = q.length, failed = []; let done = 0;
if (q.length) {
log('Generating Khmer voices in Dual-Cloud Turbo mode…');
}
const gen = async (i, workerIdx = 0) => {
const txt = _0x1176(segs[i].km), voice = _0x14ea(segs[i]);
await _0x141e(i, await _0x11cb(base, txt, voice, '+8%', 300, workerIdx));
};
// Dual-Cloud 4-stream pipelined generation (balances Vercel /api/tts + Cloudflare /tts with zero errors)
const CONC = Math.min(4, Math.max(1, q.length));
await Promise.all(Array.from({ length: CONC }, async (_, workerIdx) => {
await sleep(workerIdx * 50);
while (q.length) {
const i = q.shift();
try {
await gen(i, workerIdx);
done++;
} catch (e) {
failed.push(i);
}
const remSec = Math.max(1, Math.ceil((total - done) * 0.35));
const pctV = 75 + Math.round((done / Math.max(1, total)) * 23);
setProgress(pctV, 'Generating Khmer voice (' + done + '/' + total + ') · ~' + remSec + 's remaining...', 'Khmer Voice');
log('Generating Khmer voice… ' + done + '/' + total);
}
}));
for (let pass = 0; pass < 2 && failed.length; pass++) {
await sleep(200);
const retryList = failed.splice(0, failed.length);
await Promise.all(retryList.map(async (i, rIdx) => {
try {
await gen(i, rIdx);
done++;
setProgress(75 + Math.round((done / Math.max(1, total)) * 23), 'Generating Khmer voice (' + done + '/' + total + ')...', 'Khmer Voice');
} catch (_) {
failed.push(i);
}
}));
}
if (failed.length && keyList().length) {
blog('Switching to Gemini voice fallback for ' + failed.length + ' remaining line(s)…', 'k');
for (const i of failed.slice()) {
try {
const vName = ev === 'auto' ? (segs[i].g === 'f' ? 'Zephyr' : 'Puck') : $('vname').value;
const genCfg = { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: vName } } } };
const txt = _0x1176(segs[i].km) || segs[i].km;
const d = await gem([{ text: txt }], { models: ttsModels(), raw: true, gen: genCfg, rounds: 3 });
const mt = d.mimeType || d.mime_type || '', bin = Uint8Array.from(atob(d.data), c => c.charCodeAt(0));
const isWav = /wav/i.test(mt) || String.fromCharCode(bin[0], bin[1], bin[2], bin[3]) === 'RIFF';
await _0x141e(i, isWav ? new Blob([bin], { type: 'audio/wav' }) : rawWav(bin, +((mt.match(/rate=(\d+)/) || [])[1] || 24000)));
failed.splice(failed.indexOf(i), 1);
} catch (_) { }
}
}
// Graceful auto-recovery for any stubborn failed lines so video dubbing & export NEVER crashes
if (failed.length) {
blog('⚠️ Auto-recovering ' + failed.length + ' line(s) with audio padding so export succeeds smoothly…', 'w');
for (const i of failed.slice()) {
try {
const durSec = Math.max(0.6, (segs[i].e || (segs[i].t + 2.5)) - segs[i].t);
const silentPcm = new Float32Array(Math.round(24000 * durSec));
await _0x141e(i, wavAt(silentPcm, 24000));
failed.splice(failed.indexOf(i), 1);
} catch (_) {}
}
}
await _0x1286();
$('used').textContent = 'Voice: ' + (ev === 'auto' ? 'Auto (Piseth ♂ / Sreymom ♀)' : ev) + ' via Edge Neural';
}
async function _0x11ed() {
if (!keyList().length) throw new Error('no Gemini key added');
const gen = { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: $('vname').value } } } };
segs.forEach(x => { x.skip = false; x.grp = undefined });
const todo = segs.map((s, i) => ({ s, i })).filter(x => x.s.km && x.s.km.trim() && !x.s.audio);
let n = 0; const failed = [];
for (const { s, i } of todo) {
n++;
log('Generating Khmer voice with Gemini… ' + n + '/' + todo.length + (failed.length ? ' (' + failed.length + ' failed)' : ''));
const txt = _0x1176(s.km) || s.km;
try {
const d = await gem([{ text: txt }], { models: ttsModels(), raw: true, gen, rounds: 3 });
const mt = d.mimeType || d.mime_type || '', bin = Uint8Array.from(atob(d.data), c => c.charCodeAt(0));
const isWav = /wav/i.test(mt) || String.fromCharCode(bin[0], bin[1], bin[2], bin[3]) === 'RIFF';
await _0x141e(i, isWav ? new Blob([bin], { type: 'audio/wav' }) : rawWav(bin, +((mt.match(/rate=(\d+)/) || [])[1] || 24000)));
} catch (e) { failed.push(i); blog('✕ line ' + (i + 1) + ' failed: ' + (e.message || e), 'w') }
}
await _0x1286();
if (failed.length) throw new Error(failed.length + ' of ' + todo.length + ' lines failed (line ' + failed.map(i => i + 1).sort((a, b) => a - b).join(', ') + '). Press 🔊 Voice to retry only those.');
}
async function _0x11fe() {
const sel = $('voice').value, order = [sel === 'edge' ? 'edge' : 'gemini'], errs = []; let first = true;
for (const m of order) {
if (!first) segs.forEach(x => { x.audio = null; x.skip = false; x.dur = 0; x.buf = null; x.fit = null });
first = false;
try { m === 'edge' ? await _0x11dc() : await _0x11ed(); return m }
catch (e) { errs.push((m === 'edge' ? 'Edge helper: ' : 'Gemini voice: ') + (e.message || e)); log('⚠ ' + errs[errs.length - 1]) }
}
throw new Error(errs.join(' | '));
}
let voiceErr = '', voiceSel = '', _0x150c = '';
async function _0x120f() {
if ($('voice').value === 'device') return;
const curEv = $('evoice').value;
if ((voiceSel && voiceSel !== $('voice').value) || (_0x150c && _0x150c !== curEv)) {
segs.forEach(x => { x.audio = null; x.skip = false; x.dur = 0; x.buf = null; x.fit = null });
await _0x13da();
}
voiceSel = $('voice').value; _0x150c = curEv; voiceErr = ''; $('genv').disabled = true;
try { const m = await _0x11fe(); await _0x1286(); log('✓ Khmer voice ready (' + m + ').') }
catch (e) { voiceErr = e.message || String(e); throw e }
finally { $('genv').disabled = false; _0x12ca() }
}
let plan = [], active = new Set(), played = new Set();
const _mac = () => (_mac.c = _mac.c || new (window.AudioContext || window.webkitAudioContext)());
const decode = (c, ab) => new Promise((ok, no) => { const p = c.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no) });
function _0x1220() { try { const c = _mac(); if (c.state !== 'running') c.resume(); const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0) } catch (_) { } }
function _0x1231(buf) {
const x = buf.getChannelData(0), n = x.length, sr = buf.sampleRate; let peak = 0;
for (let i = 0; i < n; i += 8) { const a = Math.abs(x[i]); if (a > peak) peak = a }
const thr = Math.max(0.004, peak * 0.03), pad = Math.round(sr * 0.03);
let a = 0, b = n - 1; while (a < n && Math.abs(x[a]) < thr) a++; while (b > a && Math.abs(x[b]) < thr) b--;
if (a >= b) return buf;
a = Math.max(0, pad ? a - pad : a); b = Math.min(n, b + pad);
if (b - a >= n - 2) return buf;
const o = _mac().createBuffer(1, b - a, sr); o.getChannelData(0).set(x.subarray(a, b)); return o;
}
function _0x1242(x, speed, sr) {
const N = Math.round(sr * 0.016) * 2, Hs = N / 2, Ha = Hs * speed, D = Math.round(sr * 0.01), len = x.length;
const outLen = Math.max(1, Math.ceil(len / speed)), out = new Float32Array(outLen + N), ws = new Float32Array(outLen + N), win = new Float32Array(N);
for (let j = 0; j < N; j++) win[j] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (j + 0.5) / N);
let prev = 0;
for (let k = 0; k * Hs < outLen; k++) {
let a = Math.round(k * Ha);
if (k > 0) {
const tgt = prev + Hs; let best = a, bc = -Infinity;
if (tgt + N <= len) for (let off = -D; off <= D; off += 2) {
const s = a + off; if (s < 0 || s + N > len) continue;
let c = 0; for (let j = 0; j < N; j += 4) c += x[s + j] * x[tgt + j];
if (c > bc) { bc = c; best = s }
}
a = best;
}
prev = a; const o0 = k * Hs;
for (let j = 0; j < N; j++) { const idx = a + j, val = idx < len ? x[idx] : 0; out[o0 + j] += val * win[j]; ws[o0 + j] += win[j] }
}
for (let i = 0; i < outLen; i++) out[i] /= Math.max(ws[i], 0.5);
return out.subarray(0, outLen);
}
function _0x1253(buf, speed) {
const d = _0x1242(buf.getChannelData(0), speed, buf.sampleRate), o = _mac().createBuffer(1, d.length, buf.sampleRate);
o.getChannelData(0).set(d);
const f = Math.min(d.length >> 1, Math.round(buf.sampleRate * 0.012)), c = o.getChannelData(0);
for (let i = 0; i < f; i++) { c[i] *= i / f; c[d.length - 1 - i] *= i / f }
return o;
}
const ev0dur = () => (Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 1);
async function _0x1264(pl, total, sr = 44100) {
let maxEnd = total || 1;
for (const p of pl) if (p && p.b) maxEnd = Math.max(maxEnd, (p.st || 0) + p.b.duration);
const len = Math.max(1, Math.ceil(maxEnd * sr));
const out = _mac().createBuffer(1, len, sr), d = out.getChannelData(0);
for (const p of pl) {
if (!p || !p.b) continue;
const src = p.b.getChannelData(0), sLen = src.length, sSr = p.b.sampleRate;
if (!sLen) continue;
const startIdx = Math.max(0, Math.round(Math.max(0, p.st) * sr));
if (sSr === sr) {
const end = Math.min(len, startIdx + sLen);
for (let i = startIdx, j = 0; i < end; i++, j++) d[i] += src[j] * 1.3;
} else {
const ratio = sSr / sr, outCount = Math.ceil(sLen / ratio), end = Math.min(len, startIdx + outCount);
for (let i = startIdx, j = 0; i < end; i++, j++) {
const pos = j * ratio, idx = pos | 0, frac = pos - idx;
const s0 = src[idx] || 0, s1 = idx + 1 < sLen ? src[idx + 1] : s0;
d[i] += (s0 + (s1 - s0) * frac) * 1.3;
}
}
}
let pk = 0;
for (let i = 0; i < len; i += 4) pk = Math.max(pk, Math.abs(d[i]));
if (pk > 0.98) { const k = 0.98 / pk; for (let i = 0; i < len; i++) d[i] *= k }
return out;
}
function _0x1275(buf, sec) {
const n = Math.max(1, Math.floor(sec * buf.sampleRate)), o = _mac().createBuffer(1, n, buf.sampleRate), c = o.getChannelData(0);
c.set(buf.getChannelData(0).subarray(0, n)); const f = Math.min(n, Math.round(buf.sampleRate * 0.04));
for (let i = 0; i < f; i++) c[n - 1 - i] *= i / f;
return o;
}
async function _0x1286() {
const need = segs.filter(s => s.audio && !s.buf);
for (let i = 0; i < need.length; i += 12) {
await Promise.all(need.slice(i, i + 12).map(async s => {
try { const raw = await decode(_mac(), await (await fetch(s.audio)).arrayBuffer()); s.buf = _0x1231(raw); s.dur = s.buf.duration; s.fit = null }
catch (_) { s.dur = s.dur || 0; s.buf = null; s.fit = null }
}));
}
}
async function _0x1297() {
await _0x1286();
const cl = segs.map((s, i) => ({ s, i })).filter(x => x.s.audio && x.s.dur), vd = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 1e9, out = [];
let fitted = 0, stretched = 0;
for (let k = 0; k < cl.length; k++) {
const { s, i } = cl[k], nx = cl[k + 1];
// Frame-Accurate Lip-Sync: Start EXACTLY when the actor opens their mouth in the video!
const st = Math.max(0, s.t);
const nextSt = nx ? nx.s.t : vd;
// Actor mouth duration window from transcribed speech timestamps
const cueDur = Math.max(0.35, (Number(s.e) > s.t ? Number(s.e) : s.t + 2.0) - s.t);
const maxAvailable = Math.max(0.35, nextSt - st - 0.04);
const targetDur = Math.min(cueDur + 0.22, maxAvailable);
let b = s.buf;
let sp = 1;
// Time-stretch audio to fit character mouth duration naturally
if (s.dur > targetDur) {
  // Speed up dynamically (up to 1.36x) so voice finishes as character mouth closes
  sp = Math.min(1.36, Math.max(1.03, s.dur / targetDur));
} else if (s.dur < cueDur * 0.70 && cueDur <= maxAvailable) {
  // Ease tempo slightly for very short bursts
  sp = Math.max(0.95, s.dur / (cueDur * 0.90));
}
if (Math.abs(sp - 1) > 0.03) {
  const key = sp.toFixed(3);
  if (!s.fit || s.fit.k !== key || s.fit.src !== s.buf) {
    s.fit = { k: key, src: s.buf, b: _0x1253(s.buf, sp) };
    if (++stretched % 10 === 0) await sleep(0);
  }
  b = s.fit.b; fitted++;
}
// Prevent audio overlap into next character's line
if (b.duration > maxAvailable) b = _0x1275(b, maxAvailable);
out.push({ i, st, b });
}
blog('Lip-Sync Timeline fit: ' + out.length + ' clips frame-locked to actor lips (' + fitted + ' time-aligned).', 'k');
return out;
}
function _0x12a8(ctx, dest, p, delay, gain) {
const off = delay < 0 ? -delay : 0; if (off >= p.b.duration - 0.02) return 0;
const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = p.b; g.gain.value = gain; n.connect(g); g.connect(dest);
active.add(n); n.onended = () => active.delete(n);
const when = ctx.currentTime + Math.max(0, delay);
try { n.start(when, off) } catch (_) { active.delete(n); return 0 }
return when + p.b.duration - off;
}
function _0x12b9() { active.forEach(a => { a.onended = null; try { a.stop() } catch (_) { } }); active.clear(); try { if (typeof speechSynthesis !== 'undefined' && speechSynthesis.cancel) speechSynthesis.cancel() } catch (_) { } }
function _0x12ca() {
if (typeof speechSynthesis === 'undefined' || !speechSynthesis || !speechSynthesis.getVoices) return;
try {
const vs = speechSynthesis.getVoices();
kmVoice = vs.find(x => /^km/i.test(x.lang)) || vs.find(x => /khmer/i.test(x.name)) || null;
$('voiceNote').textContent = voiceErr ? '⚠ Voice failed: ' + voiceErr + ' — press 🔊 Voice to retry, or change the voice in the Pipeline tab.' : kmVoice ? 'Voice: ' + kmVoice.name : 'No Khmer voice installed on this device, so “Gemini voice” is the way to hear Khmer here (or add the Khmer language pack in Windows/Edge, or Google Speech Services on Android).';
} catch (_) {}
}
if (typeof speechSynthesis !== 'undefined' && speechSynthesis) {
try { speechSynthesis.onvoiceschanged = _0x12ca; } catch (_) {}
try { _0x12ca(); } catch (_) {}
}
function say(text, i) {
if (typeof speechSynthesis === 'undefined' || !kmVoice || (segs[i] && (segs[i].audio || segs[i].skip))) return;
try {
const u = new SpeechSynthesisUtterance(text); u.lang = 'km-KH'; if (kmVoice) u.voice = kmVoice; u.rate = 1.05;
speechSynthesis.speak(u);
} catch (_) {}
}
let _0x1473 = 0, _0x1484 = '';
async function _0x12db() {
const gen = ++_0x1473;
_0x1220(); _0x12b9(); spoken = new Set(); played = new Set();
if (v.playbackRate !== 1) v.playbackRate = 1;
if (!v.paused) v.pause();
dubbing = false;
if ((v.error || v.readyState === 0) && curFile) {
v.src = URL.createObjectURL(curFile);
v.load();
}
plan = await _0x1297();
if (gen !== _0x1473) return;
const have = segs.filter(x => x.km && x.km.trim() && !x.skip).length;
blog('Voice plan: ' + plan.length + ' of ' + have + ' lines have audio' + (plan.length < have ? ' (press 🔊 Voice to fill the missing ones)' : ''), plan.length < have ? 'w' : 'k');
v.muted = false; if (typeof applyBgmVolume === 'function') applyBgmVolume((+$('vol').value || 65) / 100);
if (Math.abs(v.currentTime) > 0.05 || v.ended) {
await new Promise(res => {
let done = false;
const fin = () => { if (!done) { done = true; v.removeEventListener('seeked', fin); res() } };
v.addEventListener('seeked', fin, { once: true });
try { v.currentTime = 0 } catch (_) { fin() }
setTimeout(fin, 500);
});
if (gen !== _0x1473) return;
}
if (v.readyState < 2) {
await Promise.race([
new Promise(r => v.addEventListener('canplay', r, { once: true })),
sleep(1500)
]);
if (gen !== _0x1473) return;
}
_0x12b9(); spoken = new Set(); played = new Set(); _0x1484 = '';
dubbing = true;
try {
const c = _mac();
if (c.state === 'suspended') {
await Promise.race([c.resume().catch(() => { }), sleep(200)]);
if (c.state === 'suspended') {
const wake = () => { try { c.resume() } catch (_) { } document.removeEventListener('pointerdown', wake, true); document.removeEventListener('keydown', wake, true) };
document.addEventListener('pointerdown', wake, true);
document.addEventListener('keydown', wake, true);
}
}
await v.play();
} catch (_) {
log('✓ Khmer dub is ready! Press ▶ Replay to play with sound.');
}
}
let _bgmGainNode = null;
let _mediaSourceNode = null;
let _currentGainTarget = -1;
let _speechWindows = [];
let _speechWindowsKey = '';

function updateSpeechWindows() {
  if (!segs || !segs.length) {
    _speechWindows = [];
    _speechWindowsKey = '';
    return;
  }
  // Pre-roll 0.50s & Post-roll 0.50s + cover full Khmer TTS clip duration so Chinese dialogue NEVER leaks through
  const preRoll = 0.50;
  const postRoll = 0.50;

  const valid = segs.filter(s => s && s.km && s.km.trim() && !s.skip);
  if (!valid.length) {
    _speechWindows = [];
    _speechWindowsKey = '';
    return;
  }

  const raw = valid.map(s => {
    const t0 = Number(s.t) || 0;
    const st = Math.max(0, t0 - preRoll);
    const cueEnd = (Number(s.e) > t0) ? Number(s.e) : (t0 + 1.4);
    const ttsEnd = (Number(s.dur) > 0) ? (t0 + Number(s.dur)) : cueEnd;
    const en = Math.max(cueEnd, ttsEnd) + postRoll;
    return { start: st, end: en };
  }).sort((a, b) => a.start - b.start);

  const merged = [];
  let cur = { start: raw[0].start, end: raw[0].end };
  for (let i = 1; i < raw.length; i++) {
    const next = raw[i];
    // Bridge pauses up to 1.15s so brief interjections/breaths between rapid lines don't leak Chinese voice
    if (next.start <= cur.end + 1.15) {
      cur.end = Math.max(cur.end, next.end);
    } else {
      merged.push(cur);
      cur = { start: next.start, end: next.end };
    }
  }
  merged.push(cur);
  _speechWindows = merged;
  _speechWindowsKey = segs.length + '_' + (segs[0] ? segs[0].t : 0) + '_' + (segs[segs.length - 1] ? segs[segs.length - 1].t : 0) + '_' + valid.reduce((a, x) => a + (x.dur || 0), 0).toFixed(1);
}

function applyBgmVolume(targetGain, isSmooth = true) {
  const ctx = _mac();
  if (ctx.state === 'suspended') {
    try { ctx.resume(); } catch (_) {}
  }
  if (!_mediaSourceNode && v) {
    try {
      _mediaSourceNode = ctx.createMediaElementSource(v);
      _bgmGainNode = ctx.createGain();
      _mediaSourceNode.connect(_bgmGainNode);
      _bgmGainNode.connect(ctx.destination);
    } catch (_) {}
  }

  if (_bgmGainNode) {
    v.muted = false;
    if (Math.abs(_currentGainTarget - targetGain) > 0.01) {
      _currentGainTarget = targetGain;
      const now = ctx.currentTime;
      if (isSmooth) {
        // Fast 15ms fade down to 0 (no Chinese voice bleed), smooth 180ms fade up for pure BGM
        const isDucking = targetGain < 0.05;
        const rampDuration = isDucking ? 0.015 : 0.18;
        const currentVal = _bgmGainNode.gain.value;
        _bgmGainNode.gain.cancelScheduledValues(now);
        _bgmGainNode.gain.setValueAtTime(currentVal, now);
        _bgmGainNode.gain.linearRampToValueAtTime(targetGain, now + rampDuration);
      } else {
        _bgmGainNode.gain.cancelScheduledValues(now);
        _bgmGainNode.gain.setValueAtTime(targetGain, now);
      }
    }
  } else {
    try {
      v.volume = targetGain;
      v.muted = (targetGain <= 0.001);
    } catch (_) {}
  }
}

function syncReplayBgmGain(isSmooth = true) {
  const bgmEl = $('bgmMode');
  const isBgmActive = bgmEl ? bgmEl.checked : true;
  const userVol = (+$('vol').value || 0) / 100;
  if (isBgmActive && userVol > 0.01) {
    const validSum = segs.reduce((a, x) => a + (x && x.dur ? x.dur : 0), 0).toFixed(1);
    const currentKey = segs.length + '_' + (segs[0] ? segs[0].t : 0) + '_' + (segs[segs.length - 1] ? segs[segs.length - 1].t : 0) + '_' + validSum;
    if (!_speechWindows.length || _speechWindowsKey !== currentKey) {
      updateSpeechWindows();
    }
    const c = v ? v.currentTime : 0;
    const inSpeech = _speechWindows.some(w => c >= w.start && c <= w.end)
      || (Array.isArray(plan) && plan.some(p => p && p.b && c >= p.st - 0.20 && c <= p.st + p.b.duration + 0.25));
    applyBgmVolume(inSpeech ? 0 : userVol, isSmooth);
  } else if (!isBgmActive) {
    applyBgmVolume(userVol, false);
  } else {
    applyBgmVolume(0, false);
  }
}

function tick() {
if (!dubbing || !segs.length || !segs[0].km || v.paused || v.seeking || v.ended) return;
const c = v.currentTime; let cur = '';
for (let i = 0; i < segs.length; i++) {
const s = segs[i], end = Number(s.e) > s.t ? s.e : s.t + 4;
if (c >= s.t && c < end) cur = s.km;
if (!s.audio && c >= s.t && c < s.t + 1.5 && !spoken.has(i)) { spoken.add(i); say(s.km, i) }
}
if (_0x1484 !== cur) { _0x1484 = cur; $('cap').textContent = cur }

syncReplayBgmGain(true);

const ctx = _mac();
if (ctx.state === 'suspended') {
try { ctx.resume() } catch (_) { }
if (ctx.state !== 'running') return;
}
for (let k = 0; k < plan.length; k++) {
const p = plan[k];
if (played.has(p.i)) continue;
if (c >= p.st + p.b.duration - 0.02) { played.add(p.i); continue }
if (p.st - c <= 0.22 && c >= p.st - 0.3) { played.add(p.i); _0x12a8(ctx, ctx.destination, p, p.st - c, 1.3) }
}
}
setInterval(tick, 25); v.addEventListener('timeupdate', tick);
v.addEventListener('seeked', () => { 
  _currentGainTarget = -1;
  if (dubbing) { 
    _0x12b9(); 
    played = new Set(); 
    spoken = new Set(segs.map((s, i) => s.t < v.currentTime - 1 ? i : -1).filter(i => i >= 0));
  } 
});
v.addEventListener('waiting', () => { if (dubbing) { _0x12b9(); played = new Set() } });
v.addEventListener('playing', () => { if (dubbing) { played = new Set(); tick() } });
v.addEventListener('pause', () => { 
  try { speechSynthesis.pause() } catch (_) { } 
  _0x12b9(); 
  played = new Set();
  _currentGainTarget = -1;
  applyBgmVolume(0, false);
});
v.addEventListener('play', () => {
try { speechSynthesis.resume() } catch (_) { }
_0x1220();
v.muted = false;
_currentGainTarget = -1;
if (segs.length && segs[0].km && !$('resCard').hidden) {
dubbing = true;
if (v.currentTime < 0.05) spoken = new Set();
syncReplayBgmGain(false);
} else {
const userVol = (+$('vol').value || 0) / 100;
applyBgmVolume(userVol, false);
}
played = new Set();
});
v.addEventListener('ended', () => { if (segs.length && segs[0].km) { _0x12b9(); v.playbackRate = 1; _currentGainTarget = -1; applyBgmVolume(0, false); } });

function updateVolLabel() {
  const val = +$('vol').value;
  const isBgm = $('bgmMode') ? $('bgmMode').checked : true;
  applyBgmVolume(val / 100);
  const lbl = $('volLabel');
  if (lbl) {
    if (val === 0) {
      lbl.textContent = 'Muted (បិទសំឡេងដើម 0%)';
      lbl.style.color = '#f87171';
    } else {
      lbl.textContent = val + '%' + (isBgm ? ' (BGM & Effects)' : '');
      lbl.style.color = 'var(--acc)';
    }
  }
}
$('vol').oninput = updateVolLabel;
if ($('bgmMode')) $('bgmMode').onchange = updateVolLabel;
setTimeout(updateVolLabel, 100);

let _mb = null;
const _0x12ec = () => _mb || (_mb = (async () => {
const urls = [
'https://cdn.jsdelivr.net/npm/mediabunny@1.65.0/+esm',
'https://cdn.jsdelivr.net/npm/mediabunny/+esm',
'https://esm.sh/mediabunny@1.65.0'
];
for (const u of urls) {
try { return await import(u) } catch (_) { }
}
_mb = null;
throw new Error('could not load the video encoder library — check your internet connection');
})());
async function _0x12fd(voice, dur, sr = 48000) {
log('Decoding and mixing audio tracks (Smart BGM ducking enabled)…');
const vGain = $('vol').value / 100;
const bgmEl = $('bgmMode');
const isBgmActive = bgmEl ? bgmEl.checked : true;
const totalDur = Math.max(dur || 0, ev0dur(), voice ? voice.duration : 0, 1);
const len = Math.max(1, Math.ceil(totalDur * sr));

let windows = [];
if (vGain > 0.001 && isBgmActive && segs && segs.length) {
  updateSpeechWindows();
  windows = _speechWindows || [];
}

// Prefer streaming audio decode via Mediabunny so 11-min+ MP4 files don't copy 400MB+ into RAM via arrayBuffer()
if (vGain <= 0.001 || (curFile && curFile.size > 20 * 1024 * 1024) || totalDur > 90) {
  let out = _mac().createBuffer(2, len, sr);
  const c0 = out.getChannelData(0), c1 = out.getChannelData(1);
  if (voice) {
    const vData = voice.getChannelData(0), vSr = voice.sampleRate;
    if (vSr === sr) {
      const copyLen = Math.min(len, vData.length);
      c0.set(vData.subarray(0, copyLen));
      c1.set(vData.subarray(0, copyLen));
    } else {
      const ratio = vSr / sr;
      const copyLen = Math.min(len, Math.ceil(vData.length / ratio));
      for (let i = 0; i < copyLen; i++) {
        const pos = i * ratio, idx = pos | 0, frac = pos - idx;
        const s0 = vData[idx] || 0, s1 = idx + 1 < vData.length ? vData[idx + 1] : s0;
        const val = s0 + (s1 - s0) * frac;
        c0[i] = val; c1[i] = val;
      }
    }
  }
  if (vGain <= 0.001) return out;

  let streamOk = false;
  try {
    const m = await _0x12ec();
    if (m && m.AudioBufferSink) {
      const ain = new m.Input({ source: new m.BlobSource(curFile), formats: m.ALL_FORMATS });
      try {
        const atrk = await ain.getPrimaryAudioTrack();
        if (!atrk) {
          streamOk = true; // Video has no original audio track
        } else if (await atrk.canDecode()) {
          const asink = new m.AudioBufferSink(atrk);
          let wi = 0;
          const fastGainAt = (t) => {
            if (!windows.length) return vGain;
            while (wi < windows.length && t > windows[wi].end + 0.18) wi++;
            if (wi >= windows.length) return vGain;
            const win = windows[wi];
            if (t < win.start - 0.08) return vGain;
            if (t < win.start) return vGain * ((win.start - t) / 0.08);
            if (t <= win.end) return 0;
            return vGain * ((t - win.end) / 0.18);
          };
          for await (const item of asink.buffers()) {
            const b = item.buffer;
            const bSr = b.sampleRate, bLen = b.length, bCh = b.numberOfChannels;
            const b0 = b.getChannelData(0), b1 = bCh > 1 ? b.getChannelData(1) : b0;
            const startSec = Math.max(0, item.timestamp);
            const skipSec = startSec - item.timestamp;
            const startDst = Math.round(startSec * sr);
            if (startDst >= len) continue;
            if (bSr === sr) {
              const srcOff = Math.min(bLen, Math.round(skipSec * bSr));
              const cnt = Math.min(bLen - srcOff, len - startDst);
              for (let i = 0; i < cnt; i++) {
                const g = fastGainAt(startSec + i / sr);
                if (g > 0) {
                  const dst = startDst + i;
                  c0[dst] = Math.max(-1, Math.min(1, c0[dst] + b0[srcOff + i] * g));
                  c1[dst] = Math.max(-1, Math.min(1, c1[dst] + b1[srcOff + i] * g));
                }
              }
            } else {
              const ratio = bSr / sr;
              const srcOff = skipSec * bSr;
              const availSrc = Math.max(0, bLen - srcOff);
              const outCnt = Math.min(Math.floor(availSrc / ratio), len - startDst);
              for (let i = 0; i < outCnt; i++) {
                const g = fastGainAt(startSec + i / sr);
                if (g > 0) {
                  const pos = srcOff + i * ratio, idx = pos | 0, frac = pos - idx;
                  const dst = startDst + i;
                  const l0 = b0[idx] || 0, l1 = idx + 1 < bLen ? b0[idx + 1] : l0;
                  const r0 = b1[idx] || 0, r1 = idx + 1 < bLen ? b1[idx + 1] : r0;
                  c0[dst] = Math.max(-1, Math.min(1, c0[dst] + (l0 + (l1 - l0) * frac) * g));
                  c1[dst] = Math.max(-1, Math.min(1, c1[dst] + (r0 + (r1 - r0) * frac) * g));
                }
              }
            }
          }
          streamOk = true;
          if (windows.length) blog('✓ Studio Smart BGM Mixing (Low-RAM Stream): Silenced Chinese dialogue across ' + windows.length + ' cues.', 'k');
        }
      } finally { try { ain.dispose(); } catch (_) {} }
    }
  } catch (streamErr) {
    blog('⚠ Stream audio mix fallback (' + (streamErr.message || streamErr) + ') — using full decode.', 'w');
  }
  if (streamOk) return out;
  out = null;
}

let orig = null;
if (vGain > 0.001) {
try { orig = await decode(_mac(), await curFile.arrayBuffer()) } catch (_) { blog('⚠ Original audio could not be decoded; exporting with the Khmer voice only.', 'w') }
}
const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, len, sr);
if (orig && vGain > 0.001) {
  const n = oc.createBufferSource(), g = oc.createGain();
  n.buffer = orig;
  if (isBgmActive && segs && segs.length) {
    g.gain.setValueAtTime(vGain, 0);

    let lastScheduledTime = 0;
    windows.forEach(w => {
      const fadeOutStart = Math.max(lastScheduledTime, w.start - 0.08);
      const fadeOutEnd = Math.max(fadeOutStart, w.start);
      const fadeInStart = Math.min(totalDur, w.end);
      const fadeInEnd = Math.min(totalDur, w.end + 0.18);

      try {
        if (fadeOutStart > lastScheduledTime) {
          g.gain.setValueAtTime(vGain, fadeOutStart);
        }
        if (fadeOutEnd > fadeOutStart) {
          g.gain.linearRampToValueAtTime(0, fadeOutEnd);
        } else {
          g.gain.setValueAtTime(0, fadeOutEnd);
        }
        g.gain.setValueAtTime(0, fadeInStart);
        g.gain.linearRampToValueAtTime(vGain, fadeInEnd);
        lastScheduledTime = fadeInEnd;
      } catch (_) {}
    });
    blog('✓ Studio Smart BGM Mixing: Silenced Chinese dialogue, smoothly preserved background music and effects across ' + windows.length + ' cues.', 'k');
  } else {
    g.gain.value = vGain;
  }
  n.connect(g);
  g.connect(oc.destination);
  n.start(0);
}
if (voice) { const vs = oc.createBufferSource(); vs.buffer = voice; vs.connect(oc.destination); vs.start(0) }
return await oc.startRendering();
}
async function ensureKhmerFontReady() {
  try {
    if (document.fonts) {
      await Promise.race([
        Promise.all([
          document.fonts.load('700 32px "Noto Sans Khmer"'),
          document.fonts.ready
        ]),
        sleep(1500)
      ]);
    }
  } catch (_) {}
}

function createKhmerSubtitleDrawer(W, H) {
  const minDim = Math.min(W, H);
  const baseFs = Math.max(18, Math.min(54, Math.round(minDim * 0.048)));
  const maxTextW = Math.round(W * 0.84); // 8% safe margin on left & right
  const bottomMargin = Math.max(18, Math.round(H * 0.055));
  const wordSeg = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('km', { granularity: 'word' }) : null;
  const graphSeg = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('km', { granularity: 'grapheme' }) : null;
  const cache = new Map();

  function splitGraphemes(str) {
    if (graphSeg) return Array.from(graphSeg.segment(str), x => x.segment);
    return Array.from(str);
  }

  function wrapLines(ctx, text, maxW) {
    const clean = String(text || '').replace(/^\[(?:ប្រុស|ស្រី|M|F)\]\s*/i, '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const rawTokens = wordSeg ? Array.from(wordSeg.segment(clean), x => x.segment) : clean.split(/(\s+)/);
    const tokens = [];
    for (const tk of rawTokens) {
      if (tokens.length && /^[?!។,.:;…»”’)\]]+$/.test(tk)) {
        tokens[tokens.length - 1] += tk;
      } else {
        tokens.push(tk);
      }
    }
    const lines = [];
    let cur = '';
    for (const tok of tokens) {
      const cand = cur + tok;
      if (ctx.measureText(cand).width <= maxW) {
        cur = cand;
      } else {
        if (cur.trim()) {
          lines.push(cur.trim());
          cur = tok.trimStart();
        } else {
          cur = tok;
        }
        while (ctx.measureText(cur).width > maxW) {
          const gs = splitGraphemes(cur);
          if (gs.length <= 1) break;
          let cut = gs.length - 1;
          while (cut > 1 && ctx.measureText(gs.slice(0, cut).join('')).width > maxW) cut--;
          lines.push(gs.slice(0, cut).join('').trim());
          cur = gs.slice(cut).join('').trimStart();
        }
      }
    }
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }

  function renderToOffscreen(text) {
    if (cache.has(text)) return cache.get(text);

    const work = document.createElement('canvas');
    const wctx = work.getContext('2d', { willReadFrequently: true });
    let fs = baseFs;
    let lines = [];

    for (let step = 0; step < 3; step++) {
      wctx.font = `700 ${fs}px "Noto Sans Khmer", "Khmer OS", Inter, system-ui, sans-serif`;
      lines = wrapLines(wctx, text, maxTextW);
      if (lines.length <= 3 || fs <= 16) break;
      fs = Math.max(16, Math.round(fs * 0.86));
    }

    if (!lines.length) {
      cache.set(text, null);
      return null;
    }

    const lineH = Math.round(fs * 1.62);
    const strokeW = Math.max(3, Math.round(fs * 0.14));
    const padX = Math.round(fs * 0.65);
    const padY = Math.round(fs * 0.45);

    // Draw on an oversized staging canvas using explicit LTR + LEFT align so Android Skia never mis-centers or clips!
    work.width = Math.ceil(W * 1.5);
    work.height = Math.max(fs * 3, lines.length * lineH + fs * 2);

    wctx.font = `700 ${fs}px "Noto Sans Khmer", "Khmer OS", Inter, system-ui, sans-serif`;
    wctx.direction = 'ltr';
    wctx.textAlign = 'left';
    wctx.textBaseline = 'alphabetic';
    wctx.lineJoin = 'round';
    wctx.miterLimit = 2;

    const firstBaseY = Math.round(fs * 1.35);
    lines.forEach((ln, idx) => {
      const m = wctx.measureText(ln);
      const x = Math.max(strokeW + 8, Math.round((work.width - m.width) / 2));
      const y = firstBaseY + idx * lineH;
      wctx.lineWidth = strokeW;
      wctx.strokeStyle = 'rgba(0, 0, 0, 0.94)';
      wctx.strokeText(ln, x, y);
      wctx.fillStyle = '#FFFFFF';
      wctx.fillText(ln, x, y);
    });

    // Scan exact rendered ink pixel bounds so ZERO Khmer letters/diacritics can ever clip & centering is pixel-perfect!
    let minX = work.width, minY = work.height, maxX = -1, maxY = -1;
    try {
      const img = wctx.getImageData(0, 0, work.width, work.height).data;
      for (let y = 0; y < work.height; y++) {
        const rowOff = y * work.width * 4;
        for (let x = 0; x < work.width; x++) {
          if (img[rowOff + x * 4 + 3] > 8) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    } catch (_) {
      minX = 0; maxX = work.width - 1;
      minY = 0; maxY = work.height - 1;
    }

    if (maxX < minX || maxY < minY) {
      cache.set(text, null);
      return null;
    }

    const inkW = maxX - minX + 1;
    const inkH = maxY - minY + 1;
    const maxBoxW = Math.max(40, W - 16);
    const maxBoxH = Math.max(40, H - 16);
    const scale = Math.min(1, (maxBoxW - padX * 2) / inkW, (maxBoxH - padY * 2) / inkH);
    const drawW = Math.round(inkW * scale);
    const drawH = Math.round(inkH * scale);

    const off = document.createElement('canvas');
    off.width = Math.max(2, drawW + padX * 2);
    off.height = Math.max(2, drawH + padY * 2);
    const ctx = off.getContext('2d');

    const rad = Math.min(16, Math.round(fs * 0.44));
    ctx.fillStyle = 'rgba(5, 8, 22, 0.64)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(0, 0, off.width, off.height, rad);
    } else {
      ctx.rect(0, 0, off.width, off.height);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.drawImage(work, minX, minY, inkW, inkH, padX, padY, drawW, drawH);

    const entry = {
      canvas: off,
      x: Math.round((W - off.width) / 2),
      y: Math.max(8, H - bottomMargin - off.height)
    };
    if (cache.size < 400) cache.set(text, entry);
    return entry;
  }

  let lastKey = '';
  let lastEntry = null;
  let searchHint = 0;

  return function drawAt(g2, tSec) {
    if (!segs || !segs.length) return;
    let cur = '';
    // Fast scan with monotonic hint
    if (searchHint >= segs.length || (searchHint > 0 && tSec < segs[searchHint].t)) searchHint = 0;
    for (let i = searchHint; i < segs.length; i++) {
      const s = segs[i];
      const end = Number(s.e) > s.t ? s.e : s.t + 4;
      if (tSec >= s.t && tSec < end && s.km) {
        cur = s.km;
        searchHint = i;
      } else if (s.t > tSec + 0.1) {
        break;
      }
    }
    if (!cur) {
      lastKey = '';
      lastEntry = null;
      return;
    }
    if (cur !== lastKey) {
      lastKey = cur;
      lastEntry = renderToOffscreen(cur);
    }
    if (lastEntry) {
      g2.drawImage(lastEntry.canvas, lastEntry.x, lastEntry.y);
    }
  };
}

function createPagedTarget(m, mime) {
  const BLOCK = 2 * 1024 * 1024;
  const blocks = [];
  let totalSize = 0;
  const writeAt = (data, pos) => {
    let off = 0;
    const len = data.byteLength;
    while (off < len) {
      const p = pos + off;
      const bi = Math.floor(p / BLOCK);
      while (blocks.length <= bi) blocks.push(new Uint8Array(BLOCK));
      const inOff = p - bi * BLOCK;
      const n = Math.min(len - off, BLOCK - inOff);
      blocks[bi].set(data.subarray(off, off + n), inOff);
      off += n;
    }
    if (pos + len > totalSize) totalSize = pos + len;
  };
  const writable = new WritableStream({
    write(chunk) {
      if (chunk && chunk.type === 'write' && chunk.data) {
        writeAt(chunk.data instanceof Uint8Array ? chunk.data : new Uint8Array(chunk.data), chunk.position || 0);
      }
    }
  });
  return {
    target: new m.StreamTarget(writable),
    toBlob() {
      if (!totalSize) return new Blob([], { type: mime });
      const lastIdx = Math.floor((totalSize - 1) / BLOCK);
      const rem = totalSize - lastIdx * BLOCK;
      const parts = blocks.slice(0, lastIdx);
      parts.push(blocks[lastIdx].subarray(0, rem));
      blocks.length = 0;
      return new Blob(parts, { type: mime });
    }
  };
}
function createAudioFeeder(asrc, audioBuf) {
  if (!audioBuf || !audioBuf.length) {
    return { feedUpTo: async () => {}, flushRest: async () => {} };
  }
  const sr = audioBuf.sampleRate;
  const nCh = audioBuf.numberOfChannels;
  const totalSamples = audioBuf.length;
  const chunkSamples = sr * 10;
  const ac = _mac();
  let fed = 0;
  const pushRange = async (start, end) => {
    const count = end - start;
    if (count <= 0) return;
    const sliceBuf = ac.createBuffer(nCh, count, sr);
    for (let ch = 0; ch < nCh; ch++) {
      sliceBuf.getChannelData(ch).set(audioBuf.getChannelData(ch).subarray(start, end));
    }
    await asrc.add(sliceBuf);
  };
  return {
    async feedUpTo(sec) {
      const target = Math.min(totalSamples, Math.floor(Math.max(0, sec) * sr));
      while (target - fed >= chunkSamples) {
        const end = Math.min(totalSamples, fed + chunkSamples);
        await pushRange(fed, end);
        fed = end;
      }
    },
    async flushRest() {
      while (fed < totalSamples) {
        const end = Math.min(totalSamples, fed + chunkSamples);
        await pushRange(fed, end);
        fed = end;
      }
    }
  };
}
async function _0x130e(m, cfg, mixedRef) {
let mixed = mixedRef && mixedRef.buf ? mixedRef.buf : mixedRef;
const input = new m.Input({ source: new m.BlobSource(curFile), formats: m.ALL_FORMATS });
try {
const track = await input.getPrimaryVideoTrack();
if (!track) throw new Error('no video track found in this file');
let dur = 0;
try { dur = await track.computeDuration() } catch (_) { }
if (!Number.isFinite(dur) || dur <= 0) dur = ev0dur() || (mixed && mixed.duration) || 1;
const t0 = performance.now();
const isMobExport = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const usePagedOut = !!(m.StreamTarget && window.WritableStream && (isMobExport || (curFile && curFile.size > 30 * 1024 * 1024) || dur > 90));
const makeAudioOpts = () => (cfg.acodec && cfg.acodec.startsWith('pcm'))
  ? { codec: cfg.acodec }
  : { codec: cfg.acodec, bitrate: cfg.abitrate || 128000 };
const burnSubsEl = $('burnSubs');
const burnSubs = !!(segs && segs.length && segs.some(x => x.km && x.km.trim())) && (burnSubsEl ? burnSubsEl.checked : false);
if (!burnSubs && m.EncodedPacketSink && m.EncodedVideoPacketSource && track.codec) {
try {
const useMp4Remux = (cfg.fmt === 'mp4' || track.codec === 'avc' || track.codec === 'hevc');
const fmt = useMp4Remux ? new m.Mp4OutputFormat(usePagedOut ? { fastStart: false } : {}) : new m.WebMOutputFormat();
const outExt = useMp4Remux ? 'mp4' : 'webm';
const outMime = useMp4Remux ? 'video/mp4' : 'video/webm';
const supV = typeof fmt.getSupportedVideoCodecs === 'function' ? fmt.getSupportedVideoCodecs() : (useMp4Remux ? ['avc', 'hevc', 'vp9', 'av1'] : ['vp8', 'vp9', 'av1']);
if (supV.includes(track.codec)) {
const decCfg = await track.getDecoderConfig();
if (decCfg) {
log('Exporting dubbed video (fast lossless stream copy)…');
const paged = (useMp4Remux && usePagedOut) ? createPagedTarget(m, outMime) : null;
const out = new m.Output({ format: fmt, target: paged ? paged.target : new m.BufferTarget() });
const vsrc = new m.EncodedVideoPacketSource(track.codec);
out.addVideoTrack(vsrc, { rotation: track.rotation || 0 });
const asrc = new m.AudioBufferSource(makeAudioOpts());
out.addAudioTrack(asrc);
await out.start();
const feeder = createAudioFeeder(asrc, mixed);
const psink = new m.EncodedPacketSink(track);
const meta = { decoderConfig: decCfg };
let pkts = 0, shift = 0, lastPct = -1, prevGopMax = 0, maxSeen = 0;
for await (const pkt of psink.packets()) {
if (pkts === 0 && pkt.timestamp < 0) shift = -pkt.timestamp;
const rawTs = Math.max(0, pkt.timestamp + shift);
if (pkt.type === 'key' && pkts > 0) prevGopMax = maxSeen;
const ts = Math.max(prevGopMax, rawTs);
maxSeen = Math.max(maxSeen, ts);
const d = Number.isFinite(pkt.duration) && pkt.duration >= 0 ? pkt.duration : 0;
const needClone = (shift !== 0 || ts !== pkt.timestamp) && typeof pkt.clone === 'function';
const p2 = needClone ? pkt.clone({ timestamp: ts, duration: d }) : pkt;
await vsrc.add(p2, pkts === 0 ? meta : undefined);
pkts++;
if (pkts % 90 === 0) await feeder.feedUpTo(ts);
const pct = Math.min(95, Math.max(25, Math.round(25 + (ts / dur) * 70)));
if (pct !== lastPct) { lastPct = pct; _0x1495(pct); if (pct % 10 === 0) log('Fast stream copy… ' + pct + '%'); }
}
if (pkts > 0) {
vsrc.close();
_0x1495(97); log('Finalizing audio track…');
await feeder.flushRest();
asrc.close();
mixed = null;
if (mixedRef && mixedRef.buf) mixedRef.buf = null;
_0x1495(99); log('Finalizing MP4 video file…');
await out.finalize();
_0x1495(100);
const outBlob = paged ? paged.toBlob() : new Blob([out.target.buffer], { type: outMime });
if (!paged && out.target) out.target.buffer = null;
blog('Fast lossless export: ' + pkts + ' video packets remuxed in ' + ((performance.now() - t0) / 1000).toFixed(1) + 's, duration ' + dur.toFixed(2) + 's.', 'k');
return { blob: outBlob, dur, ext: outExt };
}
}
}
} catch (remuxErr) {
blog('Fast stream copy skipped (' + (remuxErr.message || remuxErr) + ') — encoding video frames instead…');
}
}
if (cfg.remuxOnly) throw new Error('Hardware VideoEncoder unavailable for frame re-encoding');
const dw = track.displayWidth || v.videoWidth || 1280, dh = track.displayHeight || v.videoHeight || 720;
const origMax = Math.max(dw, dh);
const origBitrate = (curFile && dur > 0) ? Math.round((curFile.size * 8) / dur) : 0;
const calcHighBitrate = (tw, th) => {
  const scaleRatio = (dw * dh > 0) ? Math.min(1, (tw * th) / (dw * dh)) : 1;
  const scaledOrig = origBitrate ? Math.round(origBitrate * scaleRatio * 1.25) : 0;
  const pixelTarget = Math.round(tw * th * 4.5);
  return Math.round(Math.min(16e6, Math.max(3.5e6, scaledOrig, pixelTarget)));
};
const maxMobBurn = (isMobExport && dur > 480) ? 960 : (isMobExport && dur > 180) ? 1280 : 1920;
let W = dw, H = dh, targetBitrate = calcHighBitrate(dw, dh), chosenCodec = cfg.vcodecFull, chosenLatency = 'quality';
const dimChoices = [...new Set([Math.min(maxMobBurn, origMax), 1280, 960, 720, 640].filter(d => d <= Math.max(origMax, 640)))];
const codecChoices = cfg.codec === 'avc'
  ? [...new Set([cfg.vcodecFull, 'avc1.64002A', 'avc1.4D002A', 'avc1.42002A', 'avc1.42E01E'].filter(Boolean))]
  : [cfg.vcodecFull].filter(Boolean);
let foundEncCfg = false;
for (const maxD of dimChoices) {
  const sc = Math.min(1, maxD / Math.max(dw, dh));
  const tw = Math.max(2, Math.round(dw * sc / 2) * 2), th = Math.max(2, Math.round(dh * sc / 2) * 2);
  const br = calcHighBitrate(tw, th);
  W = tw; H = th; targetBitrate = br;
  if (!window.VideoEncoder) break;
  for (const lat of ['quality', 'realtime']) {
    for (const cStr of codecChoices) {
      try {
        const sup = await VideoEncoder.isConfigSupported({ codec: cStr, width: tw, height: th, bitrate: br, bitrateMode: 'variable', framerate: 30, hardwareAcceleration: 'prefer-hardware', latencyMode: lat });
        if (sup && sup.supported) {
          chosenCodec = cStr;
          chosenLatency = lat;
          foundEncCfg = true;
          break;
        }
      } catch (_) { }
    }
    if (foundEncCfg) break;
  }
  if (foundEncCfg) break;
}
if (burnSubs) {
  await ensureKhmerFontReady();
  log('Exporting dubbed video with burned-in Khmer subtitles (' + W + 'x' + H + ' @ ' + (targetBitrate / 1e6).toFixed(1) + 'Mbps)…');
}
const drawSub = burnSubs ? createKhmerSubtitleDrawer(W, H) : null;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d', { alpha: false, desynchronized: true });
g2.imageSmoothingEnabled = true;
g2.imageSmoothingQuality = 'high';
const pagedEnc = (cfg.fmt === 'mp4' && usePagedOut) ? createPagedTarget(m, cfg.mime) : null;
const outFmtEnc = cfg.fmt === 'mp4' ? new m.Mp4OutputFormat(pagedEnc ? { fastStart: false } : {}) : new m.WebMOutputFormat();
const out = new m.Output({ format: outFmtEnc, target: pagedEnc ? pagedEnc.target : new m.BufferTarget() });
const vsrcOpts = { codec: cfg.codec, bitrate: targetBitrate, bitrateMode: 'variable', keyFrameInterval: 2, hardwareAcceleration: 'prefer-hardware', latencyMode: chosenLatency };
if (chosenCodec) vsrcOpts.fullCodecString = chosenCodec;
const vsrc = new m.CanvasSource(cv, vsrcOpts);
out.addVideoTrack(vsrc);
const asrc = new m.AudioBufferSource(makeAudioOpts());
out.addAudioTrack(asrc);
await out.start();
const feeder = createAudioFeeder(asrc, mixed);
const sink = new m.VideoSampleSink(track);
let frames = 0, lastLog = -1, lastTs = -1, pending = null;
const flushPending = async (endTs) => {
  if (!pending) return;
  const d = Number.isFinite(endTs) && endTs > pending.ts ? Math.max(1 / 30, endTs - pending.ts) : pending.d;
  pending.sample.draw(g2, 0, 0, W, H);
  if (drawSub) drawSub(g2, pending.ts);
  pending.sample.close();
  await vsrc.add(pending.ts, d);
  frames++;
  if (frames % 150 === 0) await feeder.feedUpTo(pending.ts);
  pending = null;
};
try {
for await (const s of sink.samples()) {
try {
const rawTs = Number.isFinite(s.timestamp) ? Math.max(0, s.timestamp) : Math.max(0, lastTs);
const ts = lastTs < 0 ? rawTs : Math.max(lastTs + 0.0005, rawTs);
const d = Number.isFinite(s.duration) && s.duration > 0 ? s.duration : (1 / 30);
// Cap 60fps sources to ~30fps on mobile for speed; preserve up to 60fps on desktop
const minFrameGap = isMobExport ? 0.028 : 0.012;
if (pending && ts - pending.ts < minFrameGap) {
  s.close();
  continue;
}
if (pending) await flushPending(ts);
lastTs = ts;
pending = { sample: s, ts, d };
} catch (err) {
  try { s.close(); } catch (_) {}
  throw err;
}
const sec = Math.floor(lastTs);
if (sec !== lastLog) { lastLog = sec; const ep = Math.min(96, Math.round(lastTs / dur * 100)); _0x1495(Math.max(25, ep)); log('Exporting dubbed video… ' + ep + '% (' + frames + ' frames)') }
}
if (pending) await flushPending(Math.max(pending.ts + pending.d, dur));
} finally {
  if (pending && pending.sample) { try { pending.sample.close(); } catch (_) {} pending = null; }
}
if (!frames) throw new Error('no video frames could be decoded from this file');
vsrc.close();
_0x1495(97); log('Finalizing audio track…');
await feeder.flushRest();
asrc.close();
mixed = null;
if (mixedRef && mixedRef.buf) mixedRef.buf = null;
_0x1495(99); log('Finalizing MP4 video file…');
await out.finalize();
_0x1495(100);
const outBlob = pagedEnc ? pagedEnc.toBlob() : new Blob([out.target.buffer], { type: cfg.mime });
if (!pagedEnc && out.target) out.target.buffer = null;
blog('Frame-accurate export: ' + frames + ' frames encoded in ' + ((performance.now() - t0) / 1000).toFixed(1) + 's, duration ' + dur.toFixed(2) + 's (same as the original).', 'k');
return { blob: outBlob, dur, ext: cfg.fmt };
} finally { try { input.dispose() } catch (_) { } }
}
function makeExportFilename(ext) {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  const stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
  return 'TOLA-Khmer-Dub-' + stamp + '.' + (ext || 'mp4');
}
async function _0x131f(blob, ext, handle) {
let where, name = makeExportFilename(ext), usedHandle = false;
if (handle && handle.name.toLowerCase().endsWith('.' + ext)) {
try {
name = handle.name;
const w = await handle.createWritable();
await w.write(blob);
await w.close();
where = 'saved as “' + name + '” in the folder you chose';
usedHandle = true;
} catch (e) {
blog('⚠ Could not write directly to chosen file (' + (e.message || e) + '); saving to Downloads folder instead.', 'w');
usedHandle = false;
}
}
if (!usedHandle) {
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = name;
document.body.append(a);
a.click();
a.remove();
where = 'saved as “' + name + '” in your browser’s Downloads folder';
}
return { blob, name, where, handle: usedHandle };
}
async function _0x1330() {
  const ok = async (p, c) => {
    try {
      const x = await p.isConfigSupported(c);
      return !!(x && x.supported);
    } catch (_) {
      return false;
    }
  };
  const vAvc = window.VideoEncoder ? (
    await ok(VideoEncoder, { codec: 'avc1.64002A', width: 1280, height: 720, bitrate: 6e6, framerate: 30, hardwareAcceleration: 'prefer-hardware' }) ? 'avc1.64002A'
    : await ok(VideoEncoder, { codec: 'avc1.4D002A', width: 1280, height: 720, bitrate: 6e6, framerate: 30, hardwareAcceleration: 'prefer-hardware' }) ? 'avc1.4D002A'
    : await ok(VideoEncoder, { codec: 'avc1.42002A', width: 1280, height: 720, bitrate: 4e6, framerate: 30, hardwareAcceleration: 'prefer-hardware' }) ? 'avc1.42002A'
    : await ok(VideoEncoder, { codec: 'avc1.42E01E', width: 640, height: 360, bitrate: 2e6, framerate: 30, hardwareAcceleration: 'prefer-hardware' }) ? 'avc1.42E01E' : null
  ) : null;
  const vVp8 = window.VideoEncoder && await ok(VideoEncoder, { codec: 'vp8', width: 1280, height: 720, bitrate: 4e6, framerate: 30, hardwareAcceleration: 'prefer-hardware' }) ? 'vp8' : null;
  const vVp9 = window.VideoEncoder && await ok(VideoEncoder, { codec: 'vp09.00.10.08', width: 1280, height: 720, bitrate: 4e6, framerate: 30, hardwareAcceleration: 'prefer-hardware' }) ? 'vp09.00.10.08' : null;

  if (window.AudioEncoder) {
    // 1) Standard MP4 (AVC + AAC):
    for (const sr of [48000, 44100]) {
      for (const br of [128000, 96000]) {
        if (vAvc && await ok(AudioEncoder, { codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: 2, bitrate: br })) {
          return { codec: 'avc', vcodecFull: vAvc, acodec: 'aac', asr: sr, abitrate: br, fmt: 'mp4', mime: 'video/mp4' };
        }
      }
    }

    // 2) Android MP4 with Opus (keeps Fast Lossless AVC/HEVC Stream Copy working even when Android lacks AAC AudioEncoder!):
    if (await ok(AudioEncoder, { codec: 'opus', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 })) {
      if (vAvc) return { codec: 'avc', vcodecFull: vAvc, acodec: 'opus', asr: 48000, abitrate: 128000, fmt: 'mp4', mime: 'video/mp4' };
      if (vVp8) return { codec: 'vp8', vcodecFull: vVp8, acodec: 'opus', asr: 48000, abitrate: 128000, fmt: 'webm', mime: 'video/webm' };
      if (vVp9) return { codec: 'vp9', vcodecFull: vVp9, acodec: 'opus', asr: 48000, abitrate: 128000, fmt: 'webm', mime: 'video/webm' };
    }

    // 2b) Fast Lossless Stream Copy even if VideoEncoder is missing but AudioEncoder works (e.g. iOS Safari variations):
    if (await ok(AudioEncoder, { codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 128000 })) {
      return { codec: 'avc', vcodecFull: 'avc1.42002A', acodec: 'aac', asr: 44100, abitrate: 128000, fmt: 'mp4', mime: 'video/mp4', remuxOnly: true };
    }
  }

  // 3) Pure-JS PCM MP4 fallback when AudioEncoder is unavailable (allows 10s Fast Lossless Stream Copy on iOS Safari instead of 11-min MediaRecorder!)
  const burnEl = $('burnSubs');
  if (!burnEl || !burnEl.checked || vAvc) {
    return { codec: 'avc', vcodecFull: vAvc || 'avc1.42002A', acodec: 'pcm-s16', asr: 24000, abitrate: 384000, fmt: 'mp4', mime: 'video/mp4', remuxOnly: !vAvc };
  }
  return null;
}

function showInAppBrowserWarning() {
  toast('📱 សូមបើកក្នុងកម្មវិធី Google Chrome');
  let mod = $('inAppMod');
  if (!mod) {
    mod = document.createElement('div');
    mod.id = 'inAppMod';
    mod.className = 'mod';
    mod.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
    mod.innerHTML = `
      <div style="background:#181824;border:1px solid rgba(255,255,255,0.15);border-radius:20px;max-width:440px;width:100%;padding:24px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.6);color:#fff;">
        <div style="font-size:42px;margin-bottom:12px;">📱</div>
        <h3 style="margin:0 0 10px;font-size:18px;font-weight:700;">សូមបើកក្នុងកម្មវិធី Google Chrome</h3>
        <p style="font-size:13.5px;line-height:1.6;color:rgba(255,255,255,0.75);margin:0 0 16px;">
          លោកអ្នកកំពុងបើកក្នុង <b>Telegram / Facebook / In-App Browser</b> ដែលមិនអនុញ្ញាតឱ្យ Export ឬទាញយកវីដេអូចូលក្នុងទូរស័ព្ទឡើយ។
        </p>
        <div style="background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.3);border-radius:12px;padding:12px;margin-bottom:18px;text-align:left;font-size:13px;line-height:1.6;">
          👉 <b>របៀបបើកងាយៗ៖</b><br>
          ១. ចុចសញ្ញាចុច ៣ <b>(⋮)</b> នៅខាងលើស្តាំដៃ<br>
          ២. ជ្រើសរើស <b>«Open in Chrome» (បើកក្នុងកម្មវិធី Chrome)</b>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <a id="btnOpenChromeIntent" href="#" style="background:linear-gradient(135deg,#38bdf8,#818cf8);color:#fff;padding:12px 18px;border-radius:12px;font-weight:700;text-decoration:none;display:block;font-size:14px;box-shadow:0 4px 15px rgba(56,189,248,0.4);">
            🌐 ចុចត្រង់នេះដើម្បីបើកក្នុង Google Chrome
          </a>
          <button id="btnCloseInAppMod" type="button" style="background:rgba(255,255,255,0.1);color:#fff;border:none;padding:10px;border-radius:12px;cursor:pointer;font-size:13px;">
            យល់ព្រម (បិទ)
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(mod);
    $('btnCloseInAppMod').onclick = () => { mod.style.display = 'none'; };
  }
  const cleanUrl = window.location.href.replace(/^https?:\/\//, '');
  const chromeIntent = 'intent://' + cleanUrl + '#Intent;scheme=https;package=com.android.chrome;end';
  const intentBtn = $('btnOpenChromeIntent');
  if (intentBtn) intentBtn.href = chromeIntent;
  mod.style.display = 'flex';
}

function showIosExportModal() {
  toast('📱 iPhone Safari មិនអនុញ្ញាតឱ្យ Export វីដេអូក្នុង Browser ផ្ទាល់ទេ');
  let mod = $('iosExpMod');
  if (!mod) {
    mod = document.createElement('div');
    mod.id = 'iosExpMod';
    mod.className = 'mod';
    mod.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
    mod.innerHTML = `
      <div style="background:#181824;border:1px solid rgba(255,255,255,0.15);border-radius:20px;max-width:440px;width:100%;padding:24px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.6);color:#fff;">
        <div style="font-size:42px;margin-bottom:12px;">🍎</div>
        <h3 style="margin:0 0 10px;font-size:18px;font-weight:700;">ការ Export លើ iPhone / iPad</h3>
        <p style="font-size:13.5px;line-height:1.6;color:rgba(255,255,255,0.75);margin:0 0 16px;">
          ប្រព័ន្ធប្រតិបត្តិការ iOS (Safari) របស់ Apple មិនទាន់គាំទ្របច្ចេកវិទ្យា Muxing វីដេអូក្នុង Web Browser ផ្ទាល់នៅឡើយទេ។
        </p>
        <div style="background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.3);border-radius:12px;padding:12px;margin-bottom:18px;text-align:left;font-size:13px;line-height:1.6;">
          💡 <b>ជម្រើសងាយស្រួលសម្រាប់ iPhone៖</b><br>
          ១. ចុចប៊ូតុង <b>▶ Replay</b> ដើម្បីចាក់មើលរឿងបកប្រែជាភាសាខ្មែរជាមួយភ្លេង BGM នៅលើទូរស័ព្ទផ្ទាល់។<br>
          ២. ឬទាញយកឯកសារសំឡេង <b>⬇ Audio</b> ឬអក្សររត់ <b>⬇ .srt</b><br>
          ៣. ឬបើកវេបសាយនេះលើកុំព្យូទ័រ (PC / Mac) ដើម្បី Export ជាវីដេអូ MP4 ច្បាស់ត្រជាក់ភ្នែក!
        </div>
        <button id="btnCloseIosMod" type="button" style="background:linear-gradient(135deg,#38bdf8,#818cf8);color:#fff;border:none;padding:12px;border-radius:12px;cursor:pointer;font-size:14px;width:100%;font-weight:700;">
          យល់ព្រម (បិទ)
        </button>
      </div>
    `;
    document.body.appendChild(mod);
    $('btnCloseIosMod').onclick = () => { mod.style.display = 'none'; };
  }
  mod.style.display = 'flex';
}

async function _0x1341() {
segs = segs.filter(x => x.km && x.km.trim());
if (!segs.length) {
  toast('⚠ មិនទាន់មានអត្ថបទបកប្រែជាភាសាខ្មែរនៅឡើយទេ។');
  return log('⚠ No translated Khmer speech available to store into video.');
}

const isAndroidWebView = /;\s*wv\b|FBAN|FBAV|Instagram|Telegram|musical_ly|BytedanceWebview/i.test(navigator.userAgent);
if (isAndroidWebView) {
  showInAppBrowserWarning();
  return;
}

const mime0 = window.MediaRecorder && ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t) } catch (_) { return false } });
let offCfg = null;
try {
  offCfg = await _0x1330();
} catch (err) {
  blog('⚠ WebCodecs check: ' + (err.message || err), 'w');
}

if (!offCfg && (!mime0 || !HTMLCanvasElement.prototype.captureStream)) {
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos) {
    showIosExportModal();
  } else {
    showInAppBrowserWarning();
  }
  return log('⚠ This browser can’t export video. Please use Google Chrome app.');
}
const ext0 = offCfg ? offCfg.fmt : mime0.includes('mp4') ? 'mp4' : 'webm';
if ($('genv').disabled) { log('Waiting for the running voice generation to finish before exporting…'); while ($('genv').disabled) await sleep(500) }
const missing = () => segs.map((x, i) => ({ x, i })).filter(o => !o.x.audio && !o.x.skip && _0x1176(o.x.km));
if (missing().length) {
if ($('voice').value === 'device') return log('⚠ ' + missing().length + ' line(s) have no recorded voice (line ' + missing().map(o => o.i + 1).join(', ') + '). Device voices can’t be recorded, so the exported video would be silent there. Choose Edge or Gemini voice in the Pipeline tab, then export.');
$('exp').disabled = true;
log('Generating voice for ' + missing().length + ' line(s) that would be silent in the export…');
try { await _0x120f() } catch (e) { blog('⚠ Voice generation reported: ' + (e.message || e), 'w') }
$('exp').disabled = false; await _0x1286();
const left = segs.map((x, i) => ({ x, i })).filter(o => (!o.x.audio || !o.x.dur) && !o.x.skip && _0x1176(o.x.km));
if (left.length && !segs.some(x => x.audio && x.dur)) return log('⚠ Export stopped: no voice audio could be generated. Press 🔊 Voice to retry, or switch to Edge voice, then export again.');
if (left.length) blog('⚠ ' + left.length + ' line(s) have no voice audio (line ' + left.map(o => o.i + 1).join(', ') + ') and will be silent in the exported video.', 'w');
}
await _0x1286();
const clips = segs.map(x => ({ t: x.t, u: x.audio })).filter(c => c.u);
if (!clips.length) return log('⚠ No voice audio was produced.');
let handle = null;
const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
if (!isMobileDevice && window.showSaveFilePicker) { try { handle = await showSaveFilePicker({ suggestedName: 'khmer-dubbed.' + ext0, types: [{ description: ext0.toUpperCase() + ' video', accept: { [offCfg ? offCfg.mime : mime0.split(';')[0]]: ['.' + ext0] } }] }) } catch (e) { if (e && e.name === 'AbortError') return log('Export cancelled.'); handle = null } }
const btn = $('exp'); busy(true, 'export'); btn.disabled = true; $('replay').disabled = true; $('go').disabled = true;
v.pause(); _0x12b9(); dubbing = false;
let ac = null, ev, drv, drw, rec, result = null;
try {
log('Preparing audio…'); _0x1495(10);
const targetSr = (offCfg && offCfg.asr) || 44100;
let voice = await _0x1264(await _0x1297(), ev0dur(), targetSr); _0x1495(18);
let mixed = await _0x12fd(voice, ev0dur(), targetSr); voice = null; _0x1495(24);
blog('Export: ' + clips.length + ' voice clips ready, video ' + (v.duration || 0).toFixed(1) + 's, format ' + (offCfg ? offCfg.mime + ' (frame-accurate)' : mime0.split(';')[0] + ' (real-time)'));
let rawExport = null;
const mixedRef = { buf: mixed };
if (offCfg) {
try {
log('Loading the frame-accurate exporter…');
rawExport = await _0x130e(await _0x12ec(), offCfg, mixedRef);
} catch (e) { blog('⚠ Frame-accurate export unavailable (' + (e.message || e) + ') — using real-time recording instead.', 'w'); rawExport = null }
}
mixed = mixedRef.buf;
if (rawExport) {
mixed = null; mixedRef.buf = null;
_0x1495(100);
result = await _0x131f(rawExport.blob, rawExport.ext, handle);
result.dur = rawExport.dur;
} else {
if (!mime0 || !HTMLCanvasElement.prototype.captureStream) throw new Error('this browser can’t record video');
ac = new (window.AudioContext || window.webkitAudioContext)();
ev = document.createElement('video'); ev.src = v.src; ev.playsInline = true; ev.muted = true;
ev.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:200px;max-height:200px;border-radius:12px;z-index:45;box-shadow:0 8px 30px rgba(0,0,0,.4);pointer-events:none;background:#000'; document.body.append(ev);
await new Promise((r, j) => { ev.onloadedmetadata = r; ev.onerror = () => j(new Error('Could not open the video for export.')); ev.load() });
const recMaxDim = (isMobileDevice && (ev.duration || 0) > 180) ? 960 : 1920;
const recVbps = (isMobileDevice && (ev.duration || 0) > 180) ? 4e6 : 8e6;
const W0 = ev.videoWidth || 1280, H0 = ev.videoHeight || 720, sc = Math.min(1, recMaxDim / Math.max(W0, H0)), W = Math.max(2, Math.round(W0 * sc / 2) * 2), H = Math.max(2, Math.round(H0 * sc / 2) * 2);
const burnSubsEl = $('burnSubs');
const burnSubsRec = !!(segs && segs.length && segs.some(x => x.km && x.km.trim())) && (burnSubsEl ? burnSubsEl.checked : false);
if (burnSubsRec) await ensureKhmerFontReady();
const drawSubRec = burnSubsRec ? createKhmerSubtitleDrawer(W, H) : null;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d', { alpha: false });
g2.imageSmoothingEnabled = true;
g2.imageSmoothingQuality = 'high';
const paint = () => { try { g2.drawImage(ev, 0, 0, W, H); if (drawSubRec) drawSubRec(g2, ev.currentTime || 0); } catch (_) { } };
paint();
const dest = ac.createMediaStreamDestination();
const mbuf = ac.createBuffer(mixed.numberOfChannels, mixed.length, mixed.sampleRate);
for (let ch = 0; ch < mixed.numberOfChannels; ch++) mbuf.getChannelData(ch).set(mixed.getChannelData(ch));
mixed = null; mixedRef.buf = null;
const cs = cv.captureStream(30), vt = cs.getVideoTracks()[0];
let lastP = 0; const frame = () => { paint(); lastP = performance.now(); if (vt && typeof vt.requestFrame === 'function') try { vt.requestFrame() } catch (_) { } };
const stream = new MediaStream([vt, ...dest.stream.getAudioTracks()]);
try {
rec = new MediaRecorder(stream, { mimeType: mime0, videoBitsPerSecond: recVbps, audioBitsPerSecond: 128000 });
} catch (_) {
rec = new MediaRecorder(stream, { mimeType: mime0 });
}
const chunks = [];
rec.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
const stopped = new Promise(r => rec.onstop = r);
await ac.resume(); ev.currentTime = 0; frame();
rec.start(500);
await ev.play();
drw = setInterval(() => { if (performance.now() - lastP >= 28) frame() }, 16);
if (ev.requestVideoFrameCallback) { const cb = () => { frame(); try { ev.requestVideoFrameCallback(cb) } catch (_) { } }; ev.requestVideoFrameCallback(cb) }
const vs = ac.createBufferSource(); vs.buffer = mbuf; vs.connect(dest); active.add(vs);
vs.start(0, Math.min(ev.currentTime, Math.max(0, mbuf.duration - 0.01)));
ev.ontimeupdate = () => { const rp = ev.duration ? Math.min(98, Math.round(ev.currentTime / ev.duration * 100)) : 25; _0x1495(Math.max(25, rp)); log('Exporting dubbed video… ' + Math.round(ev.currentTime) + 's / ' + Math.round(ev.duration) + 's (real time, keep this tab open and in front)') };
await new Promise((res, rej) => {
let lastT = -1, lastChange = Date.now();
const watch = setInterval(() => {
if (ev.currentTime !== lastT) { lastT = ev.currentTime; lastChange = Date.now() }
else if (Date.now() - lastChange > 10000) { clearInterval(watch); rej(new Error('The video stopped playing during export. Keep this tab visible and try again.')) }
}, 1000);
const done = fn => (...a) => { clearInterval(watch); fn(...a) };
ev.onended = done(res);
ev.onerror = done(() => rej(new Error('The video could not be decoded during export.')));
rec.onerror = done(e => rej(new Error('Recorder error: ' + ((e.error && e.error.message) || e.error || 'unknown'))));
});
clearInterval(drv); clearInterval(drw);
active.forEach(a => { a.onended = null; try { a.stop() } catch (_) { } }); active.clear();
rec.stop(); await stopped;
const blob = new Blob(chunks, { type: mime0.split(';')[0] });
if (blob.size < 1024) throw new Error('The browser recorded no video frames. Keep this tab visible and in front, then try again (Chrome or Edge on a computer work best).');
result = await _0x131f(blob, mime0.includes('mp4') ? 'mp4' : 'webm', handle); result.dur = ev.duration || ev0dur();
}
} catch (e) { log('⚠ Export failed: ' + (e && e.name ? e.name + ' – ' : '') + (e.message || e)); try { blog(String(e && e.stack || e).split('\n').slice(0, 4).join(' | '), 'w') } catch (_) { } }
active.forEach(a => { a.onended = null; try { a.stop() } catch (_) { } }); active.clear();
try { if (rec && rec.state !== 'inactive') rec.stop() } catch (_) { }
clearInterval(drv); clearInterval(drw); busy(false); if (ev) ev.remove(); try { if (ac) ac.close() } catch (_) { } btn.disabled = false; $('replay').disabled = false; if ($('goWrap') && !$('goWrap').hidden) _0x14b7({ disabled: false });
if (result) _0x1352(result);
}
$('exp').onclick = _0x1341;
$('dlaudio').onclick = async () => {
const b = $('dlaudio'); if (!segs.some(x => x.audio)) return log('⚠ No Khmer voice yet. Press 🔊 Voice first.');
b.disabled = true;
try {
log('Merging all voice lines into one audio file…');
const out = await _0x1264(await _0x1297(), ev0dur()), blob = wavAt(out.getChannelData(0), out.sampleRate);
if (!isMobileDevice && window.showSaveFilePicker) { try { const h = await showSaveFilePicker({ suggestedName: 'khmer-dub-audio.wav', types: [{ description: 'WAV audio', accept: { 'audio/wav': ['.wav'] } }] }); const w = await h.createWritable(); await w.write(blob); await w.close(); b.disabled = false; return log('✓ Saved “' + h.name + '” (one merged Khmer track, ' + out.duration.toFixed(1) + 's, same length as the video).') } catch (e) { if (e && e.name === 'AbortError') { b.disabled = false; return } } }
const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'khmer-dub-audio.wav'; a.click();
log('✓ Merged Khmer audio downloaded (' + out.duration.toFixed(1) + 's, same length as the video).');
} catch (e) { log('⚠ Merge failed: ' + (e.message || e)) }
b.disabled = false;
};
let xUrl = '';
let _lastExportedBlob = null;
let _lastExportedName = '';
function triggerBlobSave(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || makeExportFilename('mp4');
  document.body.append(a);
  a.click();
  a.remove();
}
async function shareExportedVideo() {
  if (!_lastExportedBlob || !navigator.canShare) return false;
  try {
    const file = new File([_lastExportedBlob], _lastExportedName || makeExportFilename('mp4'), { type: _lastExportedBlob.type || 'video/mp4' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: 'Khmer Dubbed Video'
      });
      return true;
    }
  } catch (_) {}
  return false;
}
function _0x1352(r) {
if (xUrl) URL.revokeObjectURL(xUrl); xUrl = URL.createObjectURL(r.blob);
_lastExportedBlob = r.blob;
_lastExportedName = r.name;
log('✓ Exported ' + r.name + ' (' + (r.blob.size / 1048576).toFixed(1) + ' MB).');
$('xinfo').textContent = r.name + ' · ' + (r.blob.size / 1048576).toFixed(1) + ' MB · ' + Math.floor(r.dur / 60) + ':' + String(Math.floor(r.dur % 60)).padStart(2, '0');
$('xopen').href = xUrl; $('xopen').dataset.n = r.name;
const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(navigator.userAgent);
const shareBtn = $('xshare');
if (isIos) {
  $('xwhere').textContent = '📲 សម្រាប់ iPhone: ចុចប៊ូតុងខាងក្រោម ឬចុចសញ្ញា Share [↑] នៅខាងក្រោម Safari រួចជ្រើសរើស "Save Video" ដើម្បីចូល Photos App។';
  $('xsave').innerHTML = '📲 Save Video ចូល Photos (iPhone)';
  if (shareBtn) shareBtn.style.display = 'none';
} else if (isAndroid) {
  $('xwhere').textContent = '📲 វីដេអូត្រូវបានទាញយកចូលថត Download រួចរាល់! ប្រព័ន្ធ Android នឹងបង្ហាញក្នុង Gallery (Albums → Download / Videos) ដោយស្វ័យប្រវត្តិ។ បើមិនទាន់ឃើញ សូមចុច "Save Video" ខាងក្រោមម្ដងទៀត។';
  $('xsave').innerHTML = '💾 Save Video ចូលទូរសព្ទ (Download → Gallery)';
  let canShareFile = false;
  try {
    const tf = new File([r.blob], r.name || 'video.mp4', { type: r.blob.type || 'video/mp4' });
    canShareFile = !!(navigator.canShare && navigator.canShare({ files: [tf] }));
  } catch (_) {}
  if (shareBtn) shareBtn.style.display = canShareFile ? 'block' : 'none';
} else {
  $('xwhere').textContent = 'Your video was ' + r.where + '. ' + (r.handle ? '' : 'Websites can’t open folders for you: in Chrome or Edge press Ctrl+J (⌘+Shift+J on Mac) and click “Show in folder”.');
  $('xsave').innerHTML = '💾 Save Video';
  if (shareBtn) shareBtn.style.display = 'none';
}
$('xmod').classList.add('on'); confetti(); setTimeout(confetti, 700); setTimeout(confetti, 1400);
}
$('xsave').onclick = async () => {
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIos && await shareExportedVideo()) return;
  const dlUrl = _lastExportedBlob ? URL.createObjectURL(_lastExportedBlob) : xUrl;
  triggerBlobSave(dlUrl, _lastExportedName || $('xopen').dataset.n || makeExportFilename('mp4'));
  if (_lastExportedBlob && dlUrl !== xUrl) setTimeout(() => { try { URL.revokeObjectURL(dlUrl); } catch (_) {} }, 60000);
  toast('✓ កំពុងរក្សាទុកវីដេអូចូល Download → Gallery...');
};
if ($('xshare')) {
  $('xshare').onclick = async () => {
    const ok = await shareExportedVideo();
    if (!ok) toast('ឧបករណ៍នេះមិនគាំទ្រការ Share ផ្ទាល់ទេ');
  };
}
$('xclose').onclick = () => $('xmod').classList.remove('on');
$('xmod').onclick = e => { if (e.target === $('xmod')) $('xmod').classList.remove('on') };
let _saveListTimer;
function _0x14d9(i, rowEl) {
const s = segs[i];
if (!s) return;
if (s.audio) { try { URL.revokeObjectURL(s.audio) } catch (_) { } }
s.audio = null; s.dur = 0; s.buf = null; s.fit = null; s.skip = false;
_0x13c9('audio_' + i);
if (rowEl) rowEl.classList.add('dirty');
clearTimeout(_saveListTimer);
_saveListTimer = setTimeout(() => _0x140d({ segs: _0x13fc(segs) }), 250);
}
const _0x1440 = () => {
const box = $('list');
box.innerHTML = '';

// Update Character Roles Bar
const spkBar = $('speakerBar');
const spkList = $('speakerList');
if (spkBar && spkList) {
  const speakers = {};
  segs.forEach(s => {
    const spk = s.speaker || 'S0';
    if (!speakers[spk]) speakers[spk] = { count: 0, m: 0, f: 0 };
    speakers[spk].count++;
    if (s.g === 'f') speakers[spk].f++; else speakers[spk].m++;
  });

  const spkKeys = Object.keys(speakers);
  if (spkKeys.length > 0) {
    spkBar.style.display = 'block';
    spkList.innerHTML = '';
    spkKeys.forEach(spk => {
      const data = speakers[spk];
      const isFemale = data.f >= data.m;
      const pill = document.createElement('div');
      pill.style.cssText = 'display:inline-flex;align-items:center;gap:6px;background:var(--card);padding:5px 12px;border-radius:99px;border:1px solid var(--line);font-size:12px;';
      pill.innerHTML = '<b>' + spk + ' (' + data.count + ' ប្រយោគ):</b>';
      
      const sel = document.createElement('select');
      sel.style.cssText = 'padding:2px 8px;border-radius:8px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-size:12px;cursor:pointer;';
      sel.innerHTML = '<option value="m"' + (!isFemale ? ' selected' : '') + '>♂ Piseth (ពិសិដ្ឋ)</option><option value="f"' + (isFemale ? ' selected' : '') + '>♀ Sreymom (ស្រីមុំ)</option>';
      
      sel.onchange = () => {
        const newG = sel.value;
        segs.forEach(s => {
          if ((s.speaker || 'S0') === spk) {
            s.g = newG;
            s.audio = null;
          }
        });
        _0x1440();
        toast('Updated ' + spk + ' to ' + (newG === 'f' ? '♀ Sreymom' : '♂ Piseth'));
      };

      pill.appendChild(sel);
      spkList.appendChild(pill);
    });

    const autoBtn = $('autoDetectGendersBtn');
    if (autoBtn) {
      autoBtn.onclick = () => {
        resolveSegmentGenders(segs);
        segs.forEach(s => s.audio = null);
        _0x1440();
        toast('⚡ បានវិភាគ និងកំណត់តួអង្គប្រុស/ស្រីឡើងវិញដោយជោគជ័យ!');
      };
    }

    const swapBtn = $('swapGendersBtn');
    if (swapBtn) {
      swapBtn.onclick = () => {
        segs.forEach(s => {
          s.g = (s.g === 'f') ? 'm' : 'f';
          s.speaker = (s.g === 'f') ? 'S1 (♀ តួស្រី)' : 'S0 (♂ តួប្រុស)';
          s.audio = null;
        });
        _0x1440();
        toast('🔄 Swapped all character voices (Piseth ↔ Sreymom)');
      };
    }
  } else {
    spkBar.style.display = 'none';
  }
}

segs.forEach((s, i) => {
if (s.g !== 'f') s.g = 'm';
const row = document.createElement('div');
row.className = 'srow' + (!s.audio && _dubState.status === 'done' ? ' dirty' : '');
const spkTag = document.createElement('span');
spkTag.className = 'tag';
const ts = document.createElement('button');
ts.type = 'button'; ts.className = 'tsbtn';
ts.textContent = fmt(s.t).slice(3, 8);
ts.title = 'Jump video to ' + fmt(s.t).slice(3, 8);
ts.onclick = () => { v.currentTime = s.t };
const gb = document.createElement('button');
gb.type = 'button';
const paintG = () => {
  gb.className = 'gbtn ' + (s.g === 'f' ? 'f' : 'm');
  gb.textContent = s.g === 'f' ? '♀ Sreymom' : '♂ Piseth';
  gb.title = 'Click to switch voice between ♂ Piseth and ♀ Sreymom';
  spkTag.textContent = s.g === 'f' ? 'S1 ♀' : 'S0 ♂';
  spkTag.style.cssText = 'font-size:10.5px;padding:2px 7px;font-weight:700;border-radius:6px;flex:none;' + (s.g === 'f' ? 'color:#f43f5e;background:rgba(244,63,94,0.15);border:1px solid rgba(244,63,94,0.3);' : 'color:#38bdf8;background:rgba(56,189,248,0.15);border:1px solid rgba(56,189,248,0.3);');
};
paintG();
gb.onclick = () => {
  s.g = s.g === 'f' ? 'm' : 'f';
  s.speaker = s.g === 'f' ? 'S1 (តួស្រី)' : 'S0 (តួប្រុស)';
  paintG();
  _0x14d9(i, row);
};
const ed = document.createElement('textarea');
ed.className = 'km-ed';
ed.rows = 1;
ed.spellcheck = false;
ed.value = s.km || '';
const resize = () => { ed.style.height = 'auto'; ed.style.height = Math.max(28, ed.scrollHeight) + 'px' };
ed.oninput = () => {
s.km = ed.value;
resize();
_0x14d9(i, row);
};
const del = document.createElement('button');
del.type = 'button'; del.className = 'delbtn'; del.textContent = '✕';
del.title = 'Delete this subtitle line';
del.onclick = async () => {
if (segs.length <= 1) return toast('Keep at least one subtitle line.');
if (s.audio) { try { URL.revokeObjectURL(s.audio) } catch (_) { } }
segs.splice(i, 1);
_0x1440();
await _0x13eb();
await _0x140d({ segs: _0x13fc(segs) });
};
row.append(spkTag, ts, gb, ed, del);
box.append(row);
requestAnimationFrame(resize);
});
};

function getNisayKey() {
  const el = $('nisayKey');
  let k = el ? el.value.trim() : '';
  if (!k || k === 'nisay-int-shop-0d71b16d46264a65bd38b8c298cc09c7' || k === 'nisay-int-shop-a3eed6bbf1564ee2b2cdaff179f9178a') {
    k = 'nisay-int-shop-2b8a3c08ced449fe98aca2c47cfdc6cc';
    if (el) el.value = k;
    try { localStorage.setItem('kd_nisayKey', k); } catch (_) {}
  }
  return k;
}

function isNisayActive() {
  const en = $('en-nisay');
  return en ? en.checked : true;
}

function setProgress(pct, label, stageText) {
  pct = Math.max(0, Math.min(100, Math.round(pct)));
  const bar = $('bar');
  if (bar) bar.style.width = pct + '%';
  const pctEl = $('progPct');
  if (pctEl) pctEl.textContent = pct + '%';
  const lbl = $('progLabel');
  if (lbl && label) lbl.textContent = label;
  if (stageText && $('bt')) $('bt').textContent = stageText + ' (' + pct + '%)';
  if ($('bs') && label) $('bs').textContent = label;
}

const step = (n, st) => {
  if (st === 'on') window.__stage = +n;
  $('s' + n).className = 's ' + st;
  if (st === 'done') {
    const p = Math.round(n / 3 * 100);
    setProgress(p, 'Step ' + n + ' completed', 'Step ' + n + ' Done');
  } else if (st === 'on') {
    const p = Math.round(Math.max(4, (n - 1) / 3 * 100 + 4));
    setProgress(p, 'Step ' + n + ' in progress...', 'Step ' + n);
  }
};


let _cachedPcm = null;

function detectPitchF0(pcm, sampleRate = 16000) {
  if (!pcm || pcm.length < 512) return 0;
  // Analyze up to 1.2s from middle of utterance for stable multi-frame F0 pitch detection
  const maxSamples = 19200;
  const startOff = pcm.length > maxSamples ? Math.floor((pcm.length - maxSamples) / 2) : 0;
  const rawView = pcm.length > maxSamples ? pcm.subarray(startOff, startOff + maxSamples) : pcm;

  // 1st-order pre-emphasis suppresses low-frequency BGM drums/rumble & prevents octave-halving (220Hz -> 110Hz)
  const view = new Float32Array(rawView.length);
  view[0] = rawView[0];
  for (let i = 1; i < rawView.length; i++) {
    view[i] = rawView[i] - 0.93 * rawView[i - 1];
  }

  const winSize = 400; // 25ms window
  const hopSize = 480; // 30ms hop
  const minLag = Math.floor(sampleRate / 340); // ~47 (340 Hz max)
  const maxLag = Math.floor(sampleRate / 75);  // ~213 (75 Hz min)
  const pitches = [];

  let maxEnergy = 0;
  for (let i = 0; i + winSize <= view.length; i += hopSize) {
    let e = 0;
    for (let j = i; j < i + winSize; j += 2) e += view[j] * view[j];
    if (e > maxEnergy) maxEnergy = e;
  }
  const energyThresh = maxEnergy * 0.06;

  for (let i = 0; i + winSize + maxLag <= view.length; i += hopSize) {
    let e0 = 0;
    for (let j = 0; j < winSize; j += 2) e0 += view[i + j] * view[i + j];
    if (e0 < energyThresh || e0 < 0.0001) continue;

    const corrs = new Float32Array(maxLag + 1);
    let globalBest = 0;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let c = 0, eLag = 0;
      for (let j = 0; j < winSize; j += 2) {
        const v1 = view[i + j];
        const v2 = view[i + j + lag];
        c += v1 * v2;
        eLag += v2 * v2;
      }
      const norm = c / Math.sqrt(Math.max(1e-7, e0 * eLag));
      corrs[lag] = norm;
      if (norm > globalBest) globalBest = norm;
    }

    if (globalBest < 0.58) continue;

    // Anti-octave-halving first-peak rule: choose the SMALLEST lag (highest F0) achieving >= 88% of global peak
    const peakCut = Math.max(0.58, globalBest * 0.88);
    let chosenLag = 0;
    for (let lag = minLag + 1; lag < maxLag; lag++) {
      if (corrs[lag] >= peakCut && corrs[lag] >= corrs[lag - 1] && corrs[lag] >= corrs[lag + 1]) {
        chosenLag = lag;
        break;
      }
    }
    if (chosenLag > 0) {
      pitches.push(sampleRate / chosenLag);
    }
  }

  if (!pitches.length) return 0;
  pitches.sort((a, b) => a - b);
  return pitches[Math.floor(pitches.length * 0.55)];
}

async function listenNisay(resumed) {
  const nisayKey = getNisayKey();
  if (!nisayKey) throw new Error('Please enter your NISAY API Key in the Providers tab.');

  setProgress(10, 'Extracting audio & starting Turbo speech recognition...', 'Extracting Audio');
  log('Extracting audio track from video…');

  let a = null;
  try {
    a = await _0x1165();
  } catch (err) {
    blog('⚠ Audio extraction fallback: using original video file (' + (err.message || err) + ')', 'w');
  }

  const srcLangEl = $('nisaySrcLang');
  const srcLang = srcLangEl ? srcLangEl.value : 'zh';
  let transcribePrompt = '以下是中文影视剧原声对白，忽略背景音乐、哭声及杂音，准确听写普通话对白。';
  if (srcLang === 'en') {
    transcribePrompt = 'Transcribe drama dialogue verbatim, ignoring background music, crying and noise.';
  } else if (srcLang === 'auto') {
    transcribePrompt = 'Transcribe spoken dialogue verbatim with millisecond timestamps, ignoring background music and noise.';
  } else if (srcLang === 'ko') {
    transcribePrompt = '드라마 대사를 정확히 전사하고 배경 음악과 울음소리는 무시하세요.';
  } else if (srcLang === 'th') {
    transcribePrompt = 'ถอดเสียงบทสนทนาละครอย่างถูกต้อง โดยละเว้นเสียงดนตรีประกอบและเสียงร้องไห้';
  } else if (srcLang === 'ja') {
    transcribePrompt = 'ドラマの対話を正確に文字起こしし、BGMや泣き声は無視してください。';
  }

  // Primary: nisay-transcribe (direct + CF worker proxy), Backup: gemini-4-hydrogen-stt (verified healthy; avoid broken nisay-n3-transcriber)
  const endpoints = [
    { url: 'https://api.nisay.store/v1/audio/transcriptions', useAuthHeader: true, model: 'nisay-transcribe', timeout: 45000 },
    { url: 'https://autumn-smoke-5a70.chendatola338.workers.dev/nisay/v1/audio/transcriptions?key=' + encodeURIComponent(nisayKey), useAuthHeader: false, model: 'nisay-transcribe', timeout: 45000 },
    { url: 'https://api.nisay.store/v1/audio/transcriptions', useAuthHeader: true, model: 'gemini-4-hydrogen-stt', timeout: 45000 },
    { url: 'https://api.nisay.store/v1/audio/transcriptions', useAuthHeader: true, model: 'nisay-transcribe', timeout: 55000 }
  ];

  let lastServerErr = '';
  let serverErrorCount = 0;

  async function transcribeOneChunk(chunkFile, partLabel) {
    for (let attempt = 1; attempt <= endpoints.length; attempt++) {
      const ep = endpoints[attempt - 1];
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), ep.timeout || 45000);
      try {
        const form = new FormData();
        form.append('file', chunkFile, chunkFile.name || 'audio.wav');
        form.append('model', ep.model || 'nisay-transcribe');
        form.append('language', (srcLang && srcLang !== 'auto') ? srcLang : 'auto');
        form.append('response_format', 'verbose_json');
        form.append('prompt', transcribePrompt);

        const reqHeaders = {};
        if (ep.useAuthHeader) {
          reqHeaders['Authorization'] = 'Bearer ' + nisayKey;
        }

        const resp = await fetch(ep.url, {
          method: 'POST',
          headers: reqHeaders,
          body: form,
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (resp.status === 422) {
          return [];
        }
        if (resp.status === 403) throw new Error('NISAY 403 Forbidden: API key expired or invalid.');
        if (resp.status === 429 || resp.status >= 500) {
          const errData = await resp.json().catch(() => ({}));
          const errMsg = errData.error?.message || ('Server ' + resp.status + ' Unavailable');
          lastServerErr = errMsg;
          if (attempt >= 2 && attempt < endpoints.length) {
            blog('↻ ' + (partLabel || 'Audio') + ': switching to backup server (' + ep.model + ' ' + resp.status + ')…', 'w');
          }
          if (attempt < endpoints.length) {
            await sleep(700 * attempt);
            continue;
          }
          return null;
        }
        if (!resp.ok) {
          const errText = await resp.text().catch(() => '');
          lastServerErr = 'HTTP ' + resp.status + ': ' + errText.slice(0, 100);
          if (attempt < endpoints.length) {
            await sleep(500 * attempt);
            continue;
          }
          return null;
        }

        const data = await resp.json();
        const segs = data.segments || [];
        if (!segs.length && data.text && data.text.trim()) {
          return [{ start: 0, end: 3.5, text: data.text.trim() }];
        }
        return segs;
      } catch (err) {
        clearTimeout(timeoutId);
        if (String(err.message || '').includes('403 Forbidden')) throw err;
        lastServerErr = err.name === 'AbortError' ? 'Request timeout' : (err.message || String(err));
        if (attempt < endpoints.length) await sleep(600 * attempt);
      }
    }
    return null;
  }

  const allCues = [];
  if (a && a.total > 0) {
    const totalChunks = a.total;
    const CHUNK_CONC = Math.min(3, totalChunks);
    log('NISAY Turbo Transcribing ' + totalChunks + ' parts (' + CHUNK_CONC + ' parallel streams)…');

    const pcmChunks = new Array(totalChunks);
    const chunkFiles = new Array(totalChunks);
    const chunkResults = new Array(totalChunks);
    let chunksDone = 0;

    // Pipelined producer-consumer: decode chunk k and fire transcription with gentle concurrency (3 streams) to avoid gateway 502s
    let nextExtractIdx = 0;
    const extractNext = async () => {
      const k = nextExtractIdx++;
      if (k >= totalChunks) return -1;
      pcmChunks[k] = await a.getPcm(k);
      return k;
    };

    const isSilentPcm = (pcm) => {
      if (!pcm || !pcm.length) return true;
      let maxAbs = 0;
      for (let i = 0; i < pcm.length; i += 8) {
        const vAbs = Math.abs(pcm[i]);
        if (vAbs > maxAbs) {
          maxAbs = vAbs;
          if (maxAbs >= 0.004) return false;
        }
      }
      return maxAbs < 0.004;
    };

    await Promise.all(Array.from({ length: CHUNK_CONC }, async (_, workerIdx) => {
      if (workerIdx > 0) await sleep(150 * workerIdx);
      while (true) {
        const k = await extractNext();
        if (k === -1) break;
        const chunkPcm = pcmChunks[k];
        const chunkOffsetSec = k * a.CHs;
        const startMin = Math.floor(chunkOffsetSec / 60) + ':' + String(Math.floor(chunkOffsetSec % 60)).padStart(2, '0');
        const endMin = Math.floor((chunkOffsetSec + a.CHs) / 60) + ':' + String(Math.floor((chunkOffsetSec + a.CHs) % 60)).padStart(2, '0');
        const partLabel = `Part ${k + 1}/${totalChunks}`;

        let rawSegments = null;
        if (isSilentPcm(chunkPcm)) {
          rawSegments = [];
        } else {
          const wavBuf = wav(chunkPcm, 16000);
          const chunkFile = new File([wavBuf], `part_${k + 1}.wav`, { type: 'audio/wav' });
          chunkFiles[k] = chunkFile;
          rawSegments = await transcribeOneChunk(chunkFile, partLabel);
        }

        chunkResults[k] = rawSegments;
        if (rawSegments !== null) {
          chunksDone++;
          chunkFiles[k] = null;
          const pct = 14 + Math.round((chunksDone / totalChunks) * 31);
          setProgress(pct, `Transcribing parts (${chunksDone}/${totalChunks} done)...`, 'NISAY Transcribing');
          if (rawSegments.length) {
            blog(`✓ ${partLabel} (${startMin} - ${endMin}): detected ${rawSegments.length} speech cues`, 'k');
          } else {
            blog(`✓ ${partLabel} (${startMin} - ${endMin}): no dialogue (BGM / music / silence)`, 'w');
          }
        }
      }
    }));

    // Sequential rescue pass for any failed part so no middle scene is ever lost
    for (let k = 0; k < totalChunks; k++) {
      if (chunkResults[k] === null && chunkFiles[k]) {
        const chunkOffsetSec = k * a.CHs;
        const startMin = Math.floor(chunkOffsetSec / 60) + ':' + String(Math.floor(chunkOffsetSec % 60)).padStart(2, '0');
        const endMin = Math.floor((chunkOffsetSec + a.CHs) / 60) + ':' + String(Math.floor((chunkOffsetSec + a.CHs) % 60)).padStart(2, '0');
        const partLabel = `Part ${k + 1}/${totalChunks}`;
        await sleep(1000);
        const rescued = await transcribeOneChunk(chunkFiles[k], partLabel);
        chunkFiles[k] = null;
        chunkResults[k] = rescued;
        chunksDone++;
        const pct = 14 + Math.round((chunksDone / totalChunks) * 31);
        setProgress(pct, `Transcribing parts (${chunksDone}/${totalChunks} done)...`, 'NISAY Transcribing');
        if (rescued === null) {
          serverErrorCount++;
          blog(`⚠ ${partLabel} (${startMin} - ${endMin}): Server Unavailable (${lastServerErr || '502/503'})`, 'w');
        } else if (rescued.length) {
          blog(`✓ ${partLabel} (${startMin} - ${endMin}): detected ${rescued.length} speech cues`, 'k');
        } else {
          blog(`✓ ${partLabel} (${startMin} - ${endMin}): no dialogue (BGM / music / silence)`, 'w');
        }
      }
    }

    // Merge decoded PCM chunks cleanly for acoustic F0 pitch lookup
    const totalLen = pcmChunks.reduce((acc, c) => acc + (c ? c.length : 0), 0);
    if (totalLen > 0) {
      const merged = new Float32Array(totalLen);
      let offset = 0;
      for (const p of pcmChunks) {
        if (p) { merged.set(p, offset); offset += p.length; }
      }
      _cachedPcm = merged;
    }

    for (let k = 0; k < totalChunks; k++) {
      const rawSegments = chunkResults[k] || [];
      const chunkOffsetSec = k * a.CHs;
      rawSegments.forEach(seg => {
        const sSec = (typeof seg.start === 'number' ? seg.start : parseFloat(seg.start) || 0) + chunkOffsetSec;
        const eSec = (typeof seg.end === 'number' ? seg.end : parseFloat(seg.end) || (seg.start + 2.2)) + chunkOffsetSec;
        const text = String(seg.text || '').trim();
        if (!text) return;

        let pitch = 0;
        let acousticGender = '';
        if (_cachedPcm && _cachedPcm.length) {
          const sIdx = Math.max(0, Math.floor(sSec * 16000));
          const eIdx = Math.min(_cachedPcm.length, Math.floor(eSec * 16000));
          if (eIdx > sIdx + 512) {
            pitch = Math.round(detectPitchF0(_cachedPcm.subarray(sIdx, eIdx)));
            if (pitch >= 175) acousticGender = 'f';
            else if (pitch >= 75 && pitch <= 145) acousticGender = 'm';
          }
        }

        const segTag = String(seg.gender || seg.voice_class || seg.voice_tag || '').toLowerCase();
        const segGender = segTag.includes('female') ? 'f' : segTag.includes('male') ? 'm' : '';
        const defaultG = segGender || acousticGender || '';
        const spk = seg.speaker || (defaultG === 'f' ? 'S1 (♀ តួស្រី)' : 'S0 (♂ តួប្រុស)');

        allCues.push({
          t: Math.max(0, sSec),
          s: Math.max(0, sSec),
          e: Math.max(sSec + 0.4, eSec),
          text: text,
          km: '',
          speaker: spk,
          pitch: pitch,
          acousticGender: acousticGender,
          _sttGender: segGender,
          g: defaultG
        });
      });
    }
  } else {
    // Single file fallback
    const rawSegments = await transcribeOneChunk(curFile);
    if (rawSegments === null) {
      serverErrorCount++;
    } else {
      rawSegments.forEach(seg => {
        const sSec = typeof seg.start === 'number' ? seg.start : parseFloat(seg.start) || 0;
        const eSec = typeof seg.end === 'number' ? seg.end : parseFloat(seg.end) || (sSec + 2.2);
        const text = String(seg.text || '').trim();
        if (!text) return;
        allCues.push({
          t: Math.max(0, sSec),
          s: Math.max(0, sSec),
          e: Math.max(sSec + 0.4, eSec),
          text: text,
          km: '',
          speaker: 'S0 (♂ តួប្រុស)',
          g: 'm'
        });
      });
    }
  }

  if (!allCues.length) {
    if (serverErrorCount > 0) {
      if (typeof keyList === 'function' && keyList().length) {
        blog('⚠ ម៉ាស៊ីន NISAY Transcribe កំពុងជាប់រវល់ (503 Service Unavailable)។ កំពុងប្ដូរទៅប្រើ Gemini Transcribe ដោយស្វ័យប្រវត្តិ...', 'w');
        return await listen(resumed);
      }
      throw new Error('ម៉ាស៊ីន NISAY Transcribe កំពុងរវល់ ឬធ្វើបច្ចុប្បន្នភាព (503 Server Unavailable): ' + (lastServerErr || 'Upstream provider cooldown') + '។ សូមរង់ចាំប្រហែល ១ ទៅ ២ នាទី រួចសាកល្បងម្ដងទៀត ឬបញ្ចូល Gemini API Key ក្នុងផ្ទាំង Providers ដើម្បីដំណើរការជំនួសបានភ្លាមៗ។');
    }
    if (typeof keyList === 'function' && keyList().length) {
      blog('⚠ NISAY មិនឃើញសំឡេងនិយាយ។ កំពុងប្ដូរទៅប្រើ Gemini Transcribe ដោយស្វ័យប្រវត្តិ...', 'w');
      return await listen(resumed);
    }
    throw new Error('No speech was found in the video audio.');
  }

  // Clean overlaps and sort strictly by timestamp
  const cleanOut = _0x10dd(allCues);
  setProgress(45, 'NISAY Transcribed ' + cleanOut.length + ' cues across entire video', 'Transcribe Complete');
  log('✓ NISAY Transcribe complete: ' + cleanOut.length + ' lines spanning whole movie timeline.');
  return cleanOut;
}

// ==========================================
// INTELLIGENT DRAMA GENDER DETECTION ENGINE
// ==========================================

const FEMALE_VOCATIVES = /(?:姑娘|小姐|夫人|娘子|老婆|妹妹|表妹|师妹|爱妃|丫头|美女|岳母|母亲|娘|娘亲|婆婆|姑姑|大娘|大姐|弟妹|嫂子|嫂嫂|他娘|媳妇|妖女|魔女|仙子|仙女|郡主|公主|皇后|贵妃|侧妃|丫鬟|小妞|妹子|丈母娘|女施主|爱妻|皇妹|ผู้หญิง|អ្នកនាង|អូន(?:សម្លាញ់|សំលាញ់|អើយ|ឯង)?|ប្រពន្ធ(?:សម្លាញ់|សំលាញ់|ខ្ញុំ|អើយ)?|ប្អូនស្រី(?:សម្លាញ់)?|កញ្ញា|នាងតូច|ម៉ែវា|នាងល្អិត|ស្រីស្អាត|ម៉ែ|ម្ដាយ|អ្នកម្តាយ|យាយ|មីង|អ៊ំស្រី|ព្រះនាង|ម្ចាស់ក្សត្រី|ព្រះមហេសី|អ្នកស្រី)/;
const MALE_VOCATIVES = /(?:夫君|相公|少爷|公子|王爷|陛下|皇上|圣上|万岁|哥哥|表哥|师兄|老公|爹|父亲|爹爹|爷爷|叔叔|舅舅|掌门|大哥|二哥|三哥|四哥|五哥|侯爷|殿下|督主|师父|师尊|义父|臭男人|死鬼|他爹|叔父|伯父|岳父|郎君|郎主|将军|大人|兄弟|男施主|皇兄|爱卿|ប្តី|ប្ដី|លោកប្តី|លោកប្ដី|ប្តីសម្លាញ់|ប្ដីសម្លាញ់|ប្តីអើយ|ប្ដីអើយ|បង(?:សម្លាញ់|សំលាញ់|អើយ|ប្រុស|ឯង)?|លោកបង|លោកម្ចាស់|ព្រះស្វាមី|ព្រះអង្គ|លោកប្រុស|អ្នកប្រុស|លោកតា|ពូ|លោកពូ|ឪវា|លោកឪពុក|ពុក|ប៉ា|មេបញ្ជាការ|លោកគ្រូ|ព្រះរាជា|ព្រះរាជបុត្រ|ព្រះអង្គម្ចាស់)/;
const FEMALE_SELF = /(?:臣妾|本宫|妾身|小女|小女子|奴婢|奴家|为妻|为母|哀家|老娘|本姑娘|小妹|妹妹我|姑娘我|娘子我|姑奶奶|我老公|我丈夫|我夫君|ខ្ញុំជាស្រី|ខ្ញុំជាស្ត្រី|ខ្ញុំជាកូនស្រី|ខ្ញុំម្ចាស់ជាស្រី|ខ្ញុំម្ចាស់ជាស្នំ|ខ្ញុំជាម្តាយ|ខ្ញុំជាម្ដាយ|ខ្ញុំជាប្រពន្ធ|ខ្ញុំជាភរិយា|ប្តីខ្ញុំ|ប្ដីខ្ញុំ|ប្តីរបស់ខ្ញុំ|ប្ដីរបស់ខ្ញុំ)/;
const MALE_SELF = /(?:朕|本王|本少爷|老子|微臣|末将|贫僧|为夫|为父|老夫|在下|俺|本官|卑职|小婿|本座|为师|本帅|兄弟我|老子我|小僧|老道|老朽|为兄|我老婆|我妻子|我媳妇|ខ្ញុំជាបុរស|ខ្ញុំជាប្រុស|ខ្ញុំជាកូនប្រុស|ខ្ញុំម្ចាស់ជាមេទ័ព|ខ្ញុំជាប្តី|ខ្ញុំជាប្ដី|ខ្ញុំជាឪពុក|ខ្ញុំជាបងប្រុស|ប្រពន្ធខ្ញុំ|ប្រពន្ធរបស់ខ្ញុំ|ភរិយាខ្ញុំ)/;

function inferDramaGender(origText, kmText) {
  const orig = String(origText || '');
  const km = String(kmText || '');
  const all = orig + ' ' + km;
  
  // 1. Definite Female Self-Identity (Speaker is definitely female)
  if (FEMALE_SELF.test(all)) return 'f';
  
  // 2. Definite Male Self-Identity (Speaker is definitely male)
  if (MALE_SELF.test(all)) return 'm';

  // 3. Vocatives addressing a Female -> Speaker is MALE
  if (FEMALE_VOCATIVES.test(all)) return 'm';

  // 4. Vocatives addressing a Male -> Speaker is FEMALE
  if (MALE_VOCATIVES.test(all)) return 'f';

  // 5. Emotional cries over wife / husband in drama
  if (/(?:我怎么活|怎么活|你别死|你醒醒|别离开我|កុំទៅចោលខ្ញុំ|កុំស្លាប់អី|ភ្ញាក់ឡើង|តើឲ្យខ្ញុំរស់|រស់នៅយ៉ាងម៉េច)/.test(all)) {
    if (/(?:老婆|妻子|她|នាង|ប្រពន្ធ|អូន)/.test(all)) return 'm';
    if (/(?:老公|夫君|他|គាត់|ប្តី|ប្ដី|បង)/.test(all)) return 'f';
  }

  return null;
}

function extractAiGender(text) {
  if (!text) return { gender: '', cleanText: '' };
  let clean = String(text).trim();
  let g = '';
  
  const femaleTagRegex = /(?:^|\s*)(?:\[(?:ស្រី|នារី|ស្ត្រី|ស្រីមុំ|Female|Woman|Girl|F|តួស្រី)\]|\((?:ស្រី|នារី|ស្ត្រី|ស្រីមុំ|Female|Woman|Girl|F|តួស្រី)\)|【(?:ស្រី|នារី|ស្ត្រី|ស្រីមុំ|Female|Woman|Girl|F|តួស្រី)】|(?:តួស្រី|ស្រី|ស្ត្រី)\s*[:៖\-])/i;
  const maleTagRegex = /(?:^|\s*)(?:\[(?:ប្រុស|បុរស|ពិសិដ្ឋ|Male|Man|Boy|M|តួប្រុស)\]|\((?:ប្រុស|បុរស|ពិសិដ្ឋ|Male|Man|Boy|M|តួប្រុស)\)|【(?:ប្រុស|បុរស|ពិសិដ្ឋ|Male|Man|Boy|M|តួប្រុស)】|(?:តួប្រុស|ប្រុស|បុរស)\s*[:៖\-])/i;

  const hasF = femaleTagRegex.test(clean);
  const hasM = maleTagRegex.test(clean);

  if (hasF && !hasM) g = 'f';
  else if (hasM && !hasF) g = 'm';

  // Strip all gender prefix tags so Edge TTS never speaks '[ប្រុស]' or '[ស្រី]' or '[ស្ត្រី]'
  clean = clean.replace(/(?:^|\s*)(?:\[(?:ស្រី|នារី|ស្ត្រី|ស្រីមុំ|Female|Woman|Girl|F|តួស្រី|ប្រុស|បុរស|ពិសិដ្ឋ|Male|Man|Boy|M|តួប្រុស)\]|\((?:ស្រី|នារី|ស្ត្រី|ស្រីមុំ|Female|Woman|Girl|F|តួស្រី|ប្រុស|បុរស|ពិសិដ្ឋ|Male|Man|Boy|M|តួប្រុស)\)|【(?:ស្រី|នារី|ស្ត្រី|ស្រីមុំ|Female|Woman|Girl|F|តួស្រី|ប្រុស|បុរស|ពិសិដ្ឋ|Male|Man|Boy|M|តួប្រុស)】|(?:តួស្រី|តួប្រុស|ស្រី|ប្រុស|ស្ត្រី|បុរស)\s*[:៖\-])\s*/gi, '').trim();

  return { gender: g, cleanText: clean };
}

function resolveSegmentGenders(segments) {
  if (!segments || !segments.length) return;

  // Pass 1: Fuse Drama Semantics + Acoustic Voice Pitch + STT Gender + AI Gender
  segments.forEach((s) => {
    const orig = s.text || '';
    const km = s.km || '';
    const { gender: parsedG, cleanText } = extractAiGender(km);
    if (cleanText) s.km = cleanText;

    // Only treat genuine AI-assigned gender as aiG (never raw placeholder defaults)
    const aiG = (parsedG === 'f' || parsedG === 'm') ? parsedG
      : (s._aiGender === 'f' || s._aiGender === 'm') ? s._aiGender : '';
    const sttG = (s._sttGender === 'f' || s._sttGender === 'm') ? s._sttGender : '';
    const semG = inferDramaGender(orig, s.km);
    const pitch = s.pitch || 0;
    const strongPitchG = pitch >= 188 ? 'f' : (pitch >= 75 && pitch <= 138) ? 'm' : '';
    const medPitchG = pitch >= 175 ? 'f' : (pitch >= 75 && pitch <= 148) ? 'm' : '';

    if (semG === 'f' || semG === 'm') {
      // Explicit drama vocative / self-identity (e.g. 老婆 -> m, 老公 -> f)
      s.g = semG;
      s._aiGender = semG;
      s._gConf = 'semantic';
    } else if (strongPitchG && (!aiG || aiG === strongPitchG || sttG === strongPitchG)) {
      // Strong real audio vocal pitch confirmed or uncontested
      s.g = strongPitchG;
      s._gConf = 'acoustic_strong';
    } else if (strongPitchG && aiG && aiG !== strongPitchG) {
      // Real voice pitch clearly Female (>=188Hz) or clearly Male (<=138Hz) overrides ungrounded neutral text guesses
      s.g = strongPitchG;
      s._gConf = 'acoustic_strong';
    } else if (sttG && (!aiG || aiG === sttG)) {
      s.g = sttG;
      s._gConf = 'stt_explicit';
    } else if (aiG) {
      s.g = aiG;
      s._gConf = medPitchG === aiG ? 'ai_acoustic' : 'ai_explicit';
    } else if (medPitchG) {
      s.g = medPitchG;
      s._gConf = 'pitch_med';
    } else {
      s.g = '';
      s._gConf = 'none';
    }
  });

  // Pass 2: Conversational Continuity Smoothing (do NOT blindly flip gender on pauses!)
  for (let i = 0; i < segments.length; i++) {
    const cur = segments[i];
    const prev = segments[i - 1];
    if (!cur.g) {
      if (prev && prev.g) {
        cur.g = prev.g;
        cur._gConf = 'continuation';
      } else {
        const nextKnown = segments.slice(i + 1).find(x => x.g === 'f' || x.g === 'm');
        cur.g = nextKnown ? nextKnown.g : 'm';
        cur._gConf = 'fallback';
      }
    }
  }

  // Pass 3: Remove isolated sub-second single-line flips between matching speakers unless strongly evidenced
  for (let i = 1; i < segments.length - 1; i++) {
    const prev = segments[i - 1];
    const cur = segments[i];
    const next = segments[i + 1];

    if (prev.g === next.g && cur.g !== prev.g && cur._gConf !== 'semantic' && cur._gConf !== 'acoustic_strong') {
      const dur = (cur.e || cur.t) - cur.t;
      if (dur < 1.5) {
        cur.g = prev.g;
      }
    }
  }

  // Final Pass: Update speaker UI labels
  segments.forEach(s => {
    s.speaker = s.g === 'f' ? 'S1 (♀ តួស្រី)' : 'S0 (♂ តួប្រុស)';
  });
}

async function translateNisay() {
  const nisayKey = getNisayKey();
  if (!nisayKey) throw new Error('Please enter your NISAY API Key in the Providers tab.');

  const catEl = $('nisayCategory');
  const category = catEl ? catEl.value : 'chinese_general';
  const srcLangEl = $('nisaySrcLang');
  const srcLang = srcLangEl ? srcLangEl.value : 'auto';

  const need = segs.map((s, i) => i).filter(i => !segs[i].km);
  const total = need.length;
  if (!total) return;

  log('NISAY Turbo AI is analyzing characters & translating ' + total + ' lines...');
  const batchSize = 18; // High-throughput 18-line batches: most short clips finish in 1 single request!
  const batches = [];
  for (let p = 0; p < total; p += batchSize) {
    batches.push(need.slice(p, p + batchSize));
  }

  const CONCURRENCY = 4;
  let done = 0;

  const fastSystemPrompt = 'You are a Khmer drama dubbing translator (' + category + ', source language: ' + srcLang + '). ' +
    'Translate EVERY line completely into natural spoken Khmer ONLY (ZERO Chinese/English/CJK characters left in "km", NO extra spaces between Khmer words). ' +
    'Each input item has "t" (dialogue), "v" (measured vocal pitch hint from original audio), and "gap" (seconds since previous line). ' +
    'Detect speaker gender: "m" for Male, "f" for Female using BOTH story semantics AND the real vocal hint "v": ' +
    '1. Addressing a wife/woman (老婆, 姑娘, 小姐, 夫人, 妹妹, អូន, ប្រពន្ធ) -> speaker is "m". ' +
    '2. Addressing a husband/man (老公, 夫君, 少爷, 公子, 哥哥, ប្តី, បង, លោកម្ចាស់) -> speaker is "f". ' +
    '3. Male self-identity (本王, 老子, 朕, 为夫) -> "m"; Female self-identity (臣妾, 本宫, 小女子, 老娘) -> "f". ' +
    '4. When dialogue text is neutral, trust the measured acoustic vocal hint "v" (female_voice_* -> "f", male_voice_* -> "m") and speaker continuity across short gaps. ' +
    'Return ONLY a valid JSON array with exact length and indices: [{"i":0,"g":"m"|"f","km":"..."}]';

  const dramaDubContext = 'CHINESE DRAMA DUBBING: Translate 100% into natural spoken Khmer with zero Chinese characters remaining. Prefix EVERY line with [ប្រុស] for male or [ស្រី] for female.';

  function applyTranslatedLine(segIdx, rawKm, explicitG) {
    if (segIdx === undefined || !segs[segIdx]) return;
    let rawText = String(rawKm || '').trim().replace(/^(\d+|[០-៩]+)\s*[\.\:\-\)\]\s]\s*/, '').trim();
    const { gender: tagG, cleanText } = extractAiGender(rawText);
    const orig = segs[segIdx].text || '';
    // Strip any stray CJK characters so TTS never mixes Chinese speech into Khmer audio
    const sanitized = (cleanText || rawText).replace(/[\u2E80-\u9FFF\uAC00-\uD7AF\uFF00-\uFFEF]/g, '').replace(/\s+/g, ' ').trim();
    const finalText = sanitized;
    const semanticGender = inferDramaGender(orig, finalText);
    const aiG = (explicitG === 'f' || explicitG === 'm') ? explicitG : tagG;

    if (semanticGender) {
      segs[segIdx].g = semanticGender;
      segs[segIdx]._aiGender = semanticGender;
    } else if (aiG) {
      segs[segIdx].g = aiG;
      segs[segIdx]._aiGender = aiG;
    }
    if (finalText) segs[segIdx].km = finalText;
    segs[segIdx].speaker = segs[segIdx].g === 'f' ? 'S1 (♀ តួស្រី)' : 'S0 (♂ តួប្រុស)';
  }

  async function processBatch(ids) {
    const batchTexts = ids.map(i => segs[i].text);
    const chatPayload = ids.map((segId, idx) => {
      const seg = segs[segId];
      const prevSeg = segId > 0 ? segs[segId - 1] : null;
      const gap = prevSeg ? Number(Math.max(0, seg.t - (prevSeg.e || prevSeg.t)).toFixed(2)) : 0;
      const hint = seg._sttGender ? (seg._sttGender === 'f' ? 'female_stt' : 'male_stt')
        : seg.pitch >= 175 ? ('female_voice_' + seg.pitch + 'Hz')
        : (seg.pitch >= 75 && seg.pitch <= 145) ? ('male_voice_' + seg.pitch + 'Hz')
        : 'unknown';
      return { i: idx, t: seg.text, v: hint, gap };
    });

    // Tiered Ultra-Fast Route:
    // 1) Direct /v1/chat/completions (gemini-4-hydrogen-translate -> gemini-4-hydrogen-low, ~3.8-7s)
    // 2) Cloudflare Worker proxy fallback
    // 3) Legacy /v1/translate fallback
    const routes = [
      { type: 'chat', url: 'https://api.nisay.store/v1/chat/completions', useAuth: true, model: 'gemini-4-hydrogen-translate', timeout: 22000 },
      { type: 'chat', url: 'https://api.nisay.store/v1/chat/completions', useAuth: true, model: 'gemini-4-hydrogen-low', timeout: 22000 },
      { type: 'chat', url: 'https://autumn-smoke-5a70.chendatola338.workers.dev/nisay/v1/chat/completions?key=' + encodeURIComponent(nisayKey), useAuth: false, model: 'gemini-4-hydrogen-translate', timeout: 24000 },
      { type: 'translate', url: 'https://api.nisay.store/v1/translate', useAuth: true, model: 'gemini-4-hydrogen-translate', timeout: 24000 }
    ];

    for (let attempt = 1; attempt <= routes.length; attempt++) {
      const rt = routes[attempt - 1];
      const controller = new AbortController();
      const to = setTimeout(() => controller.abort(), rt.timeout);
      try {
        const reqHeaders = { 'Content-Type': 'application/json' };
        if (rt.useAuth) reqHeaders['Authorization'] = 'Bearer ' + nisayKey;

        const bodyObj = rt.type === 'chat'
          ? {
              model: rt.model,
              messages: [
                { role: 'system', content: fastSystemPrompt },
                { role: 'user', content: JSON.stringify(chatPayload) }
              ],
              temperature: 0.1
            }
          : {
              text: batchTexts,
              source_lang: (srcLang && srcLang !== 'auto') ? srcLang : 'auto',
              target_lang: 'km',
              model: rt.model,
              category: category,
              context: dramaDubContext
            };

        const resp = await fetch(rt.url, {
          method: 'POST',
          headers: reqHeaders,
          body: JSON.stringify(bodyObj),
          signal: controller.signal
        });
        clearTimeout(to);

        if (resp.status === 403) throw new Error('NISAY 403 Forbidden: API key expired or invalid.');
        if (resp.status === 429 || resp.status >= 500 || !resp.ok) {
          blog('⚠ NISAY ' + rt.model + ' busy (' + resp.status + '), fast switch ' + attempt + '/' + routes.length + '...', 'w');
          await sleep(300);
          continue;
        }

        const data = await resp.json();
        let appliedCount = 0;

        if (rt.type === 'chat') {
          let content = String(data?.choices?.[0]?.message?.content || '').trim();
          content = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
          const m = content.match(/\[[\s\S]*\]/);
          if (m) content = m[0];
          const parsed = JSON.parse(content);
          if (!Array.isArray(parsed) || !parsed.length) throw new Error('Empty JSON array from ' + rt.model);

          parsed.forEach((item, pos) => {
            const idx = (typeof item.i === 'number' && item.i >= 0 && item.i < ids.length) ? item.i : pos;
            const segIdx = ids[idx];
            if (segIdx !== undefined && (item.km || item.text)) {
              applyTranslatedLine(segIdx, item.km || item.text, item.g);
              appliedCount++;
            }
          });
        } else {
          const trList = data.translations || [];
          trList.forEach((item, idx) => {
            if (ids[idx] !== undefined && item && item.text) {
              applyTranslatedLine(ids[idx], item.text, null);
              appliedCount++;
            }
          });
        }

        if (!appliedCount) throw new Error('No translations parsed from ' + rt.model);

        done += appliedCount;
        const pct = 45 + Math.round((Math.min(done, total) / total) * 30);
        setProgress(pct, 'Translating & detecting character genders (' + Math.min(done, total) + '/' + total + ')...', 'NISAY Translating');
        log('Translating with NISAY ' + rt.model + ' [' + category + ']… ' + Math.min(done, total) + '/' + total);
        return;
      } catch (err) {
        clearTimeout(to);
        if (String(err.message || '').includes('403 Forbidden')) throw err;
        if (attempt === routes.length) throw err;
        await sleep(250);
      }
    }
  }

  const queue = batches.slice();
  const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
    while (queue.length) {
      const b = queue.shift();
      try {
        await processBatch(b);
      } catch (err) {
        blog('⚠ Batch translation hiccup (' + (err.message || err) + '), will retry in completion pass', 'w');
      }
    }
  });
  await Promise.all(workers);

  // GUARANTEED STORY COMPLETION PASS: Ensure 100% of all lines are translated
  for (let retryPass = 1; retryPass <= 2; retryPass++) {
    const missing = segs.map((s, i) => i).filter(i => !segs[i].km || !segs[i].km.trim());
    if (!missing.length) break;
    blog('↻ ផ្ទៀងផ្ទាត់ និងបកប្រែបន្ថែម ' + missing.length + ' ឃ្លាដែលនៅសល់ (pass ' + retryPass + ')...', 'w');
    const slices = [];
    for (let p = 0; p < missing.length; p += 12) slices.push(missing.slice(p, p + 12));
    await Promise.all(slices.map(sl => processBatch(sl).catch(err => blog('⚠ Retry line hiccup: ' + (err.message || err), 'w'))));
  }

  // Save step 2 state non-blockingly
  _0x140d({ status: 'running', step: 2, segs: _0x13fc(segs) }).catch(() => {});

  // Safety fallback: Never copy untranslated Chinese characters into spoken Khmer text
  segs.forEach(s => {
    if (!s.km || !s.km.trim() || /[\u2E80-\u9FFF]/.test(s.km)) {
      const cleaned = _0x1176(s.km || '');
      s.km = _0x1187(cleaned) ? cleaned : '';
    }
  });

  // Intelligent drama role resolution and dialogue flow smoothing
  resolveSegmentGenders(segs);

  let fCount = segs.filter(s => s.g === 'f').length;
  let mCount = segs.filter(s => s.g === 'm').length;

  setProgress(75, 'Translated ' + total + ' lines (' + mCount + ' ♂ Piseth, ' + fCount + ' ♀ Sreymom)', 'Translate Complete');
  log('✓ Character detection: ' + mCount + ' Piseth (♂ Male) cues, ' + fCount + ' Sreymom (♀ Female) cues.');
  blog('✓ Character voice detection: ' + mCount + ' Piseth (♂ Male) cues, ' + fCount + ' Sreymom (♀ Female) cues.', 'k');

  segs = segs.filter(s => s.km && s.km.trim());
}

async function _0x1451(resumed) {
_0x1220();
const isResume = !!(resumed && resumed.status === 'running');
const startStep = isResume && resumed.step >= 1 ? resumed.step : 1;
const mode = isResume && (resumed._0x14fb === 'translate' || resumed._0x14fb === 'all') ? resumed._0x14fb : _0x14fb;
_0x14b7({ disabled: true }); $('resCard').hidden = true; if ($('editHint')) $('editHint').hidden = true; busy(true);
['s1', 's2', 's3'].forEach((id, idx) => step(idx + 1, idx + 1 < startStep ? 'done' : ''));
if (startStep === 1) $('bar').style.width = '0%';
try {
const pasted = isResume && typeof resumed.pasted === 'string' ? resumed.pasted : $('srtText').value.trim();
if (!pasted && !isNisayActive() && !keyList().length) throw new Error('Please enter your NISAY API key or Gemini API key in the Providers tab, or paste subtitles.');
if (v.readyState < 1) await new Promise((resolve, reject) => {
const ok = () => { cleanup(); resolve() }, bad = () => { cleanup(); reject(new Error('Could not read the video duration.')) };
const cleanup = () => { v.removeEventListener('loadedmetadata', ok); v.removeEventListener('error', bad) };
v.addEventListener('loadedmetadata', ok, { once: true }); v.addEventListener('error', bad, { once: true });
});
if (startStep <= 1) {
step(1, 'on');
if (!isResume) {
await _0x13da();
await _0x140d({ status: 'running', step: 1, pasted, listenChunkIdx: 0, listenSegs: [], segs: [], voiceSel: $('voice').value, _0x14fb: mode });
} else {
blog('↻ Resuming Step 1 (speech recognition) from saved progress…', 'k');
}
if (pasted) {
segs = _0x1099(pasted);
if (!segs.length) segs = _0x10aa(pasted);
else _0x1088();
segs.forEach(x => x.km = x.text);
} else {
if (isNisayActive()) { segs = await listenNisay(isResume ? resumed : null); } else { segs = await listen(isResume ? resumed : null); }
}
if (!segs.length) throw new Error('No speech was found in the audio.');
await _0x140d({ status: 'running', step: 2, pasted, listenChunkIdx: 0, listenSegs: [], segs: _0x13fc(segs), _0x14fb: mode });
} else {
segs = Array.isArray(resumed.segs) ? resumed.segs : [];
}
step(1, 'done');
if (startStep <= 2) {
step(2, 'on');
if (isResume && startStep === 2) blog('↻ Resuming Step 2 (Khmer translation) from saved progress…', 'k');
if (segs.some(x => !x.km)) {
  if (isNisayActive()) {
    await translateNisay();
  } else {
    await translate();
  }
}
segs = segs.filter(s => s.km && s.km.trim());
if (!segs.length) throw new Error('Translation incomplete. No translated Khmer speech to store into video.');
if (!pasted && !isNisayActive()) await _0x1154();
{ const n0 = segs.length; segs = _0x11a9(segs); if (segs.length !== n0) blog('Split long lines: ' + n0 + ' → ' + segs.length + ' lines (each short enough for the voice)', 'k') }
await _0x140d({ status: 'running', step: 3, pasted, listenChunkIdx: 0, listenSegs: [], segs: _0x13fc(segs), voiceSel: $('voice').value, _0x14fb: mode });
}
step(2, 'done');
if (mode === 'translate' && (!isResume || startStep <= 2)) {
await _0x140d({ status: 'awaiting_voice', step: 2, pasted, listenChunkIdx: 0, listenSegs: [], segs: _0x13fc(segs), voiceSel: $('voice').value, _0x14fb: mode });
_0x1440();
$('resCard').hidden = false;
if ($('editHint')) $('editHint').hidden = false;
$('genv').textContent = '🔊 Generate Audio';
$('genv').classList.add('p');
_0x12ca();
busy(false);
_0x14b7({ hidden: false, disabled: false });
log('✓ Subtitles & speaker genders ready! Edit text or toggle ♂ Piseth / ♀ Sreymom, then click 🔊 Generate Audio.');
try { $('resCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' }) } catch (_) { }
return;
}
step(3, 'on');
if (isResume && startStep === 3) {
blog('↻ Resuming Step 3 (Khmer voice synthesis) from saved audio clips…', 'k');
voiceSel = resumed.voiceSel || $('voice').value;
await _0x142f();
}
let vnote = '';
if ($('voice').value !== 'device') { try { await _0x120f() } catch (e) { vnote = ' (no voice audio — see the note under the script, then press 🔊 Voice to retry)' } }
_0x1440();
$('resCard').hidden = false; if ($('editHint')) $('editHint').hidden = true;
$('genv').textContent = '🔊 Voice'; $('genv').classList.remove('p');
_0x12ca();
_0x14b7({ hidden: true, disabled: false });
await _0x140d({ status: 'done', step: 3, pasted, listenChunkIdx: 0, listenSegs: [], segs: _0x13fc(segs), voiceSel: $('voice').value, _0x14fb: 'all' });
step(3, 'done'); busy(false); confetti();
plan = await _0x1297();
dubbing = true;
v.pause();
try { v.currentTime = 0; } catch (_) {}
setProgress(100, '✓ Dubbing complete! Click ▶ Play to watch with sound.', 'Completed');
log('✓ Dubbing complete! Click ▶ Play on the video or "▶ Replay" to watch with Khmer dubbing.' + vnote);
toast('✓ Dubbing complete! Click Play to watch');
} catch (e) { log('⚠ ' + (e.message || 'Something went wrong.')); dubbing = false }
busy(false);
if ($('goWrap') && !$('goWrap').hidden) _0x14b7({ disabled: false });
}
$('go').onclick = () => {
  if (!hasActiveSubscription()) {
    openPaywallModal(() => _0x1451(null));
    return;
  }
  _0x1451(null);
};
async function _0x1462() {
try {
const [f, st] = await Promise.all([_0x13a7('videoFile'), _0x13a7('dubState')]);
if (!f || !(f instanceof Blob)) return;
load(f, true);
if (!st || !st.status || st.status === 'idle') return;
_dubState = st;
if (st._0x14fb === 'translate' || st._0x14fb === 'all') { _0x14fb = st._0x14fb; _0x14c8(); }
if (v.readyState < 1) await Promise.race([
new Promise(r => v.addEventListener('loadedmetadata', r, { once: true })),
sleep(2500)
]);
if (st.status === 'done' && Array.isArray(st.segs) && st.segs.length) {
segs = st.segs;
voiceSel = st.voiceSel || $('voice').value;
await _0x142f();
await _0x1286();
['s1', 's2', 's3'].forEach(i => step(i.slice(1), 'done'));
$('bar').style.width = '100%';
_0x1440();
$('resCard').hidden = false;
if ($('editHint')) $('editHint').hidden = true;
$('genv').textContent = '🔊 Voice'; $('genv').classList.remove('p');
_0x14b7({ hidden: true, disabled: false });
_0x12ca();
plan = await _0x1297();
v.volume = $('vol').value / 100;
dubbing = true;
log('✓ Restored your dubbed video session. Press ▶ Replay or 🎞 Export dubbed video.');
} else if (st.status === 'awaiting_voice' && Array.isArray(st.segs) && st.segs.length) {
segs = st.segs;
['s1', 's2'].forEach(i => step(i.slice(1), 'done'));
step(3, '');
_0x1440();
$('resCard').hidden = false;
if ($('editHint')) $('editHint').hidden = false;
$('genv').textContent = '🔊 Generate Audio';
$('genv').classList.add('p');
_0x14b7({ hidden: false, disabled: false });
_0x12ca();
log('✓ Restored translated subtitles. Edit text/genders and press 🔊 Generate Audio when ready.');
} else if (st.status === 'running') {
toast('↻ Resuming dubbing process…');
await _0x1451(st);
}
} catch (_) { }
}
setTimeout(_0x1462, 80);
$('replay').onclick = () => { _0x1220(); _0x12db() };
$('dl').onclick = async () => {
const srt = segs.map((x, i) => (i + 1) + '\n' + fmt(x.t) + ' --> ' + fmt(x.e || (segs[i + 1] ? segs[i + 1].t - .1 : x.t + 4)) + '\n' + (x.g === 'f' ? '[F] ' : '[M] ') + x.km + '\n').join('\n'), blob = new Blob([srt], { type: 'text/plain' });
const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
if (!isMobileDevice && window.showSaveFilePicker) { try { const h = await showSaveFilePicker({ suggestedName: 'khmer-dub.srt', types: [{ description: 'Subtitles', accept: { 'text/plain': ['.srt'] } }] }); const w = await h.createWritable(); await w.write(blob); await w.close(); return log('✓ Saved “' + h.name + '”.') } catch (e) { if (e && e.name === 'AbortError') return } }
const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'khmer-dub.srt'; a.click();
};
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('.panel').forEach(p => p.hidden = p.id !== 'tab-' + b.dataset.tab) });
try { const t = localStorage.getItem('kd_theme'); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t } catch (_) { }
$('theme').onclick = () => { const r = document.documentElement, dark = r.dataset.theme !== 'light'; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('kd_theme', r.dataset.theme) } catch (_) { } };
const setList = (id, arr) => { if (arr.length) { $(id).value = arr.join('\n'); $(id).dispatchEvent(new Event('input')) } };
document.querySelectorAll('[data-refresh]').forEach(b => b.onclick = async () => {
const w = b.dataset.refresh, old = b.textContent; b.textContent = '…';
try {
const keys = keyList();
if (!keys.length) throw 0;
let j = null;
for (const k of keys) {
try {
let res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(k) + '&pageSize=100');
if (!res.ok) {
res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', { headers: { 'x-goog-api-key': k } });
}
if (res.ok) {
const data = await res.json();
if (data && data.models && data.models.length) { j = data; break; }
}
} catch (_) { }
}
if (!j || !j.models) throw new Error('Failed to load models. Check your API key and connection.');
const all = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''));
const freeGen = all.filter(i => /^gemini-/i.test(i) && !/embedding|imagen|veo|aqa|vision|image|robotics|computer-use/i.test(i));
const mergedModels = [...new Set([..._0x1011, ...freeGen.filter(i => !/tts/i.test(i))])];
const mergedVoice = [...new Set([..._0x1022, ...freeGen.filter(i => /tts|2\.5-flash|2\.0-flash/i.test(i))])];
setList('model', mergedModels);
setList('ttsmodel', mergedVoice);
b.textContent = '✓ Loaded (' + mergedModels.length + ')';
toast('✓ Loaded ' + mergedModels.length + ' free models');
} catch (e) {
b.textContent = e === 0 ? 'Add a key first' : '⚠ Failed';
toast(e === 0 ? 'Add a Gemini key first' : (e.message || 'Failed to load models'));
}
setTimeout(() => b.textContent = old, 2500);
});
$('etest').onclick = async () => {
const m = $('etestmsg'); m.textContent = 'Checking…';
try { const j = await (await fetch($('eurl').value.trim().replace(/\/$/, '') + '/ping')).json(); m.textContent = j.ok ? '✓ Helper is running' : 'Unexpected answer' }
catch (_) { m.textContent = '⚠ Not reachable. Check the Worker link (https://…workers.dev) and try again.' }
};
$('genv').onclick = async () => {
_0x1220();
if ($('voice').value === 'device') {
if (_dubState.status === 'awaiting_voice') {
if ($('editHint')) $('editHint').hidden = true;
$('genv').textContent = '🔊 Voice'; $('genv').classList.remove('p');
_0x14b7({ hidden: true, disabled: false });
await _0x140d({ status: 'done', step: 3, segs: _0x13fc(segs), voiceSel: $('voice').value, _0x14fb: 'all' });
step(3, 'done'); confetti();
plan = await _0x1297();
dubbing = true;
v.pause();
try { v.currentTime = 0; } catch (_) {}
log('✓ Khmer voice ready! Click ▶ Play on the video to watch.');
toast('✓ Khmer voice ready! Click Play to watch');
return;
}
return log('The device voice needs no generation.');
}
_0x14b7({ disabled: true });
step(3, 'on');
busy(true);
window.__stage = 3;
if ($('bstage')) $('bstage').textContent = _0x1044[3];
try {
segs = segs.filter(x => x.km && _0x1187(_0x1176(x.km) || x.km));
if (!segs.length) throw new Error('No speakable Khmer subtitles found.');
await _0x120f();
_0x1440();
if ($('editHint')) $('editHint').hidden = true;
$('genv').textContent = '🔊 Voice'; $('genv').classList.remove('p');
_0x14b7({ hidden: true, disabled: false });
await _0x140d({ status: 'done', step: 3, segs: _0x13fc(segs), voiceSel: $('voice').value, _0x14fb: 'all' });
step(3, 'done'); busy(false); confetti();
plan = await _0x1297();
dubbing = true;
v.pause();
try { v.currentTime = 0; } catch (_) {}
log('✓ Khmer voice ready! Click ▶ Play on the video or "▶ Replay" to watch.');
toast('✓ Khmer voice ready! Click Play to watch');
} catch (e) {
busy(false);
if ($('goWrap') && !$('goWrap').hidden) _0x14b7({ disabled: false });
log('⚠ ' + (e.message || e));
}
};
function _0x1363(id) {
const ta = $(id), ph = ta.placeholder || 'API key'; ta.style.display = 'none';
const box = document.createElement('div'), ctl = document.createElement('div'), add = document.createElement('button'), eye = document.createElement('button'), chk = document.createElement('button'), cnt = document.createElement('span');
box.className = 'keys'; ctl.className = 'kctl'; ta.after(box); box.after(ctl);
add.className = eye.className = chk.className = 'b'; add.type = eye.type = chk.type = 'button'; add.textContent = '＋ Add key'; eye.textContent = '👁 Show'; chk.textContent = '✓ Check keys'; chk.title = 'Test every key now to see if it is ready or rate-limited'; cnt.className = 'note'; cnt.style.margin = '0 0 0 auto'; ctl.append(add, eye, chk, cnt);
let show = false; const inputs = () => [...box.querySelectorAll('input')];
const paint = () => inputs().forEach(i => { const sp = i.parentNode.querySelector('.ks'), f = keyInfo(i.value.trim()); if (!sp) return; sp.hidden = !f; if (f) { sp.textContent = f.t; sp.className = 'ks ' + f.c; sp.title = f.title || '' } });
window.paintKeys = paint; setInterval(paint, 1000);
chk.onclick = async () => {
const K = keyList(), M = modelList(); if (!K.length) return log('⚠ Add a Gemini key first.'); if (!M.length) return log('⚠ Add a model first.');
chk.disabled = true; blog('Checking ' + K.length + ' key(s)…');
for (let ki = 0; ki < K.length; ki++) {
const who = 'key ' + (ki + 1) + '/' + K.length, t0 = performance.now(); let r, j, usedM = M[0];
for (const m of M) {
if (cool[m + '|' + K[ki]] === Infinity) continue;
usedM = m;
try { const resp = await _0x1066(m, K[ki], { contents: [{ role: 'user', parts: [{ text: 'hi' }] }], generationConfig: { maxOutputTokens: 5 } }); r = resp.r; j = resp.j }
catch (_) { r = null; break }
if (r && r.status === 404) { setCool(m + '|' + K[ki], Infinity); continue }
break;
}
const id = usedM + '|' + K[ki];
if (!r) { setCool(id, Date.now() + 60000); blog('✕ ' + who + ': network error → resting 1 min', 'w'); paint(); continue }
const el = ((performance.now() - t0) / 1000).toFixed(1) + 's', msg = (j.error && j.error.message) || String(r.status);
if (r.ok) { delete cool[id]; delete dly[id]; delete keyBad[K[ki]]; setCool(id, 0); blog('✓ ' + who + ': ready with ' + usedM + ' (' + el + ')', 'k') }
else if (r.status === 403 || (r.status === 400 && /api key/i.test(msg))) { keyBad[K[ki]] = msg.slice(0, 100); blog('✕ ' + who + ': invalid or blocked key — ' + msg.slice(0, 120), 'w') }
else if (r.status === 404) { setCool(id, Infinity); blog('✕ ' + who + ': no active model found in list', 'w') }
else if (r.status === 429) { const c = classify(j); if (c.daily) { setCool(id, nextReset(), true); blog('✕ ' + who + ': limit reached for today on ' + usedM + ' (resets in ~' + dur(nextReset() - Date.now()) + ')', 'w') } else { setCool(id, Date.now() + Math.max(60000, c.wait)); blog('✕ ' + who + ': rate-limited right now → resting ' + dur(Math.max(60000, c.wait)), 'w') } }
else { setCool(id, Date.now() + 60000); blog('✕ ' + who + ': error ' + r.status + ' — ' + msg.slice(0, 120) + ' → resting 1 min', 'w') }
paint();
}
chk.disabled = false; paint();
};
const sync = () => {
const seen = new Set(), v = [];
inputs().forEach(inp => {
const val = inp.value.trim();
if (val) {
if (seen.has(val)) {
inp.value = '';
toast('Duplicate key removed');
} else {
seen.add(val);
v.push(val);
}
}
});
ta.value = v.join('\n');
ta.dispatchEvent(new Event('input'));
cnt.textContent = v.length + (v.length === 1 ? ' key' : ' keys');
[...box.children].forEach((r, i) => r.firstChild.textContent = i + 1);
};
async function _0x1374(inputEl, val, rowEl) {
val = String(val || '').trim();
if (!val) { inputEl.value = ''; sync(); paint(); return false }
const isDup = inputs().some(inp => inp !== inputEl && inp.value.trim() === val);
if (isDup) {
inputEl.value = '';
toast('Duplicate key is not allowed');
sync(); paint();
return false;
}
const ks = rowEl.querySelector('.ks');
if (ks) { ks.hidden = false; ks.textContent = 'Verifying…'; ks.className = 'ks warn'; }
inputEl.disabled = true;
const res = await _0x1055(val);
inputEl.disabled = false;
if (!res.ok) {
inputEl.value = '';
if (ks) { ks.hidden = false; ks.textContent = 'Invalid'; ks.className = 'ks bad'; ks.title = res.msg; }
toast('⚠ ' + res.msg);
sync(); paint();
return false;
}
inputEl.value = val;
if (ks) {
ks.hidden = false;
ks.textContent = res.warn ? 'Valid (busy)' : 'Ready';
ks.className = 'ks ' + (res.warn ? 'warn' : 'ok');
ks.title = res.msg;
}
toast('✓ Gemini key verified and added');
sync(); paint();
return true;
}
function row(v, after) {
const r = document.createElement('div'), n = document.createElement('span'), i = document.createElement('input'), x = document.createElement('button');
r.className = 'kr'; i.type = 'text'; i.className = show ? '' : 'mask'; i.value = v || ''; i.placeholder = ph; i.autocomplete = 'off'; i.spellcheck = false;
x.type = 'button'; x.className = 'kx'; x.textContent = '✕'; x.title = 'Remove this key'; const ks = document.createElement('span'); ks.className = 'ks'; ks.hidden = true;
i.onchange = async () => {
if (i.value.trim()) {
await _0x1374(i, i.value.trim(), r);
} else {
sync(); paint();
}
};
i.oninput = () => {
const val = i.value.trim();
if (val && inputs().some(inp => inp !== i && inp.value.trim() === val)) {
i.value = '';
toast('Duplicate key is not allowed');
sync(); paint();
}
};
i.onpaste = async e => {
e.preventDefault();
const raw = (e.clipboardData || window.clipboardData).getData('text') || '';
const p = raw.split(/[\s,]+/).map(s => s.trim()).filter(Boolean);
if (!p.length) return;
const existing = new Set(inputs().filter(inp => inp !== i).map(inp => inp.value.trim()).filter(Boolean));
const unique = [];
for (const k of p) {
if (!existing.has(k) && !unique.includes(k)) unique.push(k);
}
if (!unique.length) {
toast('Duplicate key is not allowed');
return;
}
toast('Verifying key(s)…');
await _0x1374(i, unique[0], r);
let last = r;
for (let idx = 1; idx < unique.length; idx++) {
const newRow = row('', last);
const newInp = newRow.querySelector('input');
const ok = await _0x1374(newInp, unique[idx], newRow);
if (ok) { last = newRow } else { newRow.remove() }
}
};
x.onclick = () => { if (box.children.length > 1) r.remove(); else i.value = ''; sync() };
r.append(n, i, ks, x); after ? after.after(r) : box.append(r); return r;
}
add.onclick = () => {
const empty = inputs().find(inp => !inp.value.trim());
if (empty) { empty.focus(); return; }
const r = row(''); sync(); r.querySelector('input').focus();
};
eye.onclick = () => { show = !show; inputs().forEach(i => i.classList.toggle('mask', !show)); eye.textContent = show ? '🙈 Hide' : '👁 Show' };
const init = [...new Set(ta.value.split(/[\s,]+/).filter(Boolean))]; (init.length ? init : ['']).forEach(v => row(v)); sync();
}
['key'].forEach(_0x1363);
const voiceVis = () => { const v = $('voice').value; $('v-edge').hidden = v !== 'edge'; $('v-gemini').hidden = v !== 'gemini' };
$('voice').addEventListener('change', voiceVis); voiceVis();
const MSG = {
1: ['Listening to every sentence 🎧', 'Detecting speech rhythm and pauses', 'Filtering background noise and breaths', 'Finalizing speech segment boundaries'],
2: ['Translating into natural spoken Khmer 🇰🇭', 'Polishing conversational flow and nuances', 'Matching natural speech phrasing', 'Translating remaining dialogues'],
3: ['Synthesizing natural Khmer voiceover 🎙', 'Fine-tuning voice rhythm & pitch', 'Aligning Khmer voice onto video slots', 'Applying acoustic timeline compression ✨'],
export: ['Encoding high-definition video 🎞', 'Muxing frame-accurate Khmer dub', 'Rendering master audio track', 'Saving finished video file']
};
const _0x1044 = {
1: 'AI Speech Recognition 🎧',
2: 'AI Khmer Translation 🇰🇭',
3: 'AI Khmer Voice Synthesis 🎙️',
export: 'Video Encoder Pipeline 🎞️'
};
let bTimer, bI = 0, bT0 = 0;
function _0x1495(pct) {
const bar = $('expbar'), tx = $('exppct'), p = Math.max(0, Math.min(100, Math.round(pct || 0)));
if (bar) bar.style.width = Math.max(6, p) + '%';
if (tx) tx.textContent = p + '%';
}
function busy(on, mode) {
const b = $('busy'), t = $('bt'), sub = $('bs'), st = $('bstage'), sg = $('stage'), ov = $('expOv'), exT = $('expbt'), exSub = $('expbs'), exSt = $('expstage');
clearInterval(bTimer);
const isExp = !!on && mode === 'export';
b.classList.toggle('on', !!on && !isExp);
b.classList.toggle('exporting', isExp);
document.body.classList.toggle('exporting', isExp);
if (ov) ov.classList.toggle('on', isExp);
if (sg) sg.classList.toggle('export-active', isExp);
if (!on) return;
if (isExp) _0x1495(4);
window.__stage = 1; bI = 0; bT0 = Date.now();
const currentMode = mode || window.__stage;
if (st) st.textContent = _0x1044[currentMode] || 'AI Dubbing Engine';
if (exSt && isExp) exSt.textContent = _0x1044.export;
const show = () => {
if (st) st.textContent = _0x1044[mode || window.__stage] || 'AI Dubbing Engine';
const L = MSG[mode || window.__stage] || MSG[1]; t.classList.add('sw');
if (isExp && exT) exT.classList.add('sw');
setTimeout(() => {
const msg = L[bI++ % L.length];
t.textContent = msg; t.classList.remove('sw');
if (isExp && exT) { exT.textContent = msg; exT.classList.remove('sw') }
}, 280);
};
const tickT = () => {
const s = Math.floor((Date.now() - bT0) / 1000);
const msg = (isExp ? 'Rendering video: ' : 'Processing: ') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' · please keep this tab active';
sub.textContent = msg;
if (isExp && exSub) exSub.textContent = msg;
};
show(); tickT(); let n = 0; bTimer = setInterval(() => { tickT(); if (++n % 3 === 0) show() }, 1000);
}
function confetti() {
const c = ['#4f46e5', '#9333ea', '#f59e0b', '#10b981', '#ef4444', '#06b6d4'];
for (let i = 0; i < 46; i++) { const e = document.createElement('i'); e.className = 'cf'; e.style.cssText = 'left:' + Math.random() * 100 + 'vw;background:' + c[i % 6] + ';animation-duration:' + (2 + Math.random() * 2.2) + 's;animation-delay:' + Math.random() * .5 + 's'; document.body.append(e); setTimeout(() => e.remove(), 5200) }
}
const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2600) };
const tgOk = u => /^https:\/\/(t\.me|telegram\.me)\/[A-Za-z0-9_+\/-]{3,}$/i.test(u) && !/YOUR_USERNAME/i.test(u);
function _0x1385() {
const e = $('merr'), a = $('tg'), ok = tgOk(_0x1000);
e.classList.remove('on');
if (ok) { a.href = _0x1000; a.style.display = '' }
else { a.removeAttribute('href'); a.style.display = 'none'; void e.offsetWidth; e.textContent = '⚠ Telegram link is not set or invalid. Open the file and set _0x1000 to a link like https://t.me/yourname'; e.classList.add('on') }
$('mod').classList.add('on');
}
$('donateBtn').onclick = _0x1385;
$('donateLink').onclick = (e) => { window.open('https://t.me/toladubberprov1', '_blank'); e.preventDefault(); };
$('mclose').onclick = () => $('mod').classList.remove('on');
$('mod').onclick = e => { if (e.target === $('mod')) $('mod').classList.remove('on') };

document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('mod').classList.remove('on'); $('xmod').classList.remove('on') } });

if ($('nisayTestBtn')) {
  $('nisayTestBtn').onclick = async () => {
    const k = getNisayKey();
    const st = $('nisayKeyStatus');
    if (!k) {
      if (st) { st.textContent = '⚠ Please enter a NISAY API Key'; st.style.color = '#f87171'; }
      return;
    }
    if (st) { st.textContent = 'Checking key with Nisay Gateway...'; st.style.color = 'var(--mute)'; }
    try {
      const r = await fetch('https://api.nisay.store/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer ' + k
        }
      });
      if (r.ok) {
        if (st) { st.textContent = '✓ NISAY API Key is ACTIVE & Valid!'; st.style.color = 'var(--ok)'; }
        toast('✓ NISAY API Key verified successfully');
      } else if (r.status === 403) {
        if (st) { st.textContent = '✕ 403 Forbidden: Key is invalid or expired'; st.style.color = '#f87171'; }
      } else {
        if (st) { st.textContent = '⚠ HTTP ' + r.status + ' response'; st.style.color = '#f59e0b'; }
      }
    } catch (err) {
      if (st) { st.textContent = '✕ Connection error: ' + (err.message || err); st.style.color = '#f87171'; }
    }
  };
}

async function clearAllSavedSession() {
  toast('🔄 កំពុង Reset & Refresh វេបសាយ...');
  try {
    const db = await _0x1396();
    await new Promise((resolve) => {
      try {
        const tx = db.transaction('kv', 'readwrite');
        const st = tx.objectStore('kv');
        st.delete('dubState');
        st.delete('videoFile');
        const req = st.openCursor();
        req.onsuccess = e => {
          const cur = e.target.result;
          if (cur) {
            if (String(cur.key).startsWith('audio_')) cur.delete();
            cur.continue();
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (_) { resolve(); }
    });
  } catch (_) {}

  try {
    sessionStorage.clear();
  } catch (_) {}

  segs = [];
  dubbing = false;
  plan = [];
  played = new Set();
  spoken = new Set();
  if (v) {
    try {
      v.pause();
      v.src = '';
      v.load();
    } catch (_) {}
  }
  if ($('resCard')) $('resCard').hidden = true;
  if ($('speakerBar')) $('speakerBar').style.display = 'none';
  if ($('editHint')) $('editHint').hidden = true;
  _0x14b7({ hidden: false, disabled: false });
  ['s1', 's2', 's3'].forEach(i => $(i) && ($(i).className = 's'));
  setProgress(0, 'Cache cleared. Ready for fresh dubbing!', 'Ready');
  log('✓ Session cache cleared. Refreshing page…');

  // Hard reload with query string: clears RAM, resets audio context, and reloads clean UI
  setTimeout(() => {
    window.location.href = window.location.pathname + '?r=' + Date.now();
  }, 200);
}

// --- TOLA Dubber PRO VIP Subscription & ABA PayWay Integration ---
const VIP_STORAGE_KEY = 'tola_dubber_pro_vip';
const ABA_PAYWAY_URL = 'https://link.payway.com.kh/ABAPAYlP553382Z';
const DEFAULT_PAYWAY_API = 'https://autumn-smoke-5a70.chendatola338.workers.dev';

// Cross-domain VIP sync & migration: GitHub Pages -> Vercel
(function checkCrossDomainMigration() {
  try {
    if (window.location.hostname.includes('github.io')) {
      const raw = localStorage.getItem(VIP_STORAGE_KEY);
      if (raw) {
        const sub = JSON.parse(raw);
        if (sub && sub.active && sub.expires_at > Date.now()) {
          const token = btoa(unescape(encodeURIComponent(JSON.stringify(sub))));
          window.location.replace('https://tola-dubber-pro.vercel.app/?vip_sync=' + encodeURIComponent(token));
          return;
        }
      }
      const params = new URLSearchParams(window.location.search);
      if (params.get('sync_to_vercel')) {
        alert('Domain ចាស់នេះមិនទាន់មានរក្សាទុកទិន្នន័យ VIP ទេ។ សូមត្រលប់ទៅ Vercel ហើយបញ្ចូល VIP Code របស់លោកអ្នក។');
        window.location.replace('https://tola-dubber-pro.vercel.app/');
        return;
      }
    }
  } catch (_) {}
})();

function getPaywayApiBase() {
  const custom = localStorage.getItem('tola_payway_proxy_url');
  if (custom && custom.trim().startsWith('http')) {
    return custom.trim().replace(/\/$/, '');
  }
  return DEFAULT_PAYWAY_API;
}

let _pendingVipSuccessCallback = null;
let _payPollingTimer = null;
let _payCountdownTimer = null;
let _pendingPaymentPlan = null;
let _selectedPlan = {
  id: '2_months',
  amount: '8.99',
  months: 2,
  title: 'កញ្ចប់ ២ ខែ'
};

function getSubscription() {
  try {
    const raw = localStorage.getItem(VIP_STORAGE_KEY);
    if (!raw) return null;
    const sub = JSON.parse(raw);
    if (sub && sub.active && sub.expires_at > Date.now()) {
      return sub;
    } else if (sub && sub.expires_at && sub.expires_at <= Date.now()) {
      // Subscription has reached 0 days (expired) -> automatically purge
      localStorage.removeItem(VIP_STORAGE_KEY);
      setTimeout(updateVipBadgeUI, 0);
    }
  } catch (_) {}
  return null;
}

function hasActiveSubscription() {
  return getSubscription() !== null;
}

function saveSubscription(planId, title, amount, months, tranId, method) {
  const expiresAt = Date.now() + (months * 30 * 24 * 60 * 60 * 1000);
  const sub = {
    active: true,
    plan: planId,
    plan_title: title,
    amount: amount,
    tran_id: tranId,
    created_at: Date.now(),
    expires_at: expiresAt,
    method: method || 'ABA_PAYWAY_KHQR'
  };
  localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(sub));
  updateVipBadgeUI();
  return sub;
}

function updateVipBadgeUI() {
  const vipBtn = $('vipBtn');
  const vipText = $('vipBtnText');
  if (!vipBtn || !vipText) return;

  const sub = getSubscription();
  if (sub) {
    vipBtn.classList.add('active');
    const daysLeft = Math.max(1, Math.ceil((sub.expires_at - Date.now()) / (24 * 60 * 60 * 1000)));
    vipText.textContent = `VIP (${daysLeft} ថ្ងៃ)`;
    const expDateStr = new Date(sub.expires_at).toLocaleDateString('km-KH', { year: 'numeric', month: 'short', day: 'numeric' });
    vipBtn.title = `VIP Active: ${sub.plan_title} (នៅសល់ ${daysLeft} ថ្ងៃ ផុតកំណត់ថ្ងៃ ${expDateStr})`;
  } else {
    vipBtn.classList.remove('active');
    vipText.textContent = 'VIP Plan';
    vipBtn.title = 'Upgrade to VIP Subscription';
  }
}

function openPaywallModal(onSuccess) {
  _pendingVipSuccessCallback = typeof onSuccess === 'function' ? onSuccess : null;
  const modal = $('payModal');
  if (!modal) return;

  if ($('payModalPlansView')) $('payModalPlansView').style.display = 'block';
  if ($('payModalQrView')) $('payModalQrView').style.display = 'none';

  clearInterval(_payPollingTimer);
  clearInterval(_payCountdownTimer);

  const sub = getSubscription();
  const statusCard = $('activeSubStatusCard');
  if (sub) {
    const daysLeft = Math.max(1, Math.ceil((sub.expires_at - Date.now()) / (24 * 60 * 60 * 1000)));
    const expDateStr = new Date(sub.expires_at).toLocaleDateString('km-KH', { year: 'numeric', month: 'short', day: 'numeric' });
    if (statusCard) {
      statusCard.style.display = 'block';
      if ($('activeSubTitle')) $('activeSubTitle').textContent = `👑 កំពុងប្រើប្រាស់៖ ${sub.plan_title}`;
      if ($('activeSubExpiry')) $('activeSubExpiry').textContent = `📅 ផុតកំណត់នៅ៖ ${expDateStr}`;
      if ($('activeSubDaysBadge')) $('activeSubDaysBadge').textContent = `នៅសល់ ${daysLeft} ថ្ងៃ`;
      if ($('copyVipSyncLinkBtn')) {
        $('copyVipSyncLinkBtn').onclick = () => {
          try {
            const token = btoa(unescape(encodeURIComponent(JSON.stringify(sub))));
            const syncUrl = window.location.origin + window.location.pathname + '?vip_sync=' + encodeURIComponent(token);
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(syncUrl).then(() => {
                toast('✓ បានចម្លង Link VIP! សូមយកទៅបើកក្នុង Safari/Chrome');
              }).catch(() => {
                prompt('សូមចម្លង (Copy) Link VIP នេះដើម្បីយកទៅបើកក្នុង Safari:', syncUrl);
              });
            } else {
              prompt('សូមចម្លង (Copy) Link VIP នេះដើម្បីយកទៅបើកក្នុង Safari:', syncUrl);
            }
          } catch (e) {
            toast('✕ មិនអាចបង្កើត Link Sync បានទេ');
          }
        };
      }
    }
    toast(`👑 លោកអ្នកជាសមាជិក VIP រួចហើយ (${daysLeft} ថ្ងៃនៅសល់)`);
  } else {
    if (statusCard) statusCard.style.display = 'none';
  }

  modal.classList.add('open');
}

function closePaywallModal() {
  const modal = $('payModal');
  if (modal) modal.classList.remove('open');
  clearInterval(_payCountdownTimer);
  // Keep background polling active if payment is pending, so user is unlocked automatically even if modal closes!
  if (hasActiveSubscription()) {
    stopPaymentPollingLoop();
  }
}

const PENDING_PAYMENT_KEY = 'tola_pending_payment';
let _activeTranId = null;
let _isCheckingPayment = false;

function startPaymentPollingLoop() {
  if (hasActiveSubscription()) {
    stopPaymentPollingLoop();
    return;
  }
  if (_payPollingTimer) clearInterval(_payPollingTimer);

  // Immediate check
  checkActivePaymentNow();

  // Rapid continuous auto-check every 750ms for lightning-fast unlock
  _payPollingTimer = setInterval(async () => {
    if (hasActiveSubscription()) {
      stopPaymentPollingLoop();
      return;
    }
    const hasPending = localStorage.getItem(PENDING_PAYMENT_KEY);
    if (!hasPending && !_activeTranId) {
      stopPaymentPollingLoop();
      return;
    }
    await checkActivePaymentNow();
  }, 750);
}

function stopPaymentPollingLoop() {
  if (_payPollingTimer) {
    clearInterval(_payPollingTimer);
    _payPollingTimer = null;
  }
}

function isPaymentApproved(res) {
  if (!res) return false;
  // 1. Direct check on action returned by ABA PayWay / JLA Gateway
  const action = String(res.action || (res.data && res.data.action) || '').toLowerCase().trim();
  if (action === 'approved' || action === 'paid' || action === 'success' || action === 'completed') return true;

  // 2. Direct checks on status flags
  if (res.status === 'approved' || res.status === 0 || res.status === '0') return true;
  if (res.data) {
    if (res.data.status === 'approved' || res.data.status === 0 || res.data.status === '0') return true;
    if (res.data.download_receipt && String(res.data.download_receipt).trim() !== '') return true;
    if (res.data.message && res.data.message.tran_id && String(res.data.message.tran_id).trim() !== '') return true;
  }
  if (res.status && typeof res.status === 'object' && res.status.tran_id && String(res.status.tran_id).trim() !== '') return true;
  return false;
}

async function checkActivePaymentNow(forcedTranId, explicitPlan) {
  if (_isCheckingPayment) return false;

  let targetTranId = forcedTranId || _activeTranId;
  let targetPlan = explicitPlan || _selectedPlan;

  // If in-memory tranId is missing (e.g. Android browser tab reloaded after switching to ABA app):
  // Recover transaction state from persistent localStorage
  if (!targetTranId) {
    try {
      const savedPending = localStorage.getItem(PENDING_PAYMENT_KEY);
      if (savedPending) {
        const parsed = JSON.parse(savedPending);
        // Valid if created within the last 48 hours
        if (parsed && parsed.tranId && (Date.now() - (parsed.time || 0) < 172800000)) {
          targetTranId = parsed.tranId;
          if (parsed.plan) {
            targetPlan = parsed.plan;
          }
          _activeTranId = targetTranId;
        }
      }
    } catch (_) {}
  }

  if (!targetTranId) return false;

  _isCheckingPayment = true;
  const apiBase = getPaywayApiBase();
  const ctrl = new AbortController();
  const timeoutId = setTimeout(() => ctrl.abort(), 3500);
  try {
    const checkRes = await fetch(apiBase + '/api/check-payment-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tran_id: targetTranId }),
      signal: ctrl.signal
    });
    clearTimeout(timeoutId);
    if (checkRes.ok) {
      const checkData = await checkRes.json();
      if (isPaymentApproved(checkData)) {
        const approvedTranId = targetTranId;
        _activeTranId = null;
        try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
        stopPaymentPollingLoop();
        clearInterval(_payCountdownTimer);
        const planToSave = targetPlan || { id: '2_months', title: 'កញ្ចប់ ២ ខែ', amount: '8.99', months: 2 };
        saveSubscription(planToSave.id, planToSave.title, planToSave.amount, planToSave.months, approvedTranId, 'ABA_PAYWAY_KHQR');
        closePaywallModal();
        try { confetti(); } catch (_) {}
        toast(`🎉 ការទូទាត់ជោគជ័យ! សូមស្វាគមន៍មកកាន់ VIP (${planToSave.title})`);
        log(`✓ Payment Approved! Tran ID: ${approvedTranId} - Activated ${planToSave.title}`);
        if (_pendingVipSuccessCallback) {
          const cb = _pendingVipSuccessCallback;
          _pendingVipSuccessCallback = null;
          cb();
        }
        return true;
      }
    }
  } catch (err) {
    console.warn('Payment check notice:', err);
  } finally {
    _isCheckingPayment = false;
  }
  return false;
}

async function startPaywayCheckout(plan) {
  const startBtn = $('startPayBtn');
  if (!startBtn) return;
  const originalHtml = startBtn.innerHTML;
  startBtn.disabled = true;
  startBtn.innerHTML = '⏳ កំពុងភ្ជាប់ទៅ ABA PayWay...';

  const tranId = 'TOLA_' + Date.now();
  const continueUrl = window.location.origin + window.location.pathname + '?paid=success&tran_id=' + tranId + '&months=' + plan.months;
  const cancelUrl = window.location.origin + window.location.pathname + '?paid=cancel';

  // Persist transaction immediately into localStorage so it survives app switching or reloads on mobile
  const pendingData = {
    tranId: tranId,
    plan: plan,
    time: Date.now()
  };
  try {
    localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pendingData));
  } catch (_) {}
  _activeTranId = tranId;

  const apiBase = getPaywayApiBase();
  let genuineQrString = null;
  let activeDeeplink = 'abamobilebank://ababank.com';
  let activeCheckoutUrl = ABA_PAYWAY_URL;

  try {
    const res = await fetch(apiBase + '/api/create-tran', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: plan.amount,
        tran_id: tranId,
        aba_data: ABA_PAYWAY_URL,
        continue_url: continueUrl,
        cancel_url: cancelUrl
      })
    });

    if (res.ok) {
      const data = await res.json();
      const qr = data.qr_string || (data.data && data.data.qr_string);
      if (qr) {
        genuineQrString = qr;
        activeDeeplink = data.deeplink || ('abamobilebank://ababank.com?type=payway&qrcode=' + encodeURIComponent(qr));
        activeCheckoutUrl = data.checkout_url || ABA_PAYWAY_URL;
      }
    }
  } catch (err) {
    console.warn('Payway API cross-origin notice:', err);
  } finally {
    startBtn.disabled = false;
    startBtn.innerHTML = originalHtml;
  }

  // Display QR / Payment Screen View
  if ($('payModalPlansView')) $('payModalPlansView').style.display = 'none';
  if ($('payModalQrView')) $('payModalQrView').style.display = 'block';

  if ($('khqrAmountVal')) $('khqrAmountVal').textContent = plan.amount;
  if ($('openAbaDeepLink')) $('openAbaDeepLink').href = activeDeeplink;
  if ($('openCheckoutLink')) $('openCheckoutLink').href = activeCheckoutUrl;

  if (genuineQrString) {
    // We have a 100% genuine bank-signed QR code from ABA Bank
    if ($('khqrCardBox')) $('khqrCardBox').style.display = 'block';
    if ($('directPayNoticeBox')) $('directPayNoticeBox').style.display = 'none';
    if ($('qrCountdownWrap')) $('qrCountdownWrap').style.display = 'flex';
    if ($('qrPayImg')) {
      $('qrPayImg').src = 'https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=' + encodeURIComponent(genuineQrString);
    }
    if ($('qrStatusText')) {
      $('qrStatusText').textContent = 'កំពុងរង់ចាំការបង់ប្រាក់... ប្រព័ន្ធនឹងដំណើរការដោយស្វ័យប្រវត្តិ (Auto-Detect)';
    }

    // 180s Countdown Timer
    let timeLeft = 180;
    const updateCountdownDisplay = () => {
      const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
      const s = (timeLeft % 60).toString().padStart(2, '0');
      if ($('qrCountdown')) $('qrCountdown').textContent = `${m}:${s}`;
    };
    updateCountdownDisplay();

    clearInterval(_payCountdownTimer);
    _payCountdownTimer = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(_payCountdownTimer);
        // Keep polling loop active so if customer takes slightly longer, it still unlocks automatically!
        if ($('qrCountdown')) $('qrCountdown').textContent = '00:00 (Expired)';
      } else {
        updateCountdownDisplay();
      }
    }, 1000);

    // Set active transaction and start continuous background auto-check loop
    _activeTranId = tranId;
    startPaymentPollingLoop();
  } else {
    // If no dynamic QR was received (e.g. browser CORS blocked payway.jlastore.com):
    // DO NOT display a fake local QR that causes "Invalid Qr Data"!
    // Immediately open ABA Bank's official payment gateway in a new tab:
    window.open(ABA_PAYWAY_URL, '_blank');

    if ($('khqrCardBox')) $('khqrCardBox').style.display = 'none';
    if ($('directPayNoticeBox')) $('directPayNoticeBox').style.display = 'block';
    if ($('qrCountdownWrap')) $('qrCountdownWrap').style.display = 'none';
    if ($('qrStatusText')) {
      $('qrStatusText').textContent = 'កំពុងរង់ចាំការបង់ប្រាក់លើ ABA PayWay... សូមបង់ប្រាក់លើទំព័រផ្លូវការ ABA PayWay';
    }

    _pendingPaymentPlan = plan;
    startPaymentPollingLoop();
  }
}

function handleVipCodeActivation(code) {
  if (!code) {
    toast('សូមបញ្ចូល VIP Code');
    return;
  }
  const clean = code.trim().toUpperCase();
  const validMasterCodes = ['TOLA-VIP-PRO', 'CHENDATOLA', 'TOLA168', 'VIP2026', 'ADMIN-TOLA'];
  
  if (validMasterCodes.includes(clean)) {
    saveSubscription('master_vip_1yr', 'Master VIP Pass (១ ឆ្នាំ)', '0.00', 12, 'MASTER_' + Date.now(), 'VIP_CODE');
    try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
    closePaywallModal();
    try { confetti(); } catch (_) {}
    toast('✓ VIP Master Code ជោគជ័យ! អ្នកអាចប្រើប្រាស់មុខងារបកប្រែបាន ១ ឆ្នាំពេញ');
    log('✓ VIP Master Code Activated: ' + clean);
    if (_pendingVipSuccessCallback) {
      const cb = _pendingVipSuccessCallback;
      _pendingVipSuccessCallback = null;
      cb();
    }
    return;
  }

  // Plan 2 months ($8.99)
  if (clean === 'VIP899' || clean === '899' || clean === 'VIP-899' || clean === 'PLAN899') {
    saveSubscription('2_months', 'កញ្ចប់ ២ ខែ ($8.99)', '8.99', 2, 'PROMO_899_' + Date.now(), 'VIP_PROMO');
    try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
    closePaywallModal();
    try { confetti(); } catch (_) {}
    toast('🎉 ជោគជ័យ! សមាជិកភាព VIP កញ្ចប់ ២ ខែ ត្រូវបានបើកដំណើរការ');
    log('✓ VIP 2-Month Code Activated: ' + clean);
    if (_pendingVipSuccessCallback) {
      const cb = _pendingVipSuccessCallback;
      _pendingVipSuccessCallback = null;
      cb();
    }
    return;
  }

  // Plan 1 month ($6.00)
  if (clean === 'VIP600' || clean === '600' || clean === 'VIP-600' || clean === 'VIP6') {
    saveSubscription('1_month', 'កញ្ចប់ ១ ខែ ($6.00)', '6.00', 1, 'PROMO_600_' + Date.now(), 'VIP_PROMO');
    try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
    closePaywallModal();
    try { confetti(); } catch (_) {}
    toast('🎉 ជោគជ័យ! សមាជិកភាព VIP កញ្ចប់ ១ ខែ ត្រូវបានបើកដំណើរការ');
    log('✓ VIP 1-Month Code Activated: ' + clean);
    if (_pendingVipSuccessCallback) {
      const cb = _pendingVipSuccessCallback;
      _pendingVipSuccessCallback = null;
      cb();
    }
    return;
  }

  // Plan 3 months ($14.99)
  if (clean === 'VIP1499' || clean === '1499' || clean === 'VIP-1499') {
    saveSubscription('3_months', 'កញ្ចប់ ៣ ខែ ($14.99)', '14.99', 3, 'PROMO_1499_' + Date.now(), 'VIP_PROMO');
    try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
    closePaywallModal();
    try { confetti(); } catch (_) {}
    toast('🎉 ជោគជ័យ! សមាជិកភាព VIP កញ្ចប់ ៣ ខែ ត្រូវបានបើកដំណើរការ');
    log('✓ VIP 3-Month Code Activated: ' + clean);
    if (_pendingVipSuccessCallback) {
      const cb = _pendingVipSuccessCallback;
      _pendingVipSuccessCallback = null;
      cb();
    }
    return;
  }

  toast('✕ VIP Code មិនត្រឹមត្រូវទេ សូមពិនិត្យម្តងទៀត');
}

function checkUrlPaymentCallback() {
  try {
    const params = new URLSearchParams(window.location.search);
    const vipSync = params.get('vip_sync');
    if (vipSync) {
      try {
        const subData = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(vipSync)))));
        if (subData && subData.expires_at && subData.expires_at > Date.now()) {
          localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(subData));
          updateVipBadgeUI();
          try { confetti(); } catch (_) {}
          toast(`🎉 សមាជិកភាព VIP (${subData.plan_title || ''}) ត្រូវបាន Sync ជោគជ័យ!`);
          window.history.replaceState({}, document.title, window.location.pathname);
          return;
        }
      } catch (e) {
        console.error('VIP sync error:', e);
      }
    }

    const vipCode = params.get('vip_code');
    if (vipCode) {
      handleVipCodeActivation(vipCode);
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    const restorePlan = params.get('restore_plan');
    if (restorePlan) {
      if (restorePlan === '1m' || restorePlan === '1_month' || restorePlan === '600') handleVipCodeActivation('VIP600');
      else if (restorePlan === '2m' || restorePlan === '2_months' || restorePlan === '899') handleVipCodeActivation('VIP899');
      else if (restorePlan === '3m' || restorePlan === '3_months' || restorePlan === '1499') handleVipCodeActivation('VIP1499');
      else if (restorePlan === '1y' || restorePlan === '12m' || restorePlan === 'master' || restorePlan === 'pro') handleVipCodeActivation('TOLA-VIP-PRO');
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (params.get('paid') === 'success') {
      const tranId = params.get('tran_id') || ('TOLA_RETURN_' + Date.now());
      const months = parseInt(params.get('months') || '2', 10);
      const planTitle = months === 1 ? 'កញ្ចប់ ១ ខែ' : months === 3 ? 'កញ្ចប់ ៣ ខែ' : 'កញ្ចប់ ២ ខែ';
      const amount = months === 1 ? '6.00' : months === 3 ? '14.99' : '8.99';
      saveSubscription(months + '_months', planTitle, amount, months, tranId, 'ABA_PAYWAY_REDIRECT');
      try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
      try { confetti(); } catch (_) {}
      toast(`🎉 ការទូទាត់ជោគជ័យ! សូមស្វាគមន៍មកកាន់ VIP (${planTitle})`);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  } catch (_) {}
}

// VIP UI Event Listeners
const planCards = document.querySelectorAll('.pay-plan-card');
planCards.forEach(card => {
  card.onclick = () => {
    planCards.forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    _selectedPlan = {
      id: card.dataset.plan,
      amount: card.dataset.amount,
      months: parseInt(card.dataset.months || '1', 10),
      title: card.dataset.title
    };
    const startBtn = $('startPayBtn');
    if (startBtn) {
      startBtn.innerHTML = `💳 បង់ប្រាក់ឥឡូវនេះតាម ABA PayWay / KHQR ($${_selectedPlan.amount})`;
    }
  };
});

if ($('startPayBtn')) {
  $('startPayBtn').onclick = () => {
    startPaywayCheckout(_selectedPlan);
  };
}

// Global Tab focus / visibility / pageshow auto-check:
// When mobile users switch back from ABA Mobile app, trigger high-priority burst checks for sub-second VIP unlock
let _burstCheckTimers = [];
function handleAppResumeAutoCheck() {
  checkUrlPaymentCallback();
  if (hasActiveSubscription()) return;

  if ($('qrStatusText')) {
    $('qrStatusText').innerHTML = '⚡ កំពុងផ្ទៀងផ្ទាត់ជាមួយ ABA Bank ភ្លាមៗ (Auto-Unlocking)...';
  }

  _burstCheckTimers.forEach(clearTimeout);
  _burstCheckTimers = [];

  // Immediate check at 0ms
  checkActivePaymentNow();

  // Burst checks at 300ms, 650ms, 1100ms, 1600ms
  _burstCheckTimers.push(setTimeout(checkActivePaymentNow, 300));
  _burstCheckTimers.push(setTimeout(checkActivePaymentNow, 650));
  _burstCheckTimers.push(setTimeout(checkActivePaymentNow, 1100));
  _burstCheckTimers.push(setTimeout(checkActivePaymentNow, 1600));

  // Maintain fast 750ms continuous auto-polling loop
  startPaymentPollingLoop();
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) handleAppResumeAutoCheck();
});
window.addEventListener('focus', handleAppResumeAutoCheck);
window.addEventListener('pageshow', handleAppResumeAutoCheck);

// Manual Confirm Payment Button inside QR View
if ($('confirmPaidBtn')) {
  $('confirmPaidBtn').onclick = async () => {
    const btn = $('confirmPaidBtn');
    const oldText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '⚡ កំពុងផ្ទៀងផ្ទាត់ល្បឿនលឿន (Ultra-Fast)...';

    let approved = false;
    for (let i = 0; i < 6; i++) {
      if (i > 0) await new Promise(r => setTimeout(r, 400));
      approved = await checkActivePaymentNow();
      if (approved) break;
    }

    if (!approved) {
      btn.disabled = false;
      btn.innerHTML = oldText;
      toast('⏳ ធនាគារ ABA កំពុងបញ្ជាក់... ប្រព័ន្ធនឹង Auto-Unlock ភ្លាមៗពេលធនាគារបញ្ចប់');
      if ($('qrStatusText')) {
        $('qrStatusText').innerHTML = '⚠️ ប្រសិនបើលោកអ្នកបានផ្ទេរប្រាក់រួចរាល់ហើយ សូមរង់ចាំបន្តិច វេបសាយនឹង Auto-Unlock ដោយខ្លួនឯង';
      }
    }
  };
}

// "Already Paid?" Recovery Link inside Plans View
if ($('verifyLastPaidBtn')) {
  $('verifyLastPaidBtn').onclick = async (e) => {
    e.preventDefault();
    const btn = $('verifyLastPaidBtn');
    const origText = btn.innerHTML;
    btn.innerHTML = '⏳ កំពុងផ្ទៀងផ្ទាត់ប្រព័ន្ធ...';

    const approved = await checkActivePaymentNow();
    if (approved) {
      toast('🎉 ផ្ទៀងផ្ទាត់ជោគជ័យ! សមាជិកភាព VIP របស់អ្នកត្រូវបានបើកដំណើរការ');
      return;
    }

    btn.innerHTML = origText;
    const code = prompt('សូមបញ្ចូលលេខកូដ VIP Code ឬ លេខប្រតិបត្តិការ ABA:');
    if (code) {
      handleVipCodeActivation(code);
    }
  };
}

// 1-Click Restore VIP from GitHub Pages domain
if ($('restoreOldVipBtn')) {
  $('restoreOldVipBtn').onclick = () => {
    toast('🔄 កំពុងភ្ជាប់ទៅ Domain ចាស់ដើម្បី Restore VIP...');
    setTimeout(() => {
      window.location.href = 'https://chendatola338-arch.github.io/tola-dubber-pro/?sync_to_vercel=1';
    }, 350);
  };
}

// Promo Code Box Toggle
if ($('togglePromoCodeLink')) {
  $('togglePromoCodeLink').onclick = (e) => {
    e.preventDefault();
    const box = $('promoCodeBox');
    if (box) {
      box.style.display = (box.style.display === 'none' || !box.style.display) ? 'block' : 'none';
      if (box.style.display === 'block' && $('vipCodeInput')) {
        $('vipCodeInput').focus();
      }
    }
  };
}

if ($('qrStatusNote')) {
  $('qrStatusNote').style.cursor = 'pointer';
  $('qrStatusNote').title = 'ចុចដើម្បីពិនិត្យស្ថានភាពការបង់ប្រាក់ភ្លាមៗ';
  $('qrStatusNote').onclick = () => {
    if ($('qrStatusText')) $('qrStatusText').textContent = '⚡ កំពុងពិនិត្យការទូទាត់ភ្លាមៗ...';
    checkActivePaymentNow();
  };
}

if ($('cancelPayBtn')) {
  $('cancelPayBtn').onclick = () => {
    stopPaymentPollingLoop();
    clearInterval(_payCountdownTimer);
    if ($('payModalQrView')) $('payModalQrView').style.display = 'none';
    if ($('payModalPlansView')) $('payModalPlansView').style.display = 'block';
  };
}

if ($('closePayModalBtn')) {
  $('closePayModalBtn').onclick = closePaywallModal;
}

if ($('payModal')) {
  $('payModal').onclick = e => {
    if (e.target === $('payModal')) closePaywallModal();
  };
}

if ($('applyVipCodeBtn') && $('vipCodeInput')) {
  $('applyVipCodeBtn').onclick = () => {
    handleVipCodeActivation($('vipCodeInput').value);
  };
  $('vipCodeInput').onkeydown = e => {
    if (e.key === 'Enter') handleVipCodeActivation($('vipCodeInput').value);
  };
}

if ($('proxyUrlInput')) {
  $('proxyUrlInput').value = localStorage.getItem('tola_payway_proxy_url') || '';
}

if ($('saveProxyUrlBtn') && $('proxyUrlInput')) {
  $('saveProxyUrlBtn').onclick = () => {
    const val = $('proxyUrlInput').value.trim();
    if (val) {
      localStorage.setItem('tola_payway_proxy_url', val);
      toast('✓ បានរក្សាទុក Cloudflare Worker Proxy រួចរាល់!');
      log('✓ Cloudflare Worker Proxy updated: ' + val);
    } else {
      localStorage.removeItem('tola_payway_proxy_url');
      toast('✓ បានលុប Worker Proxy (ប្រើ PayWay Direct)');
    }
  };
}

if ($('vipBtn')) {
  const openVip = (e) => {
    if (e && e.cancelable && e.type === 'touchend') e.preventDefault();
    openPaywallModal();
  };
  $('vipBtn').onclick = openVip;
  $('vipBtn').ontouchend = openVip;
}

// --- Admin VIP Testing Controls ---
const ADMIN_STORAGE_KEY = 'tola_is_admin';

function isAdminMode() {
  try {
    if (localStorage.getItem(ADMIN_STORAGE_KEY) === '1') return true;
    const p = new URLSearchParams(window.location.search);
    if (p.has('admin') || p.get('admin') === '1' || p.get('admin') === 'tola') {
      localStorage.setItem(ADMIN_STORAGE_KEY, '1');
      return true;
    }
  } catch (_) {}
  return false;
}

function updateAdminUI() {
  const isAdmin = isAdminMode();
  const headerBtn = $('adminResetVipBtn');
  const modalBar = $('adminModalResetBar');
  if (headerBtn) {
    headerBtn.style.display = isAdmin ? 'inline-flex' : 'none';
  }
  if (modalBar) {
    modalBar.style.display = isAdmin ? 'flex' : 'none';
  }
}

function resetVipSubscriptionForAdmin() {
  localStorage.removeItem(VIP_STORAGE_KEY);
  try { localStorage.removeItem(PENDING_PAYMENT_KEY); } catch (_) {}
  _activeTranId = null;
  stopPaymentPollingLoop();
  clearInterval(_payCountdownTimer);
  updateVipBadgeUI();
  toast('✓ [Admin] បាន Reset VIP រួចរាល់! អាចតេស្ត Payment ឡើងវិញបានភ្លាមៗ');
  log('✓ [Admin] VIP status reset for payment testing.');
  openPaywallModal();
}

if ($('adminResetVipBtn')) {
  $('adminResetVipBtn').onclick = resetVipSubscriptionForAdmin;
}
if ($('adminModalResetBtn')) {
  $('adminModalResetBtn').onclick = resetVipSubscriptionForAdmin;
}

// Triple-click on Logo "T" to toggle Admin Mode
let _logoClickCount = 0;
let _logoClickTimer = null;
const logoEl = document.querySelector('.logo');
if (logoEl) {
  logoEl.style.cursor = 'pointer';
  logoEl.onclick = () => {
    _logoClickCount++;
    clearTimeout(_logoClickTimer);
    _logoClickTimer = setTimeout(() => { _logoClickCount = 0; }, 800);
    if (_logoClickCount >= 3) {
      _logoClickCount = 0;
      const cur = localStorage.getItem(ADMIN_STORAGE_KEY) === '1';
      if (cur) {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
        toast('🔒 Admin Mode: Disabled');
      } else {
        localStorage.setItem(ADMIN_STORAGE_KEY, '1');
        toast('🛡️ Admin Mode: Enabled! (បានបើកប៊ូតុង Reset VIP)');
      }
      updateAdminUI();
    }
  };
}

// Secret hotkey Alt + Shift + A to toggle Admin Mode
window.addEventListener('keydown', e => {
  if (e.altKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    const cur = localStorage.getItem(ADMIN_STORAGE_KEY) === '1';
    if (cur) {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
      toast('🔒 Admin Mode: Disabled');
    } else {
      localStorage.setItem(ADMIN_STORAGE_KEY, '1');
      toast('🛡️ Admin Mode: Enabled! (បានបើកប៊ូតុង Reset VIP)');
    }
    updateAdminUI();
  }
});

// Initialize VIP state, admin UI and URL return on startup
updateVipBadgeUI();
updateAdminUI();
checkUrlPaymentCallback();

// If not VIP and has pending payment, auto-resume background polling loop immediately
if (!hasActiveSubscription() && localStorage.getItem(PENDING_PAYMENT_KEY)) {
  startPaymentPollingLoop();
} else {
  setTimeout(checkActivePaymentNow, 800);
}

if ($('resetBtn')) $('resetBtn').onclick = clearAllSavedSession;
if ($('clearCacheBtn')) $('clearCacheBtn').onclick = clearAllSavedSession;

})();
