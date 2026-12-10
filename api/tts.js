const tls = require('tls');
const crypto = require('crypto');

const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const CHROMIUM_FULL_VERSION = '143.0.3650.75';
const CHROMIUM_MAJOR = '143';
const SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`;
const WIN_EPOCH_SECONDS = 11644473600;
const TOKEN_WINDOW_SECONDS = 300;

// Exact Sec-MS-GEC v2 checksum algorithm required by speech.platform.bing.com
const SHA256_INITIAL = [
  1779033703, 3144134277, 1013904242, 2773480762,
  1359893119, 2600822924, 528734635, 1541459225
];
const SHA256_PREFIX_STATE = [
  4255104674, 2435071207, 3192492180, 3442351626,
  1811967817, 79508907, 4272990180, 66059218
];
const SHA256_PREFIX_SCHEDULE = [
  3945054110, 358115615, 2696978146, 217723578, 2787307148, 3520959633, 3235718560,
  4192668342, 4039316851, 1884868174, 1904797190, 15051571, 3529027680, 1920361828
];
const SHA256_ROUND_CONSTANTS = [
  1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221,
  3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580,
  3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986,
  2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895,
  666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037,
  2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344,
  430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779,
  1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298
];
const SHA256_ROUND_14_ADJ = 3386640039;
const SHA256_PREFIX_CONST = SHA256_ROUND_CONSTANTS.map((c, i) => (i === 14 ? SHA256_ROUND_14_ADJ : c));
const CS64_COEFF = [
  [3895366065, 3005677776], [1155409094, 2296378653], [1005282748, 693190712], [3365689651, 3005795295],
  [2367603217, 3557143765], [827258325, 652566332], [3911487921, 1618477510], [4037392853, 2192753147],
  [101076211, 4199654362], [3665427040, 545047652], [3201434976, 1010595059], [2314848760, 3536931681],
  [905590982, 3137643201], [3410617286, 3311559015]
];

const rotr = (v, b) => ((v >>> b) | (v << (32 - b))) >>> 0;
const rol16 = (v) => ((v << 16) | (v >>> 16)) >>> 0;
const sigma0 = (v) => (rotr(v, 7) ^ rotr(v, 18) ^ (v >>> 3)) >>> 0;
const sigma1 = (v) => (rotr(v, 17) ^ rotr(v, 19) ^ (v >>> 10)) >>> 0;

function expandSchedule(words, start = 16) {
  for (let i = start; i < 64; i++) {
    words[i] = (sigma1(words[i - 2]) + words[i - 7] + sigma0(words[i - 15]) + words[i - 16]) >>> 0;
  }
}

function compress(state, words, startRound = 0) {
  const k = startRound === 14 ? SHA256_PREFIX_CONST : SHA256_ROUND_CONSTANTS;
  let [a, b, c, d, e, f, g, h] = state;
  for (let i = startRound; i < 64; i++) {
    const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (g ^ (e & (f ^ g))) + k[i] + words[i]) >>> 0;
    const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) | (c & (a | b)))) >>> 0;
    h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
  }
  return [a, b, c, d, e, f, g, h];
}

function sha256Digest(payload) {
  const msgLen = 57 + payload.length;
  const zeroPad = ((55 - msgLen) % 64 + 64) % 64;
  const tail = new Uint8Array(payload.length - 7 + 1 + zeroPad + 8);
  tail.set(payload.subarray(7));
  tail[payload.length - 7] = 128;
  const tv = new DataView(tail.buffer);
  const bits = msgLen * 8;
  tv.setUint32(tail.length - 8, Math.floor(bits / 2 ** 32));
  tv.setUint32(tail.length - 4, bits >>> 0);

  const w0 = new Array(14).fill(0);
  w0.push((payload[0] << 16) | (payload[1] << 8) | payload[2]);
  w0.push(((payload[3] << 24) | (payload[4] << 16) | (payload[5] << 8) | payload[6]) >>> 0);
  for (let i = 16; i < 30; i++) {
    let val = SHA256_PREFIX_SCHEDULE[i - 16] + (i === 16 ? (sigma1(w0[14]) ^ 758464) >>> 0 : sigma1(w0[i - 2]));
    if (i >= 21) val += w0[i - 7];
    if (i === 29) val += (sigma0(w0[14]) ^ 94112640) >>> 0;
    w0.push(val >>> 0);
  }
  w0.push((sigma1(w0[28]) + w0[23] + sigma0(w0[15]) + w0[14] + SHA256_ROUND_14_ADJ - SHA256_ROUND_CONSTANTS[14]) >>> 0);
  expandSchedule(w0, 31);
  const wk0 = compress(SHA256_PREFIX_STATE, w0, 14);
  let state = SHA256_INITIAL.map((v, i) => (v + wk0[i]) >>> 0);

  for (let off = 0; off < tail.length; off += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) words.push(tv.getUint32(off + i * 4));
    expandSchedule(words);
    const wk = compress(state, words);
    state = state.map((v, i) => (v + wk[i]) >>> 0);
  }
  const out = new Uint8Array(32);
  const dv = new DataView(out.buffer);
  state.forEach((v, i) => dv.setUint32(i * 4, v));
  return out;
}

function cs64Digest(payload, digest) {
  const dv = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
  const keyA = (dv.getUint32(0, true) | 1) >>> 0;
  const keyB = (dv.getUint32(4, true) | 1) >>> 0;
  const f0 = Math.imul(keyA, 2190031155) >>> 0;
  const f1 = Math.imul(keyB, 2190031155) >>> 0;
  const terms = CS64_COEFF.map(([c], i) => Math.imul(c, i % 2 === 0 ? f0 : f1) >>> 0);
  const offsets = CS64_COEFF.map(([, o]) => o);

  const bLen = Math.ceil((payload.length + 1) / 8) * 8;
  const bytes = new Uint8Array(bLen);
  bytes.set(payload, 1);
  const bv = new DataView(bytes.buffer);
  for (let off = 0, idx = 0; off < bLen; off += 4, idx++) {
    const word = bv.getUint32(off, true);
    const even = idx % 2 === 0;
    let term = Math.imul(word, even ? keyA : keyB);
    let o = Math.imul(rol16(word), even ? 4010109435 : 3273069531);
    if (idx === 0) {
      term += Math.imul(4076407578, f0);
      o += 186253312;
    }
    terms.push(term >>> 0);
    offsets.push(o >>> 0);
  }

  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let q = Math.imul(rol16((offsets[i] + x) >>> 0), 1995771700) >>> 0;
    swapAcc = (swapAcc + Math.imul(rol16(q), 3287280279) + q) >>> 0;
    q = Math.imul(rol16((offsets[i + 1] + y) >>> 0), 411160124) >>> 0;
    swapLast = (Math.imul(rol16(q), 901586633) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;
    state = (Math.imul(state, keyA) + x) >>> 0;
    state = Math.imul(rol16(state), 3482890513) >>> 0;
    state = Math.imul(rol16(state), 2265471903) >>> 0;
    state = Math.imul(rol16(state), 315537773) >>> 0;
    state = Math.imul(rol16(state), 629022083) >>> 0;
    acc = (acc + state) >>> 0;
    let t = (Math.imul(state, keyB) + y) >>> 0;
    t = Math.imul(rol16(t), 2725517045) >>> 0;
    t = Math.imul(rol16(t), 3548616447) >>> 0;
    t = Math.imul(rol16(t), 2090019721) >>> 0;
    state = Math.imul(rol16(t), 3215236969) >>> 0;
    acc = (acc + state) >>> 0;
  }
  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}

function generateSecMsGec() {
  let ticks = Date.now() / 1e3 + WIN_EPOCH_SECONDS;
  ticks -= ticks % TOKEN_WINDOW_SECONDS;
  ticks *= 1e7;
  const payload = Buffer.from(`${ticks.toFixed(0)}${TRUSTED_CLIENT_TOKEN}`, 'utf8');
  const digest = sha256Digest(payload);
  const checksum = new Uint8Array(8);
  const cv = new DataView(checksum.buffer);
  cs64Digest(payload, digest).forEach((w, i) => cv.setUint32(i * 4, w, true));
  const hex = (b) => Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `${hex(checksum)}-${hex(digest)}`;
}

function normalizeVoice(voice) {
  const v = String(voice || 'km-KH-PisethNeural').trim();
  const m = /^([a-z]{2,})-([A-Z]{2,})-(.+Neural)$/.exec(v);
  if (!m) return v;
  return `Microsoft Server Speech Text to Speech Voice (${m[1]}-${m[2]}, ${m[3]})`;
}

function escapeXml(s) {
  return String(s || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function encodeWsTextFrame(str) {
  const payload = Buffer.from(str, 'utf8');
  const mask = crypto.randomBytes(4);
  const len = payload.length;
  let hdr;
  if (len < 126) {
    hdr = Buffer.alloc(6);
    hdr[0] = 0x81;
    hdr[1] = 0x80 | len;
    mask.copy(hdr, 2);
  } else if (len < 65536) {
    hdr = Buffer.alloc(8);
    hdr[0] = 0x81;
    hdr[1] = 0x80 | 126;
    hdr.writeUInt16BE(len, 2);
    mask.copy(hdr, 4);
  } else {
    hdr = Buffer.alloc(14);
    hdr[0] = 0x81;
    hdr[1] = 0x80 | 127;
    hdr.writeBigUInt64BE(BigInt(len), 2);
    mask.copy(hdr, 10);
  }
  const masked = Buffer.allocUnsafe(len);
  for (let i = 0; i < len; i++) masked[i] = payload[i] ^ mask[i & 3];
  return Buffer.concat([hdr, masked]);
}

function synthEdgeOnce({ text, voice, rate = '+8%' }, timeoutMs = 3400) {
  return new Promise((resolve, reject) => {
    const connId = crypto.randomUUID().replace(/-/g, '');
    const muid = crypto.randomBytes(16).toString('hex').toUpperCase();
    const sec = generateSecMsGec();
    const path = `/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&Sec-MS-GEC=${sec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}&ConnectionId=${connId}`;
    const wsKey = crypto.randomBytes(16).toString('base64');

    const sock = tls.connect({ host: 'speech.platform.bing.com', port: 443, servername: 'speech.platform.bing.com' });
    let settled = false;
    let upgraded = false;
    let buf = Buffer.alloc(0);
    const audioChunks = [];

    const doneErr = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { sock.destroy(); } catch {}
      reject(err);
    };
    const doneOk = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { sock.end(); } catch {}
      if (!audioChunks.length) return reject(new Error('no audio received'));
      resolve(Buffer.concat(audioChunks));
    };

    const timer = setTimeout(() => doneErr(new Error('edge ws timeout')), timeoutMs);

    sock.on('secureConnect', () => {
      const req = [
        `GET ${path} HTTP/1.1`,
        'Host: speech.platform.bing.com',
        'Upgrade: websocket',
        'Connection: Upgrade',
        `Sec-WebSocket-Key: ${wsKey}`,
        'Sec-WebSocket-Version: 13',
        `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR}.0.0.0`,
        'Accept-Language: en-US,en;q=0.9',
        'Pragma: no-cache',
        'Cache-Control: no-cache',
        `Cookie: muid=${muid};`,
        '\r\n'
      ].join('\r\n');
      sock.write(req);
    });

    const handleFrame = (opcode, payload) => {
      if (opcode === 0x8) {
        if (audioChunks.length) doneOk();
        else doneErr(new Error('ws closed before audio'));
        return;
      }
      if (opcode === 0x9) {
        // Pong
        const pong = Buffer.alloc(2 + payload.length);
        pong[0] = 0x8a; pong[1] = payload.length;
        payload.copy(pong, 2);
        try { sock.write(pong); } catch {}
        return;
      }
      if (opcode === 0x1) {
        const msg = payload.toString('utf8');
        if (msg.includes('Path:turn.end')) doneOk();
      } else if (opcode === 0x2 && payload.length >= 2) {
        const hLen = payload.readUInt16BE(0);
        if (payload.length >= 2 + hLen) {
          const hdr = payload.subarray(2, 2 + hLen).toString('utf8');
          if (hdr.includes('Path:audio') && hdr.includes('audio/mpeg')) {
            const audio = payload.subarray(2 + hLen);
            if (audio.length) audioChunks.push(audio);
          }
        }
      }
    };

    sock.on('data', (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      if (!upgraded) {
        const end = buf.indexOf('\r\n\r\n');
        if (end === -1) return;
        const headerStr = buf.subarray(0, end).toString('utf8');
        if (!/^HTTP\/1\.[01]\s+101\b/i.test(headerStr)) {
          return doneErr(new Error('ws upgrade failed: ' + headerStr.split('\r\n')[0]));
        }
        upgraded = true;
        buf = buf.subarray(end + 4);

        const ts = new Date().toISOString().replace(/[-:.]/g, '').slice(0, -1);
        const cfg = `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`;
        const safeRate = /^[+-]\d+%$/.test(String(rate || '')) ? rate : '+8%';
        const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='km-KH'><voice name='${normalizeVoice(voice)}'><prosody pitch='+0Hz' rate='${safeRate}' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
        const msg = `X-RequestId:${connId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`;
        sock.write(Buffer.concat([encodeWsTextFrame(cfg), encodeWsTextFrame(msg)]));
      }

      while (buf.length >= 2) {
        const b0 = buf[0], b1 = buf[1];
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let len = b1 & 0x7f;
        let off = 2;
        if (len === 126) {
          if (buf.length < 4) break;
          len = buf.readUInt16BE(2);
          off = 4;
        } else if (len === 127) {
          if (buf.length < 10) break;
          len = Number(buf.readBigUInt64BE(2));
          off = 10;
        }
        if (masked) off += 4;
        if (buf.length < off + len) break;
        const payload = buf.subarray(off, off + len);
        buf = buf.subarray(off + len);
        handleFrame(opcode, payload);
        if (settled) break;
      }
    });

    sock.on('error', (err) => doneErr(err));
    sock.on('close', () => {
      if (!settled) {
        if (audioChunks.length) doneOk();
        else doneErr(new Error('socket closed without audio'));
      }
    });
  });
}

async function fetchGoogleKhmerFallback(text) {
  const q = String(text || '').trim().slice(0, 200);
  if (!q) throw new Error('empty');
  const u = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=km&client=tw-ob&q=' + encodeURIComponent(q);
  const ac = new AbortController();
  const to = setTimeout(() => ac.abort(), 4500);
  try {
    const r = await fetch(u, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      signal: ac.signal
    });
    clearTimeout(to);
    if (!r.ok) throw new Error('gtts ' + r.status);
    const ab = await r.arrayBuffer();
    if (ab.byteLength < 200) throw new Error('gtts empty');
    return Buffer.from(ab);
  } catch (e) {
    clearTimeout(to);
    throw e;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const text = String(body?.text || '').trim();
  const voice = String(body?.voice || 'km-KH-PisethNeural').trim();
  const rate = String(body?.rate || '+8%').trim();

  if (!text) return res.status(400).json({ error: 'text is required' });

  let lastErr;
  // Attempt 1: fast 2.5s single Edge socket; Attempt 2: race 2 parallel Edge sockets (3.0s) for instant recovery
  try {
    const audio = await synthEdgeOnce({ text, voice, rate }, 2500);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(audio);
  } catch (err1) {
    lastErr = err1;
  }

  try {
    const audio = await Promise.any([
      synthEdgeOnce({ text, voice, rate }, 3000),
      new Promise((resolve, reject) => setTimeout(() => synthEdgeOnce({ text, voice, rate }, 3000).then(resolve, reject), 120))
    ]);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(audio);
  } catch (err2) {
    lastErr = err2;
  }

  // Last-resort Khmer TTS backup so no dialogue line ever fails
  try {
    const fallbackAudio = await fetchGoogleKhmerFallback(text);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.status(200).send(fallbackAudio);
  } catch (_) {}

  return res.status(502).json({ error: { code: 'TTS_UPSTREAM_ERROR', message: lastErr?.message || 'synthesis failed' } });
};
